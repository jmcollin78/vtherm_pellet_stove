# `vtherm_pellet_stove` — module du dashboard VTherm

Ce paquet contient les sources du module JavaScript que l'intégration déclare au
dashboard Versatile Thermostat. Il fournit quatre contributions : la synthèse des
poêles, le diagnostic d'un thermostat, et la carte de configuration partagée par
le menu d'un thermostat et le menu général.

L'artefact publié — `custom_components/vtherm_pellet_stove/www/vtherm-pellet-stove.js` —
est **committé**. Aucune CI du dépôt n'installe Node : le HACS installe le
contenu du composant tel quel, et la release archive le répertoire entier. Un
bundle absent ou périmé se publie donc sans être détecté.

## Construire

Node 20.19 ou plus récent est requis.

```bash
npm install
npm run typecheck    # tsc --noEmit
npm run test         # vitest run, happy-dom, test/**/*.test.ts
npm run build        # écrit ../custom_components/vtherm_pellet_stove/www/
```

`npm run build` vide `www/` (`emptyOutDir: true`) puis écrit un unique module ES
`vtherm-pellet-stove.js`. **Après chaque build, committer le fichier produit**
avec les sources qui l'ont engendré, dans le même commit : un bundle sans sa
source, ou une source sans son bundle, fait diverger le code publié du code
relu.

Après une installation ou une mise à jour, un rechargement forcé du navigateur
(`Ctrl+Shift+R`) est nécessaire, car le module est importé par une URL versionnée
(`?v=<version du manifeste>`).

## Règle du SDK embarqué

La page du dashboard ne publie **aucune import map**. Un spécificateur nu
`@vtherm/dashboard-sdk` ne peut donc pas être résolu par le navigateur et le
module échouerait à s'importer. Le SDK est donc **inclus dans le bundle**, jamais
déclaré externe.

Le SDK est sans état côté page : il lit le registre que le dashboard dépose sur
`globalThis.VThermUiPluginRegistry` au moment de l'enregistrement. Plusieurs
bundle contenant chacun une copie du SDK restent donc compatibles.

Conséquence : une montée de version du SDK exige un rebuild. C'est acceptable
puisque l'artefact est committé.

## Vérifier le bundle committé

Avant chaque livraison, comparer le fichier committé à une compilation locale :

```bash
git stash list                                    # rien à perdre
npm run build
git diff --exit-code ../custom_components/vtherm_pellet_stove/www
```

Un `git diff` vide prouve que le bundle publié correspond aux sources. Un diff
non vide signale un oubli de rebuild.

Le bundle ne doit contenir **aucun import nu non résolu**. Après un build :

```bash
grep -nE '^import .* from "[^./]' \
  ../custom_components/vtherm_pellet_stove/www/vtherm-pellet-stove.js
```

La commande ne doit rien afficher. Un import restant désigne une dépendance
externalisée par erreur.

## Organisation

| Fichier                     | Rôle                                                                                                           |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `src/main.ts`               | Point d'entrée : définit les éléments, attend les composants Home Assistant, déclare les quatre contributions. |
| `src/base.ts`               | Classe de base LitElement : propriété `hass`, suivi de la langue.                                              |
| `src/entities.ts`           | Découverte pure des thermostats en régulation pellet et lecture de leurs attributs.                            |
| `src/keys.ts`               | Ordre et regroupement des champs, clés de traduction, noms d'attributs.                                        |
| `src/format.ts`             | Affichage sans invention de valeur : un manque est un tiret, jamais zéro.                                      |
| `src/config-api.ts`         | Appel des trois commandes WebSocket et types de leurs réponses.                                                |
| `src/fields.ts`             | Traduction du vocabulaire de champs de l'intégration vers les sélecteurs du SDK.                               |
| `src/config-card.ts`        | Carte de configuration : lecture, brouillon local, enregistrement, portée, réinitialisation.                   |
| `src/overview-widget.ts`    | Synthèse des poêles.                                                                                           |
| `src/diagnostics-widget.ts` | Diagnostic d'un thermostat, en lecture seule.                                                                  |
| `src/translations.ts`       | Catalogues anglais (base) et français (complet).                                                               |

## Tests

Les tests couvrent les parties sans rendu (découverte, formatage, regroupement,
traduction du vocabulaire) et le cycle de la carte sur un faux `hass`. Ils
utilisent les utilitaires de test officiels du SDK — `createFakeHass`,
`createFakeHost`, `defineHaControlMocks`, `assertCompleteTranslations` — pour
appliquer les mêmes règles que le dashboard réel.

Ils ne remplacent pas la vérification fonctionnelle dans un dashboard réel
(tâche 9), qui reste la seule preuve que les quatre cartes s'affichent et
s'enregistrent comme attendu.
