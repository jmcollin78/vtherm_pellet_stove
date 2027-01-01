# Changelog

## [2.2.0] — 2027-01-01

### Fixed

- On Fahrenheit installations, the controller applies the safety cutoff,
  hysteresis thresholds, and power level thresholds in the correct unit.
  Configuration forms and the dashboard settings card display and accept
  temperatures in Home Assistant’s configured unit. The read-only diagnostics
  widget continues to label stored guardrails in °C. Fahrenheit users should
  check the safety cutoff and hysteresis after upgrading: these values are
  stored in °C, but earlier versions compared them directly to °F readings
  (#20, closes #19). A setpoint rise equivalent to exactly 0.5 °C also triggers
  the boost.
- Rate-limit power-level commands with a configurable interval and deferred
  reevaluation, preserve minimum-power priority, and report software command
  outcomes without claiming physical confirmation (#23, issue #22).
- Fix clipped thermostat diagnostics and improve the diagnostics widget layout
  (#23).
- Calculate temperature slope from local history and preserve inclusive
  thresholds despite floating-point noise; add Celsius/Fahrenheit boundary
  coverage (#24).

### Dependencies

- Update the dashboard UI SDK to 0.4.0, the latest version compatible with
  Versatile Thermostat 10.6.6–12.x. Update the UI toolchain to TypeScript 7.1,
  Vite 8.4, Vitest 5.1, and happy-dom 21.0.4. Home Assistant constraints are
  unchanged.

## [2.1.0] — 2026-12-01

### Added

- **Cartes du dashboard Versatile Thermostat.** L'intégration déclare un module
  UI au dashboard (`vtherm_dashboard`) : une synthèse des poêles en régulation
  pellet, un diagnostic en lecture seule par thermostat, une carte de réglages
  pour un thermostat et la carte équivalente pour l'entrée globale. Le dashboard
  reste facultatif : son absence ne produit ni erreur ni avertissement.
- Les cartes lisent les valeurs **effectivement utilisées** et les écrivent par
  une API WebSocket interne (`config/get`, `config/save`, `config/scope`),
  réservée aux administrateurs. Un lot refusé renvoie une erreur **par champ**,
  affichée au voisinage du champ fautif.
- La carte grise les champs dont la valeur n'a aucun effet : tant que le pilotage
  du niveau de puissance est sur arrêt, ses cinq réglages dépendants sont
  désactivés, immédiatement et sans rien effacer. De même, la durée du boost est
  grisée tant que le boost après hausse de consigne est sur arrêt. Les
  interrupteurs eux-mêmes restent actifs.
- Le changement de portée (entrée globale ↔ entrée dédiée) prend effet
  immédiatement et **copie les valeurs effectives** : la régulation ne change pas
  au moment de la bascule.
- Les bornes numériques du formulaire d'options sont extraites dans `const.py` et
  partagées avec la validation des commandes, avec un test d'égalité : les deux
  chemins d'écriture appliquent la même règle.
- Projet `ui/` : sources TypeScript, tests unitaires Vitest et documentation de
  build. Le bundle `custom_components/vtherm_pellet_stove/www/vtherm-pellet-stove.js`
  est **committé**, car aucune CI du dépôt n'installe Node.
- Documentation utilisateur (FR/EN) des quatre cartes et du modèle de portée,
  plus `tech-docs/dashboard-websocket-contract.md` pour le contrat des commandes.
  - `tech-docs/verification-dashboard.md` : la grille de recette fonctionnelle des
  cartes, utilisée pour la vérification manuelle dans une instance de test
  (section 9 du change).

### Changed

- **Mise en page alignée sur le dashboard.** Les deux widgets ajoutent la marge
  intérieure de la carte que le dashboard dessine autour d'eux : leur titre n'est
  plus collé au bord supérieur. La carte de configuration prend la largeur d'une
  section native, jusqu'à une largeur qui reste lisible (1240 px), et la marge
  qui l'entoure.
- **Dépendance `vtherm_api` relevée de `>=0.7.0` à `>=0.13.1`.** Cette version
  minimale est la première publiée qui expose le registre de plugins UI
  (`VThermAPI.register_ui_plugin` / `unregister_ui_plugin`), sans lequel
  l'intégration ne peut pas déclarer ses cartes au dashboard. Le virtualenv de
  développement, figé sur `0.8.0`, a été aligné sur cette exigence.
- `vtherm_dashboard` et `http` sont déclarés dans `after_dependencies` : le
  dashboard est une dépendance d'ordre de démarrage facultative, jamais une
  dépendance obligatoire.
- **Rupture — nom affiché du capteur de diagnostic.** Le capteur est désormais
  rattaché à l'appareil du thermostat VTherm, afin que le SDK du dashboard le
  trouve par son chemin standard. L'`entity_id` et l'`unique_id` sont conservés,
  ainsi que l'historique et les automatisations existantes ; seul l'appareil de
  rattachement et le nom affiché changent. En cas d'échec de résolution de
  l'appareil du thermostat, le capteur retombe sur un appareil propre au plugin
  plutôt que d'être omis.

## [1.0.0] — 2026-10-22

### Added

- `vtherm_pellet_stove.reset` action targeting one pellet VTherm: switch OFF, clear regulation history and software cooldown, persist and publish the reset, and leave restart to the user (#5).
- English and French action labels, errors and usage documentation; reset, concurrency and Home Assistant service tests.

## [0.1.0] — 2026-04-26

### Added

- **Sprint 0 — Squelette**
  - `manifest.json`, `const.py`, `factory.py`, `handler.py` (stub), `config_flow.py`.
  - Parameterizable config-flow: hysteresis thresholds, pellet guard-rails (min on/off, cooldown, safety), power level control.
  - French and English translations (`translations/{fr,en}.json`).
  - Brand assets (placeholder PNGs).
  - `pyproject.toml`, `requirements_dev.txt`, `requirements_test.txt`, `hacs.json`.
  - Devcontainer for VS Code.
  - GitHub Actions CI: HACS validation, pytest, release workflow.
  - Architecture documentation in `tech-docs/plugin-architecture.md`.

- **Sprint 1 — Logique métier**
  - `pellet/state.py` — `PelletState` dataclass with `restore_state` / `save_state`.
  - `pellet/hysteresis.py` — `HysteresisDecider`: binary ON/OFF with parameterizable thresholds.
  - `pellet/cycle_guard.py` — `CycleGuard`: `can_turn_on` / `can_turn_off`, safety override.
  - `pellet/power_mapper.py` — `PowerMapper`: ΔT/slope → level index mapping table.
  - `pellet/boost.py` — `BoostManager`: temporary max-power boost after setpoint rise.
  - `pellet/controller.py` — `PelletRegulationController`: full orchestration, exposes `prop_algorithm` contract.
  - Unit tests covering all functional scenarios (scenarios 1–6, 8, 9 from the architecture doc).

- **Sprint 2 — Intégration HA**
  - `handler.py` fully implemented: `init_algorithm`, `async_added_to_hass`, `async_startup`, `remove`, `control_heating`, `on_state_changed`, `on_scheduler_ready`, `_apply_power_level`.
  - Option resolution strategy: per-thermostat entry > global defaults entry > `DEFAULT_OPTIONS`.
  - Power level anti-spam: service call skipped if level unchanged.
  - Persistent state via `homeassistant.helpers.storage.Store`.
  - `config_flow.py`: `PelletStoveConfigFlow` + `PelletStoveOptionsFlow` with `is_matching` override.
  - Integration tests: handler scenarios 7 (option reload) and 10 (HA restart restore).

- **Sprint 3 — Documentation & release**
  - `documentation/en/vtherm_pellet_stove.md` — full user guide in English.
  - `documentation/fr/vtherm_pellet_stove.md` — guide utilisateur complet en français.
  - `documentation/en/technical_doc.md` — developer/maintainer technical reference in English.
  - `documentation/fr/technical_doc.md` — documentation technique en français.
  - Updated `README.md` and `README.fr.md` with HACS / GitHub Release / License badges and links to all documentation files.

