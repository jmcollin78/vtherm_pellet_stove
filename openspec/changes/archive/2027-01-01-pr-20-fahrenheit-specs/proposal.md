# Proposal

## Why

La PR #20 a ete fusionnee dans `main` et normalise les temperatures de regulation en Celsius, mais les specifications de reference ne decrivent pas encore ce contrat. La tache 4.4 du change archive `stabilize-power-control` demande aussi de verifier que les calculs de puissance restent equivalents en Celsius et en Fahrenheit.

## What Changes

- Documenter les unites affichees et acceptees par les formulaires et l'API du dashboard, ainsi que le stockage des seuils absolus et des hysteresis en Celsius.
- Formaliser la normalisation des mesures, consignes et ecarts de temperature en Celsius avant regulation, et de la pente en °C/h.
- Ajouter des scenarios d'equivalence Celsius/Fahrenheit couvrant les seuils de mapping, le minimum prioritaire sur le boost et les pentes stabilisees.
- Executer les tests cibles, corriger le code ou les tests uniquement si la comparaison revele une divergence, puis fermer la tache 4.4 et l'observation associee si les resultats le permettent.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `pellet-configuration`: preciser les unites des formulaires et de l'API, et le stockage Celsius des seuils absolus et des intervalles.
- `pellet-regulation`: preciser que les entrees de temperature utilisees pour les decisions sont normalisees en Celsius.
- `power-control`: preciser les unites du mapping et de la pente, et exiger des resultats equivalents pour des mesures Celsius/Fahrenheit equivalentes.

## Impact

- Specifications concernees : `openspec/specs/pellet-configuration`, `pellet-regulation` et `power-control`.
- Verification ciblee : handler, controleur, historique de temperature, flux de configuration et API WebSocket.
- Le code de la PR #20 est deja dans `main`. Aucun changement fonctionnel supplementaire n'est prevu sauf si les scenarios d'equivalence exposes par la tache 4.4 echouent.
- La traduction des marqueurs TODO de la documentation utilisateur francaise de la PR #20 est hors perimetre de cette PR consacree aux specs.
