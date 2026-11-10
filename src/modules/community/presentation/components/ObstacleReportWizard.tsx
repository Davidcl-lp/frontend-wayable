"use client";

import dynamic from "next/dynamic";
import { ChangeEvent, ReactNode, useEffect, useState } from "react";
import {
  FiCalendar,
  FiCamera,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiCrosshair,
  FiInfo,
  FiMapPin,
} from "react-icons/fi";
import { SearchPlacesService } from "@/modules/navigation/application/services/SearchPlacesService";
import { GeoCoordinate } from "@/modules/navigation/domain/models/GeoCoordinate";
import { MapLocation } from "@/modules/navigation/domain/models/MapLocation";
import { MapPlaceSearch } from "@/modules/navigation/presentation/components/MapPlaceSearch";
import { AppHeader } from "@/shared/components/AppHeader";
import { AppScreen } from "@/shared/components/AppScreen";
import { Badge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { ChoiceGroup } from "@/shared/components/ChoiceGroup";
import { IconTile } from "@/shared/components/IconTile";
import { Notice } from "@/shared/components/Notice";
import { OptionCard } from "@/shared/components/OptionCard";
import { PageIntro } from "@/shared/components/PageIntro";
import { SheetGrip } from "@/shared/components/SheetGrip";
import { TextAreaField } from "@/shared/components/TextAreaField";
import { TextField } from "@/shared/components/TextField";
import {
  CreatePhysicalObstacleRequest,
  ObstacleLocationCandidate,
  PhysicalObstacle,
  physicalObstacleOptions,
} from "../../domain/models/CommunityModels";
import {
  asksForClearWidth,
  blocksPassageOptions,
  buildObstacleRequest,
  clearReportDraft,
  createInitialDetails,
  getClearWidthLabel,
  getClearWidthOptions,
  getKerbHeightLabel,
  isContextComplete,
  isImpactComplete,
  kerbHeightOptions,
  ObstacleReportDraft,
  readReportDraft,
  ReportDetails,
  reportAnswerOptions,
  reportStepTitles,
  saveReportDraft,
  toLocalDateTimeInput,
} from "../obstacleReportDraft";
import {
  getObstacleSideLabel,
  getObstacleTypeLabel,
  obstacleDirectionOptions,
  obstaclePermanenceLabels,
  obstaclePermanenceOptions,
  obstacleSideOptions,
  obstacleTypeIcons,
} from "../obstaclePresentation";
import { ObstacleLocationPickerProps } from "./ObstacleLocationPicker";

const ObstacleLocationPicker = dynamic<ObstacleLocationPickerProps>(
  () => import("./ObstacleLocationPicker").then((module) => module.ObstacleLocationPicker),
  { ssr: false },
);

const defaultCoordinate = new GeoCoordinate(28.1235, -15.4363);
const lastStep = reportStepTitles.length - 1;

export interface ObstacleReportWizardProps {
  readonly isSubmitting: boolean;
  readonly errorMessage: string | null;
  readonly searchPlacesService: SearchPlacesService;
  findLocationCandidates(coordinate: GeoCoordinate): Promise<readonly ObstacleLocationCandidate[]>;
  createObstacle(request: CreatePhysicalObstacleRequest, image: File | null): Promise<PhysicalObstacle>;
  onClose(): void;
  onPublished(obstacle: PhysicalObstacle): void;
}

export function ObstacleReportWizard(props: ObstacleReportWizardProps): React.JSX.Element {
  const [draft, setDraft] = useState<ObstacleReportDraft>(
    (): ObstacleReportDraft => readReportDraft(new Date()) ?? {
      step: 0,
      coordinate: defaultCoordinate,
      candidate: null,
      details: createInitialDetails(new Date()),
    },
  );
  const [candidates, setCandidates] = useState<readonly ObstacleLocationCandidate[]>(
    (): readonly ObstacleLocationCandidate[] => (draft.candidate === null ? [] : [draft.candidate]),
  );
  const [image, setImage] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isFinding, setIsFinding] = useState(false);
  const { step, details } = draft;

  useEffect((): void => saveReportDraft(draft), [draft]);

  function goToStep(nextStep: number): void {
    setLocalError(null);
    setDraft((current): ObstacleReportDraft => ({ ...current, step: nextStep }));
  }

  function update<Key extends keyof ReportDetails>(key: Key, value: ReportDetails[Key]): void {
    setDraft((current): ObstacleReportDraft => ({
      ...current,
      details: { ...current.details, [key]: value },
    }));
  }

  function moveCrosshair(coordinate: GeoCoordinate, accuracyMeters?: number): void {
    setCandidates([]);
    setDraft((current): ObstacleReportDraft => ({
      step: current.step,
      details: current.details,
      coordinate,
      candidate: null,
      ...(accuracyMeters === undefined ? {} : { accuracyMeters }),
    }));
  }

  function useCurrentLocation(): void {
    navigator.geolocation.getCurrentPosition(
      (position): void => moveCrosshair(
        new GeoCoordinate(position.coords.latitude, position.coords.longitude),
        position.coords.accuracy,
      ),
      (): void => setLocalError("No se pudo obtener tu ubicación. Mueve el mapa hasta el obstáculo."),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  async function findCandidates(): Promise<void> {
    setIsFinding(true);
    setLocalError(null);
    try {
      const result = await props.findLocationCandidates(draft.coordinate);
      setCandidates(result);
      setDraft((current): ObstacleReportDraft => ({ ...current, candidate: result[0] ?? null }));
      if (result.length === 0) setLocalError("No encontramos un camino a menos de 40 metros. Ajusta la retícula.");
    } catch (error: unknown) {
      setLocalError(error instanceof Error ? error.message : "No se pudo analizar la ubicación.");
    } finally {
      setIsFinding(false);
    }
  }

  async function publish(): Promise<void> {
    const request = buildObstacleRequest(draft);
    if (request === null) {
      goToStep(0);
      return;
    }
    try {
      const obstacle = await props.createObstacle(request, image);
      clearReportDraft();
      props.onPublished(obstacle);
    } catch {
    }
  }

  const displayedError = localError ?? props.errorMessage;
  const errorNotice = displayedError && (
    <Notice tone="danger" role="alert">{displayedError}</Notice>
  );
  const isChoosingPath = step === 0 && candidates.length > 0;
  const header = (
    <WizardHeader
      step={step}
      subtitle={isChoosingPath ? "Camino afectado" : reportStepTitles[step] ?? ""}
      onBack={step === 0 ? undefined : (): void => goToStep(step - 1)}
      onClose={props.onClose}
    />
  );

  if (step === 0) {
    return (
      <AppScreen layout="bleed" contentClassName="report-location">
        <ObstacleLocationPicker
          coordinate={draft.coordinate}
          onCoordinateChange={(coordinate: GeoCoordinate): void => {
            if (coordinate.distanceTo(draft.coordinate) > 0.5) moveCrosshair(coordinate);
          }}
        />
        <div className="report-location__top">
          {header}
          {!isChoosingPath && (
            <MapPlaceSearch
              id="report-place-search"
              label="Buscar calle o lugar"
              className="report-location__search"
              searchPlacesService={props.searchPlacesService}
              onLocationSelect={(location: MapLocation): void => moveCrosshair(location.coordinate)}
            />
          )}
        </div>

        <div className="report-location__bottom">
          {draft.accuracyMeters !== undefined && !isChoosingPath && (
            <Badge tone="surface" icon={<FiCrosshair />} className="report-location__accuracy">
              Precisión GPS ± {Math.round(draft.accuracyMeters)} m
            </Badge>
          )}
          <section className="map-sheet report-sheet" aria-labelledby="report-location-title">
            <SheetGrip />
            {isChoosingPath ? (
              <>
                <OptionsFieldset legend="¿Qué camino está afectado?" legendId="report-location-title" asHeading>
                  {candidates.map((item: ObstacleLocationCandidate, index: number): React.JSX.Element => (
                    <OptionCard
                      key={`${item.osmWayId}-${item.segmentStartNodeId}-${index}`}
                      name="obstacle-candidate"
                      value={String(index)}
                      title={item.pathName ?? `Camino cercano ${index + 1}`}
                      description={`Tramo ${index + 1} · a ${Math.round(item.distanceMeters)} m de la retícula`}
                      isSelected={draft.candidate === item}
                      onSelect={(): void => setDraft((current): ObstacleReportDraft => ({ ...current, candidate: item }))}
                    />
                  ))}
                </OptionsFieldset>
                <ChoiceGroup name="obstacle-side" legend="¿A qué parte afecta?" layout="wrap" options={obstacleSideOptions} value={details.affectedSide} onChange={(value): void => update("affectedSide", value)} />
                <ChoiceGroup name="obstacle-direction" legend="¿En qué dirección?" layout="wrap" options={obstacleDirectionOptions} value={details.affectedDirection} onChange={(value): void => update("affectedDirection", value)} />
                {errorNotice}
                <div className="action-pair">
                  <Button size="large" variant="secondary" onClick={(): void => setCandidates([])}>
                    Mover la retícula
                  </Button>
                  <Button size="large" disabled={draft.candidate === null} onClick={(): void => goToStep(1)}>
                    Continuar
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h1 id="report-location-title" className="sheet-title">Señala el obstáculo</h1>
                <p className="screen-note">
                  Mueve el mapa hasta colocar la retícula sobre el obstáculo. Acerca el zoom para ganar precisión.
                </p>
                {errorNotice}
                <div className="action-pair">
                  <Button size="large" variant="secondary" leadingIcon={<FiCrosshair />} onClick={useCurrentLocation}>
                    Mi ubicación
                  </Button>
                  <Button size="large" leadingIcon={<FiMapPin />} isLoading={isFinding} onClick={(): void => { void findCandidates(); }}>
                    Buscar camino
                  </Button>
                </div>
              </>
            )}
          </section>
        </div>
      </AppScreen>
    );
  }

  const TypeIcon = obstacleTypeIcons[details.type];
  const canContinue =
    (step === 2 && isImpactComplete(details)) ||
    (step === 3 && isContextComplete(details)) ||
    step === 1;

  return (
    <AppScreen
      header={header}
      contentClassName="screen-stack report-step"
      footer={
        step < lastStep ? (
          <Button size="large" fullWidth disabled={!canContinue} onClick={(): void => goToStep(step + 1)}>
            Continuar
          </Button>
        ) : (
          <Button
            size="large"
            fullWidth
            leadingIcon={<FiCheck />}
            isLoading={props.isSubmitting}
            onClick={(): void => { void publish(); }}
          >
            Publicar obstáculo
          </Button>
        )
      }
    >
      {step === 1 && (
        <>
          <PageIntro title="¿Qué has encontrado?" description="Elige la descripción que mejor encaje. Después solo te preguntaremos lo necesario." />
          <OptionsFieldset legend="Tipo de obstáculo" hideLegend>
            {physicalObstacleOptions.map((option): React.JSX.Element => {
              const OptionIcon = obstacleTypeIcons[option.value];
              return (
                <OptionCard
                  key={option.value}
                  name="obstacle-type"
                  value={option.value}
                  title={option.label}
                  description={option.description}
                  icon={<OptionIcon />}
                  isSelected={details.type === option.value}
                  onSelect={(): void => update("type", option.value)}
                />
              );
            })}
          </OptionsFieldset>
        </>
      )}

      {step === 2 && (
        <>
          <PageIntro title="¿Cómo afecta al paso?" />
          <Badge tone="surface" icon={<TypeIcon />}>{getObstacleTypeLabel(details.type)}</Badge>
          <ChoiceGroup name="obstacle-blocks" legend="¿Impide pasar completamente?" options={blocksPassageOptions} value={details.blocksPassage} onChange={(value): void => update("blocksPassage", value)} />
          {asksForClearWidth(details) && (
            <ChoiceGroup
              name="obstacle-width"
              legend="¿Qué anchura libre queda?"
              hint="Referencia: una puerta interior mide unos 80 cm."
              layout="grid"
              options={getClearWidthOptions(details.type)}
              value={details.clearWidth}
              onChange={(value): void => update("clearWidth", value)}
            />
          )}
          {details.type === "raised_kerb" && (
            <ChoiceGroup
              name="obstacle-kerb-height"
              legend="¿Qué altura tiene el bordillo?"
              layout="grid"
              options={kerbHeightOptions}
              value={details.kerbHeight === "unknown" ? null : details.kerbHeight}
              onChange={(value): void => update("kerbHeight", value)}
            />
          )}
          {details.type === "damaged_surface" && (
            <TextField id="obstacle-length" label="Longitud afectada (m, opcional)" type="number" min="0" step="0.5" inputMode="decimal" value={details.affectedLengthMeters} onChange={(event): void => update("affectedLengthMeters", event.target.value)} />
          )}
          {details.type === "unexpected_steps" && (
            <>
              <TextField id="obstacle-steps" label="Número de escalones" type="number" min="1" step="1" inputMode="numeric" value={details.stepCount} onChange={(event): void => update("stepCount", event.target.value)} />
              <ChoiceGroup name="obstacle-ramp" legend="¿Tiene rampa?" options={reportAnswerOptions} value={details.hasRamp} onChange={(value): void => update("hasRamp", value)} />
              <ChoiceGroup name="obstacle-handrail" legend="¿Tiene pasamanos?" options={reportAnswerOptions} value={details.hasHandrail} onChange={(value): void => update("hasHandrail", value)} />
            </>
          )}
          <ChoiceGroup name="obstacle-bypass" legend="¿Se puede rodear sin salir del itinerario peatonal?" options={reportAnswerOptions} value={details.canBeBypassed} onChange={(value): void => update("canBeBypassed", value)} />
          <Notice tone="brand" icon={<FiInfo />}>
            {details.type === "raised_kerb" ? "Guardamos la medida en centímetros. " : ""}
            «No lo sé» es una respuesta válida y nunca se interpreta como favorable.
          </Notice>
        </>
      )}

      {step === 3 && (
        <>
          <PageIntro title="Añade contexto" />
          <ChoiceGroup name="obstacle-permanence" legend="¿Es temporal?" options={obstaclePermanenceOptions} value={details.permanence} onChange={(value): void => update("permanence", value)} />
          {details.permanence === "temporary" && (
            <TextField id="obstacle-end-date" label="Fecha estimada de retirada" type="date" leadingIcon={<FiCalendar />} value={details.expectedEndDate} onChange={(event): void => update("expectedEndDate", event.target.value)} />
          )}
          <TextField
            id="obstacle-observed-at"
            label="¿Cuándo lo observaste?"
            type="datetime-local"
            leadingIcon={<FiClock />}
            max={toLocalDateTimeInput(new Date())}
            value={details.observedAt}
            onChange={(event): void => update("observedAt", event.target.value)}
          />
          <label className="obstacle-photo">
            <IconTile icon={<FiCamera />} size="medium" />
            <span className="obstacle-photo__copy">
              <strong>{image?.name ?? "Añadir fotografía"}</strong>
              <small>Recomendada. JPEG, PNG o WebP hasta 5 MB. Evita caras y matrículas.</small>
            </span>
            <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={(event: ChangeEvent<HTMLInputElement>): void => setImage(event.target.files?.[0] ?? null)} />
          </label>
          <TextAreaField id="obstacle-description" label="Descripción" rows={4} maxLength={500} placeholder="Explica qué se encontrará una persona al llegar." value={details.description} onChange={(event): void => update("description", event.target.value)} />
        </>
      )}

      {step === 4 && (
        <>
          <PageIntro title="Revisa tu aportación" />
          <ReviewSummary draft={draft} hasImage={image !== null} onEdit={goToStep} />
          <Notice tone="warning" icon={<FiInfo />}>
            Se publicará como pendiente de confirmar. Las rutas lo tendrán en cuenta con prudencia hasta que otras personas lo confirmen.
          </Notice>
          <p className="icon-line">
            <FiCheckCircle aria-hidden="true" />
            Borrador guardado en este dispositivo
          </p>
        </>
      )}
      {step > 0 && errorNotice}
    </AppScreen>
  );
}

interface WizardHeaderProps {
  readonly step: number;
  readonly subtitle: string;
  onBack: (() => void) | undefined;
  onClose(): void;
}

function WizardHeader({ step, subtitle, onBack, onClose }: WizardHeaderProps): React.JSX.Element {
  return (
    <AppHeader
      appearance="raised"
      title="Reportar obstáculo"
      titleId="obstacle-wizard-title"
      subtitle={`Paso ${step + 1} de ${reportStepTitles.length} · ${subtitle}`}
      leadingKind={onBack ? "back" : "close"}
      onLeadingAction={onBack ?? onClose}
    >
      <ol className="wizard-progress" aria-hidden="true">
        {reportStepTitles.map((title: string, index: number): React.JSX.Element => (
          <li key={title} className={index <= step ? "is-complete" : undefined} />
        ))}
      </ol>
    </AppHeader>
  );
}

interface OptionsFieldsetProps {
  readonly legend: string;
  readonly legendId?: string;
  readonly hideLegend?: boolean;
  readonly asHeading?: boolean;
  readonly children: ReactNode;
}

function OptionsFieldset({ legend, legendId, hideLegend = false, asHeading = false, children }: OptionsFieldsetProps): React.JSX.Element {
  return (
    <fieldset className="option-list">
      <legend
        id={legendId}
        className={hideLegend ? "sr-only" : asHeading ? "sheet-title" : "ui-choice-group__legend"}
      >
        {legend}
      </legend>
      {children}
    </fieldset>
  );
}

interface ReviewSummaryProps {
  readonly draft: ObstacleReportDraft;
  readonly hasImage: boolean;
  onEdit(step: number): void;
}

function ReviewSummary({ draft, hasImage, onEdit }: ReviewSummaryProps): React.JSX.Element {
  const { details, candidate } = draft;
  const impact = [
    details.blocksPassage === "yes" ? "Paso bloqueado" : details.blocksPassage === "no" ? "Paso parcial" : "Paso sin confirmar",
    getClearWidthLabel(details),
    getKerbHeightLabel(details),
    details.canBeBypassed === "yes" ? "se puede rodear" : details.canBeBypassed === "no" ? "no se puede rodear" : null,
  ].filter((part): part is string => part !== null);
  const validity = details.permanence === "temporary" && details.expectedEndDate !== ""
    ? `Temporal · hasta el ${new Date(`${details.expectedEndDate}T12:00:00`).toLocaleDateString("es-ES")}`
    : obstaclePermanenceLabels[details.permanence];
  const rows: readonly { label: string; value: string; step: number }[] = [
    { label: "Tipo", value: getObstacleTypeLabel(details.type), step: 1 },
    {
      label: "Camino",
      value: `${candidate?.pathName ?? "Camino seleccionado"} · ${getObstacleSideLabel(details.affectedSide).toLocaleLowerCase("es")} · ajustado a ${Math.round(candidate?.distanceMeters ?? 0)} m`,
      step: 0,
    },
    { label: "Impacto", value: impact.join(" · "), step: 2 },
    { label: "Vigencia", value: validity, step: 3 },
    { label: "Evidencia", value: hasImage ? "1 fotografía y descripción" : "Descripción sin fotografía", step: 3 },
  ];

  return (
    <dl className="review-list">
      {rows.map((row): React.JSX.Element => (
        <div key={row.label} className="review-list__row">
          <div>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
          <Button variant="ghost" size="small" onClick={(): void => onEdit(row.step)} aria-label={`Editar ${row.label.toLocaleLowerCase("es")}`}>
            Editar
          </Button>
        </div>
      ))}
    </dl>
  );
}
