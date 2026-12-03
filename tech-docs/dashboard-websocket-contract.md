# Contrat des commandes WebSocket — cartes du dashboard

> Public : développeurs du plugin et du module `ui/`.
> Langue : français.
> Portée : les trois commandes qui font lire et écrire les réglages pellet
> depuis les cartes du dashboard Versatile Thermostat.

---

## 1. Pourquoi une API WebSocket

Le dashboard VTherm ne persiste pas la configuration d'un plugin tiers : il n'a
pas de cible de sauvegarde pour une contribution externe et ne transmet aucune
valeur à un composant qu'il n'héberge pas. Seule l'intégration connaît son
schéma, ses bornes et ses entrées de configuration.

Un **service** ne convient pas non plus : il ne retourne pas de résultat
structuré, donc une erreur de validation ne peut pas être placée au voisinage du
champ fautif. Une commande WebSocket le peut, d'où son emploi.

Les noms de commandes et les codes d'erreur sont déclarés **une seule fois**,
dans `const.py`. Le module `ui/src/config-api.ts` en porte la contrepartie
TypeScript. Les deux fichiers sont couverts par des tests de non-régression.

---

## 2. Les trois commandes

Toutes sont **réservées aux administrateurs** (`@require_admin`) : elles écrivent
la configuration de tous les poêles de l'installation.

| Constante `const.py` | Nom transmis                       | Effet                                          |
| -------------------- | ---------------------------------- | ---------------------------------------------- |
| `WS_GET_CONFIG`      | `vtherm_pellet_stove/config/get`   | Lit les valeurs effectives et leur provenance. |
| `WS_SAVE_CONFIG`     | `vtherm_pellet_stove/config/save`  | Écrit un lot de valeurs.                       |
| `WS_SET_SCOPE`       | `vtherm_pellet_stove/config/scope` | Bascule entre entrée globale et entrée dédiée. |

> **TODO (French translation needed):** describe the optional `temperature_unit` field. It sets the unit of temperature values and bounds and defaults to °C for all three commands. For `get` and `scope`, the card sends `"system"` and receives the installation's unit in `temperature_unit`. It sends that explicit unit back on `save`. Configuration entries stay stored in °C.

### 2.1 `config/get`

Requête :

```json
{ "id": 1, "type": "vtherm_pellet_stove/config/get", "thermostat": "<uid ou null>" }
```

`thermostat` est facultatif. Omis ou `null`, la commande décrit l'entrée
**globale**. Une chaîne désigne l'`unique_id` du VTherm ciblé.

Réponse :

```json
{
  "thermostat": "<uid ou null>",
  "scope": "global" | "dedicated",
  "entry_id": "<entry_id ou null>",
  "temperature_unit": "°C",
  "values": { "<clé>": <valeur>, ... },
  "fields": [
    { "key": "hysteresis_on", "kind": "number", "min": 0, "max": 5, "step": 0.01, "unit": "°C" },
    { "key": "power_control_enabled", "kind": "boolean" },
    { "key": "power_levels", "kind": "text_list" }
  ]
}
```

Points de contrat :

- `values` contient les valeurs **effectives** : celles que la régulation
  utilise réellement, pas celles du schéma. Une entrée dédiée remplace
  entièrement l'entrée globale ; il n'y a pas d'héritage partiel.
- `fields` vient de `const.CONFIG_FIELDS`, la même table que consomme le
  formulaire d'options. Le module n'en porte aucune copie : une modification de
  bornes atteint la carte sans rebuild du bundle.
- `entry_id` vaut `null` quand aucune entrée ne porte encore les valeurs.

### 2.2 `config/save`

Requête :

```json
{
  "id": 2,
  "type": "vtherm_pellet_stove/config/save",
  "thermostat": "<uid ou null>",
  "values": { "<clé>": <valeur>, ... }
}
```

Réponse, succès :

```json
{ "saved": true, "errors": {}, "thermostat": "...", "scope": "...", "entry_id": "...", "values": { ... }, "fields": [ ... ] }
```

Réponse, lot refusé :

```json
{ "saved": false, "errors": { "hysteresis_on": "out_of_range" }, "...": "état courant" }
```

Règles :

- **Validation tout-ou-rien.** Un seul champ fautif fait refuser **tout le lot** :
  aucune valeur n'est écrite et la réponse porte `saved: false`.
- **Les erreurs sont un succès de transport.** Un lot refusé est une réponse
  normale, dotée d'une carte `errors`, et non un message d'erreur WebSocket :
  un message d'erreur ne porte qu'un texte unique, que la carte ne peut pas
  placer au champ concerné.
- **La réponse porte l'état courant**, qu'il y ait eu écriture ou non. Une carte
  qui a dérivé est ainsi redessinée depuis ce que la régulation utilise
  réellement, plutôt que depuis sa propre saisie.
- Codes de champ possibles : `out_of_range`, `invalid_type`, `unknown_field`.
- Une erreur de transport (`send_error`) n'est levée que si aucune entrée de
  configuration ne porte les valeurs : code `no_config_entry`.

### 2.3 `config/scope`

Requête :

```json
{ "id": 3, "type": "vtherm_pellet_stove/config/scope", "thermostat": "<uid>", "scope": "global" | "dedicated" }
```

`thermostat` est **obligatoire** ici : la bascule concerne un thermostat,
jamais l'entrée globale.

Réponse : le même objet que `config/get`.

Règles :

- **Effet immédiat**, indépendant de l'action *Enregistrer* de la carte. La
  bascule crée ou supprime une **entrée de configuration**, c'est-à-dire une
  modification structurelle qu'un brouillon ne doit pas pouvoir annuler.
- `dedicated` **copie les valeurs effectives courantes** dans la nouvelle
  entrée. C'est ce qui garantit qu'aucune valeur ne change à la bascule : la
  régulation continue avec exactement les mêmes paramètres.
- `global` supprime l'entrée dédiée ; le thermostat retombe sur l'entrée
  globale.
- Si aucune entrée globale n'existe, la bascule vers `dedicated` est **refusée**
  avec le code `no_global_entry` plutôt que de créer une configuration vide.

---

## 3. Résolution et provenance

La résolution appartient à `config_store.py`, jamais aux commandes :

- l'entrée **globale** est celle dont `unique_id == DOMAIN` et qui ne cible
  aucun thermostat ;
- l'entrée **dédiée** porte une cible `target == vtherm_uid` ;
- `resolve_effective(hass, thermostat)` retourne les valeurs et la provenance
  (`scope`, `entry_id`), sans effet de bord ;
- `validate_values` applique les bornes de `const.CONFIG_FIELDS`, donc les mêmes
  que le formulaire d'options ;
- `apply_values` écrit dans l'entrée qui possède effectivement les valeurs.

Deux chemins d'écriture (formulaire d'options, cartes) appliquent ainsi la même
règle de validation, sans duplication. Un test vérifie cette égalité de bornes.

---

## 4. Règle du bundle committé

`custom_components/vtherm_pellet_stove/www/vtherm-pellet-stove.js` est
**versionné**. Aucune CI du dépôt n'installe Node : HACS installe le répertoire
du composant tel quel, et la release l'archive en entier. Un bundle absent ou
périmé serait donc publié sans détection.

Le module embarque `@vtherm/dashboard-sdk` : la page du dashboard ne publie
aucune import map, un import nu échouerait dans le navigateur. Le SDK étant sans
état côté page, plusieurs copies dans plusieurs bundles restent compatibles.

Conséquences pratiques, détaillées dans `ui/README.md` :

- un build doit être committé **dans le même commit** que les sources qui l'ont
  produit ;
- un bundle se vérifie par `npm run build` puis `git diff --exit-code` sur
  `www/` : un diff vide prouve la reproductibilité ;
- le bundle ne doit contenir **aucun import nu non résolu** ;
- une montée de version du SDK impose un rebuild.

---

## 5. Où vivent les identifiants

La règle est : **un identifiant se déclare une fois, dans `const.py`, côté
Python**. Une seconde déclaration n'est admise que lorsqu'aucun mécanisme ne
permet de la dériver, et elle est alors isolée dans une constante nommée, jamais
répétée en littéral.

| Identifiant                                       | Déclaration | Contrepartie TypeScript                                      | Justification                                                                                                                                   |
| ------------------------------------------------- | ----------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `WS_GET_CONFIG`, `WS_SAVE_CONFIG`, `WS_SET_SCOPE` | `const.py`  | `ui/src/config-api.ts`                                       | Le navigateur ne lit pas `const.py` : le nom traverse la frontière du langage et doit y être écrit. Les deux côtés sont couverts par des tests. |
| `SCOPE_GLOBAL`, `SCOPE_DEDICATED`                 | `const.py`  | type `Scope` de `config-api.ts`                              | Même raison : ce sont des valeurs de protocole.                                                                                                 |
| `ERR_*`                                           | `const.py`  | aucune : le module affiche le code reçu                      | Les codes sont traduits par la clé `error.<code>` ; un code inconnu retombe sur un texte générique.                                             |
| `DOMAIN`                                          | `const.py`  | `PLUGIN_ID` de `main.ts`, `RESET_DOMAIN` de `config-card.ts` | Le module ne peut pas importer de Python.                                                                                                       |
| `SERVICE_RESET`                                   | `const.py`  | `RESET_SERVICE` de `config-card.ts`                          | Idem.                                                                                                                                           |
| `THERMOSTAT_DOMAIN`                               | `const.py`  | aucune                                                       | Le module n'appelle pas le domaine du thermostat : il lit des entités déjà découvertes.                                                         |

En Python, aucun de ces identifiants n'est réécrit en littéral : `sensor.py`,
`websocket_api.py` et `__init__.py` importent `THERMOSTAT_DOMAIN`, `DOMAIN` et
les noms de commandes depuis `const.py`.

---

## 6. Ce que l'intégration ne fait pas

- Elle ne modifie pas `vtherm_dashboard`, ni son SDK, ni son protocole de
  sauvegarde.
- Les cartes ne participent pas au flux de brouillon du dashboard : elles
  déclarent `save_actions: "component"` et gèrent leur propre cycle.
- Aucune donnée de régulation n'est recalculée côté front : les cartes lisent
  les attributs déjà publiés par le capteur de diagnostic.
- Les commandes ne changent pas le schéma de configuration : elles exposent les
  options existantes, sans en ajouter.
