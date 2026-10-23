import { SpeechSynthesizer, VoiceRecorder } from "../../application/repositories/VoiceDevices";

const trailingSilenceMilliseconds = 1_300;
const waitForSpeechMilliseconds = 10_000;
const maximumUtteranceMilliseconds = 25_000;
const calibrationMilliseconds = 300;
const minimumSpeechLevel = 0.012;
const maximumSpeechThreshold = 0.07;
const sampleIntervalMilliseconds = 50;

export class BrowserVoiceRecorder implements VoiceRecorder {
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;

  public get isSupported(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof window.MediaRecorder !== "undefined" &&
      navigator.mediaDevices?.getUserMedia !== undefined
    );
  }

  public async recordUtterance(signal?: AbortSignal): Promise<Blob | null> {
    const stream = await this.openMicrophone();
    const audioContext = this.getAudioContext();
    await audioContext.resume();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 2_048;
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);

    const recorder = new MediaRecorder(stream, preferredRecorderOptions());
    const chunks: Blob[] = [];
    recorder.addEventListener("dataavailable", (event: BlobEvent): void => {
      if (event.data.size > 0) chunks.push(event.data);
    });

    return new Promise<Blob | null>((resolve, reject): void => {
      const samples = new Float32Array(analyser.fftSize);
      const startedAt = performance.now();
      let noiseFloor = 0;
      let calibrationSamples = 0;
      let heardSpeech = false;
      let lastSpeechAt = 0;
      let loudestLevel = 0;
      let timer = 0;
      let settled = false;

      const finish = (keepRecording: boolean): void => {
        if (settled) return;
        settled = true;
        window.clearInterval(timer);
        signal?.removeEventListener("abort", onAbort);
        source.disconnect();
        if (recorder.state === "inactive") {
          resolve(null);
          return;
        }
        recorder.addEventListener(
          "stop",
          (): void => {
            resolve(keepRecording && chunks.length > 0 ? new Blob(chunks, { type: recorder.mimeType }) : null);
          },
          { once: true },
        );
        recorder.stop();
      };
      const onAbort = (): void => finish(false);
      signal?.addEventListener("abort", onAbort);

      const listen = (): void => {
        analyser.getFloatTimeDomainData(samples);
        const level = rootMeanSquare(samples);
        const now = performance.now();
        const elapsed = now - startedAt;

        if (elapsed < calibrationMilliseconds) {
          noiseFloor = (noiseFloor * calibrationSamples + level) / (calibrationSamples + 1);
          calibrationSamples += 1;
        } else {
          loudestLevel = Math.max(loudestLevel, level);
          const threshold = Math.max(minimumSpeechLevel, Math.min(noiseFloor * 1.8, maximumSpeechThreshold));
          if (level > threshold) {
            heardSpeech = true;
            lastSpeechAt = now;
          }
        }

        if (heardSpeech && now - lastSpeechAt > trailingSilenceMilliseconds) return finish(true);
        if (!heardSpeech && elapsed > waitForSpeechMilliseconds) return finish(loudestLevel > noiseFloor * 1.4);
        if (elapsed > maximumUtteranceMilliseconds) return finish(true);
      };

      try {
        recorder.start();
      } catch (error: unknown) {
        reject(error instanceof Error ? error : new Error("No se pudo empezar a grabar."));
        return;
      }
      timer = window.setInterval(listen, sampleIntervalMilliseconds);
    });
  }

  public release(): void {
    this.stream?.getTracks().forEach((track: MediaStreamTrack): void => track.stop());
    this.stream = null;
    void this.audioContext?.close();
    this.audioContext = null;
  }

  private async openMicrophone(): Promise<MediaStream> {
    if (this.stream?.active) return this.stream;
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    return this.stream;
  }

  private getAudioContext(): AudioContext {
    this.audioContext ??= new AudioContext();
    return this.audioContext;
  }
}

function preferredRecorderOptions(): MediaRecorderOptions {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  const mimeType = candidates.find((candidate: string): boolean => MediaRecorder.isTypeSupported(candidate));
  return mimeType === undefined ? {} : { mimeType };
}

function rootMeanSquare(samples: Float32Array): number {
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  return Math.sqrt(sum / samples.length);
}

export class BrowserSpeechSynthesizer implements SpeechSynthesizer {
  public get isSupported(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  public speak(text: string): Promise<void> {
    if (!this.isSupported || text.trim() === "") return Promise.resolve();
    return new Promise<void>((resolve): void => {
      const words = text.trim().split(/\s+/).length;
      const fallback = window.setTimeout(resolve, 2_000 + words * 500);
      const finish = (): void => {
        window.clearTimeout(fallback);
        resolve();
      };
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-ES";
      utterance.rate = 1;
      const voice = pickSpanishVoice();
      if (voice !== undefined) utterance.voice = voice;
      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    });
  }

  public cancel(): void {
    if (this.isSupported) window.speechSynthesis.cancel();
  }

  public unlock(): void {
    if (!this.isSupported) return;
    const silent = new SpeechSynthesisUtterance(" ");
    silent.volume = 0;
    window.speechSynthesis.speak(silent);
  }
}

function pickSpanishVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((voice: SpeechSynthesisVoice): boolean => voice.lang === "es-ES") ??
    voices.find((voice: SpeechSynthesisVoice): boolean => voice.lang.startsWith("es"))
  );
}
