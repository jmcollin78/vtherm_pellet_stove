# Proposal

## Why

Dans une carte de diagnostic etroite, les libelles et les valeurs debordent
du cadre du dashboard et deviennent illisibles.

## What Changes

- Adapter la disposition du diagnostic a la largeur disponible, sans masquer
  les valeurs ni modifier les donnees presentees.
- Verifier le rendu des libelles et valeurs longs et reconstruire le module UI.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `pellet-dashboard` : lisibilite du diagnostic aux differentes largeurs.

## Impact

Widget de diagnostic, tests UI et bundle distribue. Aucun changement de
regulation, de configuration ou de contrat de donnees.
