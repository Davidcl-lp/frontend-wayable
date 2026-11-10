"use client";

import { FiMic, FiVolume2 } from "react-icons/fi";
import { SelectField, SelectOption } from "@/shared/components/SelectField";
import { VoicePreference, voicePreferenceLabels, voicePreferences } from "../../domain/models/AssistantVoice";
import { usePreferences } from "@/modules/preferences/presentation/hooks/usePreferences";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { CheckboxField } from "@/shared/components/CheckboxField";
import { IconTile } from "@/shared/components/IconTile";
import { ListItem } from "@/shared/components/ListItem";
import { useAssistant } from "../hooks/useAssistant";

const voiceOptions: readonly SelectOption<VoicePreference>[] = voicePreferences.map(
  (voice: VoicePreference): SelectOption<VoicePreference> => ({ value: voice, label: voicePreferenceLabels[voice] }),
);

export function AssistantSettingsCard(): React.JSX.Element | null {
  const assistant = useAssistant();
  const { preferences, setVoiceAssistantAutoStart, setVoiceAssistantConsent, setAssistantVoice } = usePreferences();
  if (assistant.isAvailable !== true) return null;

  return (
    <Card className="settings-card assistant-settings">
      <ListItem
        leading={<IconTile icon={<FiMic />} />}
        title="Asistente de voz"
        description={
          preferences.voiceAssistantConsent
            ? "Activado. Usa Wayable hablando, sin tocar botones."
            : "Usa Wayable hablando, sin tocar botones. Lo que digas se envía a OpenAI para entenderte."
        }
      />
      {preferences.voiceAssistantConsent ? (
        <>
          <div className="assistant-settings__voice">
            <SelectField
              id="assistant-voice"
              label="Voz"
              hint="Las voces naturales usan OpenAI. La voz del móvil no envía nada a internet."
              options={voiceOptions}
              value={preferences.assistantVoice}
              onValueChange={setAssistantVoice}
            />
            <Button variant="secondary" leadingIcon={<FiVolume2 />} onClick={assistant.previewVoice}>
              Escuchar
            </Button>
          </div>
          <CheckboxField
            label="Abrir Wayable con el asistente de voz"
            checked={preferences.voiceAssistantAutoStart}
            onChange={(event): void => setVoiceAssistantAutoStart(event.currentTarget.checked)}
          />
          <Button variant="secondary" onClick={(): void => setVoiceAssistantConsent(false)}>
            Desactivar el asistente
          </Button>
        </>
      ) : (
        <Button leadingIcon={<FiMic />} onClick={assistant.open}>
          Activar el asistente
        </Button>
      )}
    </Card>
  );
}
