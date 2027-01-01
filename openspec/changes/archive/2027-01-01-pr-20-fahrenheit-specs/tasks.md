# Tasks

## 1. Verification Celsius/Fahrenheit

- [x] 1.1 Verifier les conversions de configuration et du dashboard en Fahrenheit pour les temperatures absolues et les intervalles ; executer `python -m pytest tests/test_config_flow.py tests/test_websocket_api.py -q`.
- [x] 1.2 Ajouter des cas handler comparant Celsius et Fahrenheit aux limites de mapping, aux seuils de pente de 0.2 °C/h et 0.3 °C/h, avec un historique de 12 minutes et avec un boost actif ou le niveau minimal est prioritaire ; executer `python -m pytest tests/test_handler.py tests/test_controller.py tests/test_temperature_history.py -q`.
- [x] 1.3 Si un cas d'equivalence echoue, corriger uniquement le calcul concerne et ajouter le test de regression ; reexecuter les tests cibles des taches 1.1 et 1.2.

## 2. Mise a jour et validation des specs

- [x] 2.1 Reporter les deltas dans les specifications de reference et marquer la tache 4.4 de `stabilize-power-control` ainsi que l'observation Fahrenheit comme resolues uniquement apres reussite de tous les tests d'equivalence ; verifier que les deux suivis sont coherents.
- [x] 2.2 Executer `openspec validate pr-20-fahrenheit-specs --strict --no-interactive` et examiner le diff complet avant d'archiver le change.

## Workflow follow-up

- Archiver le change apres validation et verifier que ses exigences ont ete integrees aux specifications principales.
