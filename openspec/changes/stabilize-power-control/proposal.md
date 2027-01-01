# Proposal

## Why

Le ticket [#22](https://github.com/jmcollin78/vtherm_pellet_stove/issues/22)
rapporte des oscillations de puissance a chaque mesure et un niveau moyen
inapproprie lorsque la chauffe est maintenue au-dessus de la consigne. La
pente instantanee de VTherm est sensible a la resolution du capteur et ne
permet pas, dans ce cas, de stabiliser la selection.

## What Changes

- Limiter les changements ordinaires de niveau par un delai configurable,
  egal a 10 minutes par defaut et desactivable ; un changement effectif de
  consigne remet ce delai a zero.
- Calculer une pente propre au pilotage sur une fenetre recente, plutot que
  reutiliser la pente de detection de fenetre de VTherm.
- Lorsque la temperature depasse la consigne de plus de 0,3 °C et que la
  decision est ON, demander le niveau minimal, y compris pendant le boost.
- Conserver les priorites d'arret et les protections ON/OFF independantes du
  delai de changement de niveau. Les niveaux demandes, commandes et reellement
  observes ne sont pas assimiles.
- Exposer le nouveau reglage dans les formulaires et les cartes du dashboard,
  sans modifier les identifiants existants.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `power-control` : stabilisation, pente, priorite du niveau minimal et
  transmission differee.
- `pellet-configuration` : delai configurable, valeurs par defaut et
  compatibilite des entrees existantes.
- `pellet-dashboard` : exposition et validation du delai dans les cartes.
- `runtime-state` : conservation du repere de commande au redemarrage.

## Impact

Le changement touche le controleur, le handler, la configuration, les
traductions, les API de configuration, le dashboard et leurs tests. Il met a
jour les guides FR/EN et les specifications correspondantes. Il ne modifie ni
la source du capteur VTherm, ni le choix ON/OFF, ni les garanties materielles.
Les donnees du ticket ne sont pas jointes au depot : leur rejeu depend de leur
obtention ; les chiffres rapportes restent une observation et non une garantie.
La compatibilite Fahrenheit et la normalisation des temperatures relevent de
la PR [#20](https://github.com/jmcollin78/vtherm_pellet_stove/pull/20), hors
du perimetre de ce change. Leur integration avec la stabilisation sera verifiee
apres la fusion de cette PR.
