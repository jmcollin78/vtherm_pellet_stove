# Design

## Context

La grille du diagnostic utilise une premiere colonne de largeur maximale de
contenu, tandis que le dashboard masque les debordements de la carte.

## Goals / Non-Goals

**Goals:** conserver les deux colonnes lorsque l'espace le permet et laisser
les textes se replier dans la largeur disponible.

**Non-Goals:** modifier les valeurs, le dashboard, la regulation ou les autres
widgets.

## Decisions

Utiliser deux colonnes partageant l'espace et autoriser leur reduction ainsi que
la coupure des mots exceptionnellement longs. Conserver les lignes de
description et l'alignement des valeurs. Le dashboard peut agrandir ses lignes
verticalement. Une barre de defilement horizontale masquerait une partie du
diagnostic jusqu'a interaction ; elle n'est pas retenue.

## Risks / Trade-offs

- [Carte tres etroite] → Les libelles et valeurs peuvent occuper plusieurs
  lignes, sans etre tronques.
- [Moteur de test sans calcul de mise en page] → Verifier les styles et le
  contenu automatiquement ; signaler la verification visuelle reelle restante.
