# vtherm_pellet_stove — User Guide

> Plugin for [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat) that brings a pellet-stove-aware proportional regulation algorithm (`pellet_regulation`) to Home Assistant.

---

## Table of contents

- [vtherm\_pellet\_stove — User Guide](#vtherm_pellet_stove--user-guide)
  - [Table of contents](#table-of-contents)
  - [1. Prerequisites](#1-prerequisites)
  - [2. Installation](#2-installation)
    - [Via HACS (recommended)](#via-hacs-recommended)
    - [Manual installation](#manual-installation)
  - [Quick Start — Setting up a pellet stove VTherm in 5 steps](#quick-start--setting-up-a-pellet-stove-vtherm-in-5-steps)
    - [Step 1 — Install Versatile Thermostat](#step-1--install-versatile-thermostat)
    - [Step 2 — Install vtherm\_pellet\_stove and create the global defaults](#step-2--install-vtherm_pellet_stove-and-create-the-global-defaults)
    - [Step 3 — Create the VTherm of type over\_switch](#step-3--create-the-vtherm-of-type-over_switch)
    - [Step 4 — Configure climate underlying commands](#step-4--configure-climate-underlying-commands)
    - [Step 5 — Link vtherm\_pellet\_stove to the VTherm](#step-5--link-vtherm_pellet_stove-to-the-vtherm)
  - [3. How it works](#3-how-it-works)
  - [4. Configuring Versatile Thermostat](#4-configuring-versatile-thermostat)
  - [5. Plugin configuration](#5-plugin-configuration)
    - [5.1 Global defaults entry](#51-global-defaults-entry)
    - [5.2 Per-thermostat entry](#52-per-thermostat-entry)
    - [5.3 Options flow](#53-options-flow)
  - [5 bis. Versatile Thermostat dashboard](#5-bis-versatile-thermostat-dashboard)
    - [The four cards](#the-four-cards)
    - [Scope of the values](#scope-of-the-values)
    - [Editing and saving](#editing-and-saving)
    - [Greyed fields](#greyed-fields)
    - [Resetting the regulation](#resetting-the-regulation)
    - [The diagnostic sensor moved to another device](#the-diagnostic-sensor-moved-to-another-device)
    - ["I do not see any card"](#i-do-not-see-any-card)
  - [6. Configuration reference](#6-configuration-reference)
    - [Hysteresis](#hysteresis)
    - [Pellet guard-rails](#pellet-guard-rails)
    - [Power level control (optional)](#power-level-control-optional)
  - [7. Full example — Duepi EVO stove](#7-full-example--duepi-evo-stove)
    - [Step 1 — Install the plugin](#step-1--install-the-plugin)
    - [Step 2 — Create the VTherm](#step-2--create-the-vtherm)
    - [Step 3 — Configure the plugin](#step-3--configure-the-plugin)
    - [Step 4 — Verify](#step-4--verify)
  - [8. State diagram](#8-state-diagram)
  - [9. Troubleshooting](#9-troubleshooting)
    - [The stove never turns on](#the-stove-never-turns-on)
    - [The stove turns on but the power level stays at the default](#the-stove-turns-on-but-the-power-level-stays-at-the-default)
    - [The stove does not turn off despite the room being warm](#the-stove-does-not-turn-off-despite-the-room-being-warm)
    - [HA restarted and the stove state is inconsistent](#ha-restarted-and-the-stove-state-is-inconsistent)

---

## 1. Prerequisites

| Requirement                                                                | Minimum version |
| -------------------------------------------------------------------------- | --------------- |
| Home Assistant                                                             | 2026.4          |
| [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat) | 10.0            |
| HACS                                                                       | 1.34            |

The stove may be controlled through a `climate` entity (Duepi EVO, ESPHome, MCZ, EdilKamin, …) or a native dry-contact `switch` in VTherm `over_switch` mode. The plugin never communicates directly with the stove; its target remains the VTherm `climate` entity.

---

## 2. Installation

### Via HACS (recommended)

[![Add to HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jmcollin78&repository=vtherm_pellet_stove&category=Integration)

1. Open HACS → **Integrations** → menu **⋮** → **Custom repositories**.
2. Add `https://github.com/jmcollin78/vtherm_pellet_stove` as an **Integration**.
3. Search for **Versatile Thermostat Pellet Stove** and click **Download**.
4. Restart Home Assistant.

### Manual installation

1. Download the latest release from [GitHub Releases](https://github.com/jmcollin78/vtherm_pellet_stove/releases).
2. Copy the `custom_components/vtherm_pellet_stove` folder into your HA `config/custom_components/` directory.
3. Restart Home Assistant.

---

## Quick Start — Setting up a pellet stove VTherm in 5 steps

This section walks you through the complete setup from scratch. Each step links to the detailed reference section for more information.

### Step 1 — Install Versatile Thermostat

If Versatile Thermostat is not already installed:

1. Open HACS → **Integrations**.
2. Search for **Versatile Thermostat** and click **Download**.
3. Restart Home Assistant.
4. Go to **Settings → Devices & Services → Add Integration**, search for **Versatile Thermostat** and complete its initial setup.

Refer to the [Versatile Thermostat documentation](https://github.com/jmcollin78/versatile_thermostat) for details.

### Step 2 — Install vtherm_pellet_stove and create the global defaults

1. Install this plugin following [§2 Installation](#2-installation).
2. After the restart, go to **Settings → Devices & Services**.
3. Click **Add Integration** and select **Versatile Thermostat Pellet Stove**.
4. A **global defaults** entry is created automatically with sensible default values. It applies to every pellet stove VTherm that has no per-thermostat override.
5. *(Optional)* Click **Options** on the global entry to adjust the defaults (hysteresis, guard-rails, power levels…) now or later — see [§6 Configuration reference](#6-configuration-reference).

### Step 3 — Create the VTherm of type `over_switch`

1. Go to **Settings → Devices & Services → Versatile Thermostat → Add**.
2. Choose thermostat type **`over_switch`**.
3. In the **Underlying entity** field, select either the stove's `climate` entity (e.g. `climate.duepi_evo`) or the native dry-contact `switch`.
4. In the **Proportional function** (algorithm) field, select **`pellet_regulation`**.
5. Set the cycle duration (`cycle_min`) to `60` minutes.
6. Set **Minimal activation delay** to `1800` s (30 min) and **Minimal deactivation delay** to `1500` s (25 min) — these should align with `min_on_duration_min` and `min_off_duration_min + cooldown_duration_min`.
7. Complete the remaining VTherm settings (name, temperature sensor, etc.) and save.

### Step 4 — Configure climate underlying commands

This step applies only to a `climate` underlying. On the **underlying entity** configuration page of the VTherm you just created:

1. Open the VTherm entity → **Options** → **Underlying entities** page.
2. In the **Switch ON command** (`vswitch_on`) field, enter:
   ```
   set_hvac_mode/hvac_mode:heat
   ```
3. In the **Switch OFF command** (`vswitch_off`) field, enter:
   ```
   set_hvac_mode/hvac_mode:off
   ```
4. Save. VTherm will call `climate.set_hvac_mode(hvac_mode=heat/off)` to request stove operation.

For a `switch` underlying, VTherm uses its native switch control: do not enter `set_hvac_mode` commands or create an intermediate climate entity.

### Step 5 — Link vtherm_pellet_stove to the VTherm

Choose one of the two options depending on whether you need parameters specific to this stove:

**Option A — Use the global defaults (no action needed)**

If the global default parameters suit this stove, no additional step is required. The VTherm automatically picks up the global defaults because it is configured with the `pellet_regulation` algorithm.

**Option B — Create a per-thermostat entry (recommended for fine-tuning)**

1. Go to **Settings → Devices & Services → Versatile Thermostat Pellet Stove → Add entry**.
2. Select the VTherm `climate` entity created in Step 3.
3. Adjust the parameters specifically for this stove (e.g. different `min_on_duration_min`, adapted `power_levels`).
4. Save. This entry overrides the global defaults only for this VTherm — see [§5 Plugin configuration](#5-plugin-configuration).

> Per-thermostat values always take precedence over the global defaults. You can have one entry per stove.

The per-thermostat entry targets the VTherm `climate`, even when it controls a `switch`. The underlying type is detected automatically; setup, Options and reconfiguration forms show the dry-contact warning alongside the three duration fields. No manual switch/climate selection is required.

---

## 3. How it works

`vtherm_pellet_stove` registers the **`pellet_regulation`** algorithm in the VTherm API. When a `over_switch` VTherm is configured to use this algorithm, the plugin:

1. **Calculates `on_percent`** — a binary 0 or 1 value derived from a parameterizable hysteresis on the room temperature.
2. **Applies pellet-specific guard-rails** — minimum on/off durations and a cooldown delay to prevent excessive ignition cycles.
3. **Requests ON/OFF through VTherm** — climate transitions use `vswitch_on/off`; an underlying switch uses VTherm's native switch path. Stable control states do not repeat commands.
4. **Optionally adjusts the power level** — for a climate underlying, the plugin calls `set_fan_mode` or `set_preset_mode` according to temperature gap (ΔT) and slope.

```
Room too cold                         Room at setpoint
─────────────────────────────────────────────────────
current ≤ target − hysteresis_on      |
  → on_percent = 1                    |   hold / off
  → VTherm sends vswitch_on ──────►  climate.poele_pellets
                                           set_hvac_mode(heat)
```

With a dry contact, ON/OFF is only a request: flame and successful shutdown are not observed. At startup, a known contact state is adopted without creating a transition timestamp. Usable timestamps are preserved and Home Assistant downtime counts; without a relevant timestamp, no artificial initial delay is imposed. No Recorder history is read. Users must account for operations before Home Assistant started.

**VTherm compatibility:** do not enable this path with VTherm 10.6.4, whose automatic repair can reverse passive adoption of an ON contact in `heat` mode. Wait for a version implementing the contract tracked by [issue #2223](https://github.com/jmcollin78/versatile_thermostat/issues/2223), and validate that version before use.

---

## 4. Configuring Versatile Thermostat

Create a VTherm in **`over_switch`** mode and set the following options:

| VTherm option                    | Value                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------- |
| **Thermostat type**              | `over_switch`                                                                           |
| **Underlying entity**            | `climate.<your_stove>` or `switch.<dry_contact>`                                        |
| **Proportional function**        | `pellet_regulation`                                                                     |
| **Custom commands**              | `vswitch_on/off` with `set_hvac_mode` only for a climate underlying                     |
| **Cycle duration** (`cycle_min`) | 60 (minutes) — the cycle scheduler runs every hour                                      |
| **Minimal activation delay**     | 1800 (seconds, i.e. 30 min) — must match `min_on_duration_min`                          |
| **Minimal deactivation delay**   | 1500 (seconds, i.e. 25 min) — must match `min_off_duration_min + cooldown_duration_min` |

> **Why `over_switch`?** VTherm's `over_switch` mode exposes the `InterfacePropAlgorithmFactory` extension point that allows external plugins to register custom regulation algorithms. The `vswitch_on/off` options let you target any HA domain, including `climate`.

Pellet Stove configuration always selects the VTherm `climate`. For a dry contact, set `min_on_duration_min` to cover ignition and useful heating; `min_off_duration_min` plus `cooldown_duration_min` must cover shutdown and rest. The switch provides no physical feedback. Without a usable persisted timestamp, the initial delay is considered satisfied; users are responsible for the actual stove state and prior operations.

---

## 5. Plugin configuration

### 5.1 Global defaults entry

On **first installation**, the integration creates a single **global defaults** entry automatically (with the default values from §6). All VTherm thermostats using `pellet_regulation` that have no per-thermostat entry will inherit these values.

Go to **Settings → Devices & Services → Versatile Thermostat Pellet Stove** to edit these defaults via the **Options** button.

### 5.2 Per-thermostat entry

Click **Add entry** to create a per-thermostat override:

1. Select the VTherm `climate` entity you want to target.
2. Adjust any parameter — only this thermostat will use the overridden values.

Per-thermostat values always take precedence over the global defaults.

### 5.3 Options flow

Both the global entry and per-thermostat entries expose an **Options** button that lets you change parameters without reinstalling. Changes are applied immediately: the targeted VTherm(s) are reloaded automatically.

---

## 5 bis. Versatile Thermostat dashboard

If the [vtherm_dashboard](https://github.com/bontiv/vtherm_dashboard) is installed, the plugin adds four elements to it. The dashboard is **optional**: without it, the plugin behaves exactly as before, with no error and no warning in the log.

### The four cards

| Card                    | Where it appears           | What it does                                                                       |
| ----------------------- | -------------------------- | ---------------------------------------------------------------------------------- |
| **Overview**            | Dashboard tab, two columns | A table: one stove per row, with its phase, its last reason and its next deadline. |
| **Diagnostics**         | Overview of one thermostat | Phase, on-percent, current level, elapsed time, boost and guard-rails. Read-only.  |
| **Thermostat settings** | Menu of one thermostat     | Edits the pellet settings of that thermostat alone. Holds the scope and the reset. |
| **Global settings**     | General menu               | Edits the global defaults entry. Same fields, without the reset action.            |

The overview is hidden when no thermostat uses `pellet_regulation`, and the thermostat cards appear only on a thermostat in the pellet regulation.

### Scope of the values

Each thermostat takes its settings either from the **global** entry or from a **dedicated** entry. The card always says which scope the displayed values come from.

- **Personalise this thermostat** creates a dedicated entry by **copying the current effective values**. The regulation therefore does not change at all when you switch.
- **Use the global values** removes the dedicated entry and the thermostat falls back to the global entry.

The scope switch takes effect **immediately**, without waiting for a save: it creates or removes a configuration entry, which is a structural change. While the values come from the global entry, the fields of a thermostat card are read-only — that is the cost of never writing outside the entry that owns the values.

### Editing and saving

The card works on a draft:

1. Change one or several fields — they are marked as unsaved.
2. **Save** writes every change in one operation.
3. **Discard** goes back to the values actually in use, without writing anything.

If a value falls outside the allowed range, the integration refuses **the whole batch** and the error is shown next to the faulty field. No value is written in that case.

### Greyed fields

A field whose value has no effect with the settings shown is **greyed**. Today this concerns two settings:

- **Power level control**: while **Enable power level control** is off, the interval remains visible but greyed; the attribute, levels, default level and boost settings are hidden.
- **Boost after a setpoint increase**: while **Enable boost after setpoint increase** is off, the **Boost duration** field is greyed, because the regulation builds no boost and therefore never reads that duration.

The switches themselves always stay active, otherwise the setting they drive could never be turned back on.

The greying follows the draft: toggling a switch greys or restores the fields **immediately**, without waiting for the save. And it only greys: **the value is kept** and is still written with the others, so a setting prepared in advance is not lost.

### Resetting the regulation

The card of a thermostat offers **Reset regulation**, which calls the existing `vtherm_pellet_stove.reset` service. The action is absent from the global card: the service targets a `climate` entity, and the global entry designates none.

A refusal is explained in the card: the thermostat was not OFF, it is locked, it is not ready, or the state could not be saved.

### The diagnostic sensor moved to another device

This version attaches the diagnostic sensor to **the device of the VTherm thermostat** instead of a device of the plugin. That is what lets the dashboard find it through the standard SDK path.

Accepted breaking change, worth knowing: **the displayed name of the sensor changes** (it now derives from the thermostat name). Its `entity_id` and `unique_id` are preserved, though, so your automations, your history and your existing cards keep working. If the thermostat device cannot be resolved, the sensor is created on a device of the plugin rather than omitted.

### "I do not see any card"

- Check that the dashboard is installed **and loaded**: the plugin contributes nothing if it starts before the dashboard. Reloading the integration after installing the dashboard is enough.
- Force a browser reload (`Ctrl+Shift+R`): the module is imported by a versioned URL.
- Check the log of the dashboard: a missing or failing module shows up there.

---

## 6. Configuration reference

The Home Assistant configuration forms and dashboard use the installation’s temperature unit. On a Fahrenheit installation, the default safety cutoff is 78.8 °F. The default start threshold is 0.9 °F below the target, and the stop threshold is 0.54 °F above it. The minimum run and rest times still apply.

### Hysteresis

| Parameter        | Default  | Description                                                        |
| ---------------- | -------- | ------------------------------------------------------------------ |
| `hysteresis_on`  | `0.5 °C` | Start heating when `current_temp ≤ target − hysteresis_on`.        |
| `hysteresis_off` | `0.3 °C` | Stop heating when `current_temp ≥ target + hysteresis_off`.        |
| `min_on_percent` | `0.0`    | `on_percent` sent to the scheduler when the algorithm decides OFF. |
| `max_on_percent` | `1.0`    | `on_percent` sent to the scheduler when the algorithm decides ON.  |

### Pellet guard-rails

| Parameter               | Default   | Description                                                                                       |
| ----------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| `min_on_duration_min`   | `30 min`  | Minimum time between an ON request and a regulation OFF; include ignition and useful heating.     |
| `min_off_duration_min`  | `20 min`  | Minimum off time before re-ignition; together with cooldown, cover shutdown and rest.             |
| `cooldown_duration_min` | `5 min`   | Additional delay after OFF, added to the minimum off duration.                                    |
| `safety_room_temp`      | `26.0 °C` | Room temperature above which the stove is **immediately forced off** (overrides all guard-rails). |

### Power level control (optional)

| Parameter                   | Default                 | Description                                                              |
| --------------------------- | ----------------------- | ------------------------------------------------------------------------ |
| `power_control_enabled`     | `true`                  | Enable/disable the power level control feature.                          |
| `power_control_attribute`   | `fan_mode`              | HA climate attribute used to set the level: `fan_mode` or `preset_mode`. |
| `power_levels`              | `["1","2","3","4","5"]` | Ordered list of level values (weakest → strongest).                      |
| `power_default_level_index` | `2`                     | Default index when the room temperature is unavailable.                 |
| `power_min_level_interval_min` | `10 min`             | Minimum time between level command attempts, 0–120 minutes; 0 disables it. |
| `power_boost_enabled`       | `true`                  | Enable a temporary boost to maximum after a setpoint increase.           |
| `power_boost_duration_min`  | `15 min`                | Duration of the boost phase.                                             |

Power control and boost apply only to a `climate` underlying. For a dry-contact `switch`, they are automatically inhibited at runtime without changing the configured settings. Diagnostics describe the regulator's software state, not measured power, flame or successful shutdown.

The slope uses readings at each control over a 15-minute window and requires at least 10 minutes between the oldest and newest readings; otherwise it is treated as zero. Repeated readings are not proof that the sensor has refreshed, and the window starts empty after restart.
The thresholds described here assume Celsius inputs; Fahrenheit equivalence has not yet been verified.

The interval applies to increases and decreases, including a minimum or boosted level; OFF is not delayed. An actual setpoint change releases the interval. When the room is more than 0.3 °C above the target, minimum power takes precedence over boost while heating remains requested. A deferred command is recalculated at its deadline. The remaining interval and last service results are restored after restart when available; failed attempts are also spaced. A service acceptance does not confirm the physical level.

---

## 7. Full example — Duepi EVO stove

This example assumes the stove is exposed as `climate.duepi_evo` with `fan_modes` = `["1", "2", "3", "4", "5"]`.

### Step 1 — Install the plugin

Follow §2.

### Step 2 — Create the VTherm

In **Settings → Devices & Services → Versatile Thermostat → Add**:

```yaml
# Equivalent YAML for reference (the UI is recommended)
type: over_switch
heater: climate.duepi_evo
vswitch_on: "set_hvac_mode/hvac_mode:heat"
vswitch_off: "set_hvac_mode/hvac_mode:off"
proportional_function: pellet_regulation
cycle_min: 60
minimal_activation_delay: 1800
minimal_deactivation_delay: 1500
```

### Step 3 — Configure the plugin

In **Settings → Devices & Services → Versatile Thermostat Pellet Stove → Options**:

| Parameter                  | Recommended value       | Reasoning                                          |
| -------------------------- | ----------------------- | -------------------------------------------------- |
| `hysteresis_on`            | `0.5`                   | Comfortable margin to avoid unnecessary ignitions. |
| `hysteresis_off`           | `0.3`                   | Narrower: once warm, cut off quickly.              |
| `min_on_duration_min`      | `30`                    | Minimum recommended by Duepi EVO documentation.    |
| `min_off_duration_min`     | `20`                    | Allow the stove to cool before re-ignition.        |
| `cooldown_duration_min`    | `5`                     | Extra margin for exhaust clearance.                |
| `safety_room_temp`         | `26.0`                  | Suitable for a living room; raise for a garage.    |
| `power_control_enabled`    | `true`                  | Activate automatic power level control.            |
| `power_control_attribute`  | `fan_mode`              | Duepi EVO uses `fan_mode` for power.               |
| `power_levels`             | `["1","2","3","4","5"]` | Match the stove's `fan_modes`.                     |
| `power_boost_duration_min` | `15`                    | 15-minute boost after setpoint rise.               |

### Step 4 — Verify

1. Check that `climate.duepi_evo` goes to `hvac_mode: heat` when the VTherm calls for heating.
2. Check the VTherm attributes in **Developer Tools → States** — look for the `pellet_regulation` attribute block:

```json
{
  "pellet_regulation": {
    "is_heating": true,
    "on_percent": 1.0,
    "current_level": "3",
    "elapsed_on_min": 12,
    "last_reason": "below_on_threshold"
  }
}
```

---

## 8. State diagram

The stove transitions through the following logical states:

```
               ┌──────────────────────────────────────────┐
               ▼                                          │
           ┌───────┐  on_percent=1 (min_off+cooldown      │
           │  Off  │  elapsed)                            │
           └───┬───┘                                      │
               │                                          │
               ▼                                          │
          ┌──────────┐  min_on_duration                   │
          │ Igniting │  not yet reached                   │
          └────┬─────┘                                    │
               │  min_on_duration reached                 │
               ▼                                          │
          ┌─────────┐  on_percent=0 (min_on               │
          │ Burning │──elapsed OR safety override) ──► Cooldown
          └─────────┘                                     │
                                                          │
                                              min_off + cooldown elapsed
```

> `Igniting` and `Burning` are logical views of `is_heating=True`. `Cooldown` is `is_heating=False` while `min_off + cooldown` has not yet elapsed.

---

## 9. Troubleshooting

### The stove never turns on

- Check that `vswitch_on = "set_hvac_mode/hvac_mode:heat"` is set on the VTherm.
- Verify that `climate.<stove>` accepts `hvac_mode: heat` (test manually in Developer Tools → Services).
- Check that `current_temperature` is available on the VTherm and is below `target − hysteresis_on`.
- Verify that `min_off_duration_min + cooldown_duration_min` has elapsed since the last OFF.

### The stove turns on but the power level stays at the default

- Ensure `power_control_enabled` is `true`.
- Check that `power_levels` matches the `fan_modes` (or `preset_modes`) reported by the stove entity.
- Look for errors in the HA log for `vtherm_pellet_stove`.

### The stove does not turn off despite the room being warm

- Check that `current_temperature ≥ target + hysteresis_off`.
- Verify that `min_on_duration_min` has elapsed since the last ignition.
- If the room temperature exceeds `safety_room_temp`, the stove should turn off immediately regardless of guard-rails.

### HA restarted and the stove state is inconsistent

- The plugin persists its state in the HA storage (`.storage/vtherm_pellet_stove.*`). If the file is missing or corrupted, the state resets to `is_heating=False`. Guard-rails are applied from that moment forward.
