# Proposal

## Why

L'issue [#16](https://github.com/jmcollin78/vtherm_pellet_stove/issues/16)
demande que `vtherm_pellet_stove` propose ses propres cartes au dashboard
[`vtherm_dashboard`](https://github.com/bontiv/vtherm_dashboard), qui centralise
dans une page unique les cartes des plugins de Versatile Thermostat.

Aujourd'hui l'intégration est invisible de ce dashboard : elle n'enregistre aucun
plugin UI et n'expose aucun module JavaScript. Un utilisateur qui pilote ses
poêles à pellets depuis le dashboard ne peut ni voir la phase de régulation, ni
consulter le diagnostic, ni régler l'algorithme : il doit ouvrir les entités ou
l'écran d'options de Home Assistant.

Le plugin voisin `vtherm_auto_start_stop` a déjà parcouru ce chemin avec succès
(module servi en statique, déclaration dans `vtherm_api`, bundle Vite committé).
Ce changement transpose le précédent au modèle de données du pellet, qui diffère
sur trois points structurants : l'intégration n'a aucune entité de réglage, sa
configuration vit dans l'entrée de configuration, et son capteur de diagnostic
est rattaché à un appareil séparé.

## What Changes

- Déclaration d'un plugin UI auprès de `vtherm_api` et service du module
  JavaScript par un chemin statique de l'intégration, conditionné à la présence
  du dashboard.
- Ajout de quatre contributions au dashboard :
  - un **widget de synthèse** dans l'onglet Tableau de bord, listant tous les
    thermostats en régulation pellet avec leur nom, leur phase, leur dernier
    motif et leur prochaine échéance ;
  - un **widget de diagnostic** dans la vue d'ensemble d'un thermostat ;
  - une **carte de configuration** dans le menu d'un thermostat, avec le switch
    de portée, les champs éditables, l'action de réinitialisation et sa propre
    barre Annuler/Enregistrer ;
  - une **carte de configuration** de l'entrée globale, dans le menu général.
- Ajout d'une API WebSocket interne à l'intégration pour lire les valeurs
  effectives et leur provenance, enregistrer un lot de valeurs, et basculer un
  thermostat entre l'entrée globale et une entrée dédiée.
- **BREAKING (interne)** : déplacement du capteur de diagnostic du thermostat
  depuis l'appareil propre de l'intégration vers l'appareil du VTherm, afin que
  le SDK du dashboard puisse le découvrir. L'`entity_id` et l'`unique_id` sont
  conservés ; le nom affiché change, ce qui est accepté.
- Passage de la dépendance `vtherm_api` à `>=0.13.1`, première version publiée
  contenant le registre de plugins UI, et déclaration du dashboard en
  `after_dependencies`.
- Ajout d'un projet TypeScript autonome sous `ui/`, dont le bundle est committé
  dans `www/`, la CI du dépôt n'exécutant aucune étape Node.

Aucune modification de la régulation, du contrôleur, du simulateur ni du
comportement de commande du poêle. Aucune modification du dépôt
`vtherm_dashboard`.

## Capabilities

### New Capabilities

- `pellet-dashboard` : la présence de l'intégration dans le dashboard. Couvre la
  déclaration conditionnelle du plugin UI, les quatre contributions et leur
  visibilité, l'API WebSocket de lecture, d'enregistrement et de portée, la
  réutilisation ou la création de l'entrée dédiée, l'action de réinitialisation,
  et les catalogues de traduction des cartes.

### Modified Capabilities

- `runtime-state` : l'exigence « Identite de l'appareil de diagnostic » change.
  Le capteur n'est plus rattaché à un appareil propre à l'intégration mais à
  l'appareil du thermostat, tout en conservant sa clé de traduction, son
  `unique_id` et son `entity_id`.

## Impact

**Code**

- `manifest.json` : `after_dependencies`, exigence `vtherm_api`, version.
- `const.py` : constantes du dashboard, bornes de validation partagées, noms des
  commandes WebSocket.
- `__init__.py` : chemin statique et enregistrement du plugin UI, conditionnels.
- `websocket_api.py` (nouveau) : lecture, enregistrement, bascule de portée.
- `config_store.py` (nouveau) : résolution de l'entrée effective, création et
  suppression de l'entrée dédiée, validation des valeurs.
- `sensor.py` : rattachement du capteur à l'appareil du thermostat, avec repli.
- `ui/` (nouveau) : projet Vite et sources TypeScript des quatre contributions.
- `www/vtherm-pellet-stove.js` (nouveau) : bundle committé.
- `translations/` : messages d'erreur des commandes WebSocket.

**Dépendances**

- `vtherm_api>=0.13.1` (au lieu de `>=0.7.0`), non installée dans le venv de
  développement actuel (0.8.0), qui devra être remonté pour tester ce chemin.
- `@vtherm/dashboard-sdk`, `lit`, `vite`, `vitest`, `happy-dom` en dépendances
  de développement du projet `ui/` uniquement.

**Documentation**

- `README.md` et `README.fr.md` : plus-value du dashboard et mode de test.
- `documentation/en/`, `documentation/fr/` et `tech-docs/` : les quatre cartes,
  le modèle de portée globale/dédiée, et la rupture de nom du capteur.

**Tests**

- Commandes WebSocket, résolution et bascule de portée, validation des bornes.
- Non-régression de l'`entity_id`, de l'`unique_id` et de la clé de traduction du
  capteur après le changement d'appareil.
- Enregistrement du plugin UI conditionné à la présence du dashboard.
