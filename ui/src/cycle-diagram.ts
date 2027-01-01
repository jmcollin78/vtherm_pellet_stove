/**
 * The diagram of the cycle of the regulation.
 *
 * The diagram shows the hysteresis band against time and aligns the minimum
 * durations on the same time axis. It is schematic: the integration cannot
 * predict how quickly the room temperature will change.
 *
 * The picture is an inline SVG rather than the diagrams of the dashboard's
 * library: those illustrate the settings of Versatile Thermostat, and every one
 * of them is named by a fixed identifier, so a plugin has no way to add its own.
 *
 * A missing or inconsistent setting is reported rather than drawn.
 */

import { html, svg } from "lit";
import type { TemplateResult } from "lit";

import { t } from "./translations.js";

const WIDTH = 560;
const HEIGHT = 226;
const MARGIN_LEFT = 58;
const MARGIN_RIGHT = 18;
const PLOT_TOP = 18;
const PLOT_HEIGHT = 126;
const DURATION_TITLE_Y = 166;
const DURATION_BAR_Y = 176;
const DURATION_BAR_HEIGHT = 12;

/** The settings the diagram draws, by config key. */
export interface CycleValues {
  readonly hysteresis_on: number;
  readonly hysteresis_off: number;
  readonly min_on_duration_min: number;
  readonly min_off_duration_min: number;
  readonly cooldown_duration_min: number;
}

/** A minimum-duration phase shown on the shared time axis. */
interface Phase {
  readonly id: "burning" | "off" | "cooldown";
  readonly label: string;
  readonly minutes: number;
}

/**
 * The settings of the diagram, or `undefined` when one is missing.
 *
 * Every value has to be a finite number for the picture to mean anything: a
 * draft with a cleared field shows the note instead of a drawing of the
 * settings next to it.
 *
 * @param values - The values of the card, by config key.
 * @returns The five settings, or `undefined` when one is not readable.
 */
export function cycleValuesOf(
  values: Readonly<Record<string, unknown>>,
): CycleValues | undefined {
  const on = numberOf(values["hysteresis_on"]);
  const off = numberOf(values["hysteresis_off"]);
  const burn = numberOf(values["min_on_duration_min"]);
  const rest = numberOf(values["min_off_duration_min"]);
  const cooldown = numberOf(values["cooldown_duration_min"]);
  if (
    on === undefined ||
    off === undefined ||
    burn === undefined ||
    rest === undefined ||
    cooldown === undefined
  ) {
    return undefined;
  }
  return {
    hysteresis_on: on,
    hysteresis_off: off,
    min_on_duration_min: burn,
    min_off_duration_min: rest,
    cooldown_duration_min: cooldown,
  };
}

/**
 * Whether the settings describe a cycle the regulation can apply.
 *
 * The stop threshold sits above the target and the start threshold below it, so
 * the two are compared here: a card whose draft inverts them shows the note
 * rather than a picture that no longer matches the rule.
 *
 * @param cycle - The settings of the diagram.
 */
export function isCycleConsistent(cycle: CycleValues): boolean {
  return (
    cycle.hysteresis_on >= 0 &&
    cycle.hysteresis_off >= 0 &&
    cycle.min_on_duration_min >= 0 &&
    cycle.min_off_duration_min >= 0 &&
    cycle.cooldown_duration_min >= 0
  );
}

/** The periods of the cycle, in the order they follow one another. */
export function phasesOf(cycle: CycleValues): readonly Phase[] {
  return [
    {
      id: "burning",
      label: t("diagram.minimum_burn"),
      minutes: cycle.min_on_duration_min,
    },
    {
      id: "off",
      label: t("diagram.minimum_off"),
      minutes: cycle.min_off_duration_min,
    },
    {
      id: "cooldown",
      label: t("diagram.cooldown"),
      minutes: cycle.cooldown_duration_min,
    },
  ];
}

/**
 * The diagram of the cycle, drawn as an inline SVG.
 *
 * @param cycle - The settings of the diagram, already read from the card.
 * @param unit - The temperature unit of Home Assistant, `°C` when unknown.
 */
export function renderCycleDiagram(
  cycle: CycleValues,
  unit: string,
): TemplateResult {
  const plotWidth = WIDTH - MARGIN_LEFT - MARGIN_RIGHT;
  const phases = phasesOf(cycle);
  const totalMinutes = phases.reduce((sum, phase) => sum + phase.minutes, 0);
  const minutesSpan = Math.max(totalMinutes, 1);
  const padding = Math.max((cycle.hysteresis_on + cycle.hysteresis_off) * 0.2, 0.2);
  const minTemp = -cycle.hysteresis_on - padding;
  const maxTemp = cycle.hysteresis_off + padding;
  const tempSpan = Math.max(maxTemp - minTemp, 0.1);
  const plotBottom = PLOT_TOP + PLOT_HEIGHT;
  const x = (minutes: number): number =>
    MARGIN_LEFT + (minutes / minutesSpan) * plotWidth;
  const y = (temperature: number): number =>
    PLOT_TOP + ((maxTemp - temperature) / tempSpan) * PLOT_HEIGHT;
  const startY = y(-cycle.hysteresis_on);
  const targetY = y(0);
  const stopY = y(cycle.hysteresis_off);

  return html`
    <svg
      class="cycle"
      viewBox="0 0 ${WIDTH} ${HEIGHT}"
      role="img"
      aria-label=${t("diagram.title")}
    >
      ${svg`
        <line class="axis" x1=${MARGIN_LEFT} x2=${MARGIN_LEFT} y1=${PLOT_TOP} y2=${plotBottom} />
        <line class="axis" x1=${MARGIN_LEFT} x2=${MARGIN_LEFT + plotWidth} y1=${plotBottom} y2=${plotBottom} />
        <rect class="band" x=${MARGIN_LEFT} y=${stopY} width=${plotWidth} height=${startY - stopY} />
        <line
          class="threshold stop"
          x1=${MARGIN_LEFT} x2=${MARGIN_LEFT + plotWidth}
          y1=${stopY} y2=${stopY}
        />
        <line
          class="threshold target"
          x1=${MARGIN_LEFT} x2=${MARGIN_LEFT + plotWidth}
          y1=${targetY} y2=${targetY}
        />
        <line
          class="threshold start"
          x1=${MARGIN_LEFT} x2=${MARGIN_LEFT + plotWidth}
          y1=${startY} y2=${startY}
        />
        <text class="label" x=${MARGIN_LEFT - 7} y=${stopY + 3} text-anchor="end">
          ${formatDelta(cycle.hysteresis_off, unit, true)}
        </text>
        <text class="label" x=${MARGIN_LEFT - 7} y=${targetY + 3} text-anchor="end">
          0
        </text>
        <text class="label" x=${MARGIN_LEFT - 7} y=${startY + 3} text-anchor="end">
          ${formatDelta(cycle.hysteresis_on, unit, false)}
        </text>
      `}
      <text
        class="label axis-label"
        x="12"
        y=${PLOT_TOP + PLOT_HEIGHT / 2}
        text-anchor="middle"
        transform="rotate(-90 12 ${PLOT_TOP + PLOT_HEIGHT / 2})"
      >${t("diagram.axis_temperature")}</text>
      ${svg`
        <text class="label" x=${MARGIN_LEFT + 4} y=${DURATION_TITLE_Y}>
          ${t("diagram.minimum_durations")}
        </text>
      `}
      ${phases.map((phase, index) => {
    const from = phases
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.minutes, 0);
    const width = x(from + phase.minutes) - x(from);
    return svg`
          <rect
            class="phase ${phase.id}"
            x=${x(from)} y=${DURATION_BAR_Y}
            width=${width} height=${DURATION_BAR_HEIGHT}
          />
        `;
  })}
      ${svg`
        <text class="label" x=${MARGIN_LEFT} y=${DURATION_BAR_Y + DURATION_BAR_HEIGHT + 14}>
          0
        </text>
        <text class="label" x=${MARGIN_LEFT + plotWidth} y=${DURATION_BAR_Y + DURATION_BAR_HEIGHT + 14} text-anchor="end">
          ${totalMinutes} min
        </text>
        <text class="label" x=${MARGIN_LEFT + plotWidth / 2} y=${HEIGHT - 3} text-anchor="middle">
          ${t("diagram.axis_time")}
        </text>
      `}
    </svg>
    <div class="diagram-legend">
      <span><i class="swatch start"></i>${t("diagram.on_threshold")}: ${formatDelta(cycle.hysteresis_on, unit, false)}</span>
      <span><i class="swatch stop"></i>${t("diagram.off_threshold")}: ${formatDelta(cycle.hysteresis_off, unit, true)}</span>
      ${phases.map(
    (phase) => html`<span><i class="swatch ${phase.id}"></i>${phase.label}: ${phase.minutes} min</span>`,
  )}
    </div>
    <p class="diagram-note">${t("diagram.note")}</p>
  `;
}

/** The note drawn instead of the picture, when the settings cannot be read. */
export function renderCycleNote(): TemplateResult {
  return html`<p class="diagram-note">${t("diagram.none")}</p>`;
}

/**
 * A temperature with the unit of Home Assistant, without the decimals a
 * threshold of 0.1 °C would not need.
 *
 * @param value - The threshold, in the unit of the installation.
 * @param unit - The temperature unit of Home Assistant.
 */
function formatDelta(value: number, unit: string, positive: boolean): string {
  const rounded = Math.round(Math.abs(value) * 1000) / 1000;
  const sign = positive ? "+" : "\u2212";
  return `${sign}${rounded} ${unit}`;
}

/**
 * Read a number from the values of the card.
 *
 * An empty control reports `""` or `undefined`; a value stored as text by an
 * older entry is read as well, because the diagram describes the settings that
 * the integration will apply, not the shape of what was sent.
 *
 * @param value - The value of the field.
 */
function numberOf(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}
