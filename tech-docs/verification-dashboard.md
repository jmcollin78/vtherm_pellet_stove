# Recette fonctionnelle — cartes du dashboard

> Public : validateur du change `add-vtherm-dashboard-card`.
> Langue : français.
> Portée : la section 9 de `openspec/changes/add-vtherm-dashboard-card/tasks.md`.
> Chaque case cochée correspond à un scénario observé, pas à une intention.

---

## 0. Prérequis de l'instance

| Élément                   | Attendu                                              | Vérifié |
| ------------------------- | ---------------------------------------------------- | ------- |
| `vtherm_dashboard`        | installé et chargé (HACS)                            | ☐       |
| `vtherm_pellet_stove`     | ≥ 2.0.0, rechargé après mise à jour                  | ☐       |
| Entrée **globale** pellet | créée (réglages par défaut)                          | ☐       |
| Thermostat A              | Versatile Thermostat avec la fonction pellet activée | ☐       |
| Thermostat B              | Versatile Thermostat **sans** la fonction pellet     | ☐       |
| Administrateur            | session ouverte avec un compte administrateur        | ☐       |

Contrôles préalables, à faire une fois :

1. **Le module est servi.** `curl -sI http://<ha>:8123/vtherm_pellet_stove_static/vtherm-pellet-stove.js?v=2.0.0`
   → `200` et un `Content-Type` JavaScript. Un `404` signifie que le dashboard
   n'est pas chargé : le plugin ne sert volontairement rien dans ce cas.
2. **Le capteur est sur le bon appareil.** Paramètres → Appareils → appareil du
   thermostat A. Le capteur de diagnostic doit y figurer, avec un nom du type
   « Pellet Stove — <nom du thermostat> ».
3. **La clef de traduction est intacte.** Paramètres → Entités → le capteur
   `sensor.*_debug` : son attribut `translation_key` doit valoir `pellet_debug`.

---

## 9.1 Les quatre contributions et le capteur retrouvé

Ouvrir la console du navigateur (F12) avant de naviguer : les erreurs de module
y apparaissent, une carte absente ne laisse sinon aucune trace.

| #   | Où                                                     | Attendu                                                                                 | Observé |
| --- | ------------------------------------------------------ | --------------------------------------------------------------------------------------- | ------- |
| 1   | Page Tableau de bord (vue d'ensemble)                  | Carte de synthèse sur deux colonnes, une ligne par poêle : nom, phase, motif, échéance  | ☐       |
| 2   | Vue d'ensemble du thermostat A                         | Carte de diagnostic : phase, chauffe, part de marche, niveau, durées, boost, garde-fous | ☐       |
| 3   | Menu du thermostat A → Configuration                   | Carte de réglages **modifiable**, avec bascule de portée et action de réinitialisation  | ☐       |
| 4   | Menu général → Configuration                           | Carte de réglages de l'entrée globale, **sans** réinitialisation ni bascule de portée   | ☐       |
| 5   | Vue d'ensemble du thermostat B                         | **Aucune** carte pellet                                                                 | ☐       |
| 6   | Console du navigateur                                  | Aucune erreur, aucun message « custom element not defined »                             | ☐       |
| 7   | Console : `customElements.get("vtherm-pellet-config")` | Renvoie une classe, pas `undefined`                                                     | ☐       |

**Preuve du chemin SDK.** Dans la console du navigateur, sur la page du dashboard :

```js
window.VThermUiPluginRegistry.dashboardVersion   // la version du dashboard, ex. "0.2.0"
customElements.get("vtherm-pellet-config")       // défini ⇒ le module du plugin a bien été chargé
customElements.get("vtherm-pellet-overview")
customElements.get("vtherm-pellet-diagnostics")
```

Le registre ne contient pas la liste des plugins : il n'expose que la version
du dashboard et la méthode `register`. Sa **présence** prouve que la page est
bien celle du dashboard ; la **définition des éléments** prouve que le module du
plugin a été importé et exécuté. Une exception `DashboardNotFoundError` dans la
console signifie au contraire que le module a été chargé hors du dashboard.

**Point de vigilance.** Une carte qui s'affiche mais reste vide indique que le
SDK n'a pas trouvé le capteur : vérifier le point 3 des préalables avant de
conclure à un défaut de la carte.

---

## 9.2 Parcours complet d'édition

Sur la carte du thermostat A, **après** l'avoir personnalisé (voir 9.3) pour
qu'elle soit modifiable.

| #   | Action                                                        | Attendu                                                           | Observé |
| --- | ------------------------------------------------------------- | ----------------------------------------------------------------- | ------- |
| 1   | Modifier `hysteresis_on` de 0,5 à 0,8                         | La valeur affichée change, **rien** n'est écrit encore            | ☐       |
| 2   | Modifier aussi `min_off_duration_min` à 12                    | Les deux modifications coexistent                                 | ☐       |
| 3   | Activer « Annuler »                                           | Les valeurs reviennent à celles utilisées, aucune écriture        | ☐       |
| 4   | Modifier puis enregistrer                                     | Message de succès, valeurs relues depuis l'intégration            | ☐       |
| 5   | Recharger la page                                             | Les valeurs enregistrées sont toujours là                         | ☐       |
| 6   | Saisir `hysteresis_on = 9` (borne haute : 5) puis enregistrer | Refus **au voisinage du champ**, aucune autre valeur écrite       | ☐       |
| 7   | Même essai avec `min_on_percent = 1.5` (borne : 1)            | Refus localisé, la valeur enregistrée reste l'ancienne            | ☐       |
| 8   | Vérifier sous la carte                                        | **Aucune** barre d'actions du dashboard : la carte gère la sienne | ☐       |

**Vérification croisée.** Après l'étape 4, dans l'onglet WebSocket :
`{"id":1,"type":"vtherm_pellet_stove/config/get","thermostat":"<uid du thermostat A>"}`
→ `values` doit refléter l'écriture, et `saved: true` accompagne la réponse de
`config/save`.

**Bornes de référence** (dérivées de `const.CONFIG_FIELDS`) :

| Champ                                         | Min | Max |
| --------------------------------------------- | --- | --- |
| `hysteresis_on`, `hysteresis_off`             | 0   | 5   |
| `min_on_percent`, `max_on_percent`            | 0   | 1   |
| `min_on_duration_min`, `min_off_duration_min` | 0   | 240 |
| `cooldown_duration_min`                       | 0   | 60  |
| `safety_room_temp`                            | 15  | 40  |
| `power_default_level_index`                   | 0   | 10  |
| `power_boost_duration_min`                    | 0   | 120 |

---

## 9.3 Bascule de portée, dans les deux sens

État de départ : le thermostat A suit l'entrée **globale**.

| #   | Action                                         | Attendu                                                                                 | Observé |
| --- | ---------------------------------------------- | --------------------------------------------------------------------------------------- | ------- |
| 1   | Lire la carte du thermostat A                  | Mention « valeurs de l'entrée globale », champs **non modifiables**                     | ☐       |
| 2   | Noter les valeurs effectives (capture d'écran) | —                                                                                       | ☐       |
| 3   | Activer « Personnaliser ce thermostat »        | Une entrée dédiée apparaît dans Paramètres → Intégrations ; la carte devient modifiable | ☐       |
| 4   | Comparer avec la capture de l'étape 2          | **Valeurs identiques** : la bascule n'a rien changé                                     | ☐       |
| 5   | Attendre un cycle de régulation                | La phase et la part de marche évoluent normalement                                      | ☐       |
| 6   | Activer « Revenir à l'entrée globale »         | L'entrée dédiée disparaît ; la carte réaffiche les valeurs globales                     | ☐       |
| 7   | Modifier une valeur globale                    | La carte du thermostat A reflète la nouvelle valeur                                     | ☐       |
| 8   | Vérifier la carte globale                      | Aucune bascule de portée n'y est proposée                                               | ☐       |

**Point de vigilance.** La bascule est immédiate : elle ne dépend **pas** du
bouton d'enregistrement. Si l'entrée dédiée n'est créée qu'après un
enregistrement, c'est un défaut.

**Cas d'erreur utile.** Tenter la personnalisation après avoir supprimé l'entrée
globale → refus avec le code `no_global_entry`, et la carte affiche le motif.

---

## 9.4 Réinitialisation

| #   | Action                                                      | Attendu                                                                                     | Observé |
| --- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------- |
| 1   | Poêle **à l'arrêt**, activer « Réinitialiser »              | Message de succès ; l'historique de régulation repart de zéro                               | ☐       |
| 2   | Consulter le capteur de diagnostic                          | Phase et durées écoulées remises à leur état initial                                        | ☐       |
| 3   | Poêle **en chauffe** (`burning`), activer « Réinitialiser » | La régulation passe le poêle à l'arrêt puis réinitialise, ou refuse avec un motif explicite | ☐       |
| 4   | Provoquer un refus (poêle non arrêtable)                    | Le **motif** s'affiche dans la carte, l'état reste inchangé                                 | ☐       |
| 5   | Regarder la carte de l'entrée globale                       | Aucune action de réinitialisation                                                           | ☐       |

Motifs attendus, traduits depuis `strings.json` : `reset_not_ready`,
`reset_not_off`, `reset_save_failed`, `invalid_reset_target`,
`reset_target_unavailable`. Un message brut du type `Unknown error` signale une
clé de traduction manquante.

**Contrôle croisé.** Développeur → Services → `vtherm_pellet_stove.reset` avec
l'`entity_id` du climate du thermostat A : même comportement que le bouton de la
carte, même motif de refus.

---

## 9.5 Absence du dashboard

Cette vérification se fait **sans** désinstaller le plugin.

| #   | Action                                                               | Attendu                                                                          | Observé |
| --- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------- |
| 1   | Désinstaller (ou désactiver) `vtherm_dashboard`, redémarrer          | Aucun avertissement ni erreur concernant `vtherm_pellet_stove` dans les journaux | ☐       |
| 2   | Ouvrir `/vtherm_pellet_stove_static/vtherm-pellet-stove.js`          | `404` attendu : rien n'est servi                                                 | ☐       |
| 3   | Consulter le thermostat A dans Home Assistant                        | La régulation pellet **fonctionne** normalement                                  | ☐       |
| 4   | Vérifier le capteur de diagnostic                                    | Toujours présent et mis à jour                                                   | ☐       |
| 5   | Appeler le service `vtherm_pellet_stove.reset`                       | Fonctionne comme avant                                                           | ☐       |
| 6   | Réinstaller `vtherm_dashboard` et **recharger** l'intégration pellet | Les quatre cartes réapparaissent                                                 | ☐       |

**Point de vigilance.** L'étape 6 exige un **rechargement** de
`vtherm_pellet_stove` : la déclaration du module n'est faite qu'au chargement de
l'intégration. Un dashboard installé après coup n'apparaît pas sans ce
rechargement — c'est le comportement documenté, pas un défaut.

---

## Rapport de recette

| Tâche                        | Résultat           | Commentaire |
| ---------------------------- | ------------------ | ----------- |
| 9.1 Contributions et capteur | ☐ conforme ☐ écart |             |
| 9.2 Parcours d'édition       | ☐ conforme ☐ écart |             |
| 9.3 Bascule de portée        | ☐ conforme ☐ écart |             |
| 9.4 Réinitialisation         | ☐ conforme ☐ écart |             |
| 9.5 Absence du dashboard     | ☐ conforme ☐ écart |             |

Un écart se décrit par : la tâche, l'étape, l'attendu, l'observé, et la trace
(extrait de journal, réponse WebSocket, capture). Une fois les cinq lignes
conformes, cocher 9.1 à 9.5 dans `tasks.md` et archiver le change.
