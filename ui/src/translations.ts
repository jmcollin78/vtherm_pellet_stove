/**
 * The catalogs of the plugin.
 *
 * Every visible text of the four contributions comes from here: the two widget
 * titles, the card titles and groups, the field labels, the scope controls, the
 * reset action and the error messages. English gives the keys and is complete;
 * French is complete too. The language follows the one selected in the
 * dashboard, and an unknown language falls back to English.
 */

import { defineTranslations } from "@vtherm/dashboard-sdk";
import type { CompleteCatalog } from "@vtherm/dashboard-sdk";

export const en = {
    // -- Contribution titles ------------------------------------------------
    "contribution.card.title": "Pellet Stove",
    "contribution.card.group": "Pellet regulation",
    "contribution.overview.title": "Pellet Stove",
    "contribution.diagnostics.title": "Pellet regulation diagnostics",

    // -- Overview widget ----------------------------------------------------
    "overview.title": "Pellet stoves",
    "overview.column.thermostat": "Thermostat",
    "overview.column.phase": "Phase",
    "overview.column.reason": "Last reason",
    "overview.column.next": "Next action allowed",
    "overview.empty": "No thermostat uses the pellet regulation.",
    "overview.none": "—",
    "common.yes": "Yes",
    "common.no": "No",

    // -- Diagnostics widget -------------------------------------------------
    "diagnostics.phase": "Phase",
    "diagnostics.heating": "Heating",
    "diagnostics.on_percent": "On percent",
    "diagnostics.level": "Current level",
    "diagnostics.elapsed": "Elapsed",
    "diagnostics.boost": "Boost",
    "diagnostics.next": "Next action allowed",
    "diagnostics.reason": "Last reason",
    "diagnostics.guardrails": "Guard-rails",
    "diagnostics.hysteresis": "Hysteresis ON / OFF",
    "diagnostics.min_on_off": "Minimum ON / OFF",
    "diagnostics.cooldown": "Cooldown",
    "diagnostics.safety": "Safety cutoff",
    "diagnostics.no_sensor":
        "This thermostat does not publish its pellet diagnostics yet.",

    // -- Phases -------------------------------------------------------------
    "phase.off": "Off",
    "phase.igniting": "Igniting",
    "phase.burning": "Burning",
    "phase.cooldown": "Cooldown",
    "phase.unknown": "Unknown",

    // -- Reasons of the regulation ------------------------------------------
    "reason.init": "Starting up",
    "reason.reset": "Reset",
    "reason.safety": "Safety cutoff",
    "reason.hvac_off": "Thermostat is off",
    "reason.hold_in_band": "Within the hysteresis band",
    "reason.below_on_threshold": "Below the start threshold",
    "reason.above_off_threshold": "Above the stop threshold",
    "reason.locked_on": "Minimum burn duration not reached",
    "reason.locked_off": "Minimum off duration not reached",
    "reason.physical_state_not_confirmed_off":
        "The stove did not confirm it is off",

    // -- Configuration card -------------------------------------------------
    "config.title": "Pellet regulation",
    "config.scope": "Scope of the values",
    "config.scope.global":
        "These values come from the global entry. Personalise the thermostat to change them.",
    "config.scope.dedicated":
        "These values come from an entry dedicated to this thermostat.",
    "config.scope.enable": "Personalise this thermostat",
    "config.scope.disable": "Use the global values",
    "config.scope.pending": "Switching scope…",
    "config.scope.open_global": "Open the global Pellet Stove settings",
    "config.scope.immediate":
        "The scope change takes effect immediately, without waiting for a save.",
    "config.readonly":
        "The fields are read-only while the values come from the global entry.",
    "config.save": "Save",
    "config.discard": "Discard",
    "config.saving": "Saving…",
    "config.dirty": "Unsaved changes.",
    "config.saved": "Values saved.",
    "config.reset": "Reset regulation",
    "config.reset.running": "Resetting…",
    "config.reset.success": "Regulation reset.",
    "config.no_entry":
        "No configuration entry exists yet. Create the global Pellet Stove entry first.",
    "config.advanced": "Advanced settings ({count})",

    // -- Groups of fields ---------------------------------------------------
    "group.hysteresis": "Hysteresis",
    "group.guardrails": "Pellet guard-rails",
    "group.power": "Power level control",
    "group.advanced": "Advanced settings",
    "group.more": "Other settings",

    // -- Field labels -------------------------------------------------------
    "field.hysteresis_on": "Heating start threshold",
    "field.hysteresis_off": "Heating stop threshold",
    "field.min_on_percent": "on_percent value when OFF",
    "field.max_on_percent": "on_percent value when ON",
    "field.min_on_duration_min": "Minimum burn duration",
    "field.min_off_duration_min": "Minimum off duration",
    "field.cooldown_duration_min": "Cooldown added to minimum off",
    "field.safety_room_temp": "Safety cut-off room temperature",
    "field.power_control_enabled": "Enable power level control",
    "field.power_control_attribute": "Power level attribute",
    "field.power_levels": "Power levels",
    "field.power_default_level_index": "Default power level index",
    "field.power_min_level_interval_min": "Minimum interval between power changes",
    "field.power_boost_enabled": "Enable boost after setpoint increase",
    "field.power_boost_duration_min": "Boost duration",

    // -- Field helpers ------------------------------------------------------
    "field.hysteresis_on.helper":
        "The stove starts when the room temperature falls this far below the target.",
    "field.hysteresis_off.helper":
        "The stove stops when the room temperature rises this far above the target.",
    "field.min_on_percent.helper":
        "The share of the cycle used while the regulation asks for OFF.",
    "field.max_on_percent.helper":
        "The share of the cycle used while the regulation asks for ON.",
    "field.min_on_duration_min.helper":
        "A stop is refused until the stove has burned this long. Include ignition time.",
    "field.min_off_duration_min.helper":
        "An ignition is refused until the stove has been off this long.",
    "field.cooldown_duration_min.helper":
        "Extra rest added to the minimum off duration to cover the shutdown.",
    "field.safety_room_temp.helper":
        "The stove is forced off above this room temperature.",
    "field.power_control_enabled.helper":
        "Pilot the power level of the stove through its fan mode or its preset.",
    "field.power_control_attribute.helper":
        "Which attribute of the underlying climate carries the power level.",
    "field.power_levels.helper":
        "The values accepted by the attribute, weakest first.",
    "field.power_default_level_index.helper":
        "The level used when the room temperature is unavailable.",
    "field.power_min_level_interval_min.helper":
        "Minimum minutes between power commands. Zero disables the delay; a setpoint change releases it.",
    "field.power_boost_enabled.helper":
        "Ask for the highest level for a while after the target rises.",
    "field.power_boost_duration_min.helper":
        "How long the boost lasts before returning to the usual level.",

    // -- Option labels ------------------------------------------------------
    "option.fan_mode": "Fan mode",
    "option.preset_mode": "Preset mode",

    // -- Diagram of the cycle ----------------------------------------------
    "diagram.title": "Hysteresis and minimum cycle durations",
    "diagram.target": "Target",
    "diagram.on_threshold": "Start threshold",
    "diagram.off_threshold": "Stop threshold",
    "diagram.axis_temperature": "Temperature relative to target",
    "diagram.axis_time": "Time (min)",
    "diagram.minimum_durations": "Minimum durations",
    "diagram.minimum_burn": "Minimum burn",
    "diagram.minimum_off": "Minimum off",
    "diagram.cooldown": "Cooldown",
    "diagram.note":
        "Schematic only: the thresholds act on measured temperature; this is not a temperature forecast.",
    "diagram.none":
        "The thresholds and minimum durations are not all available yet.",

    // -- Errors -------------------------------------------------------------
    "error.out_of_range": "This value is outside the allowed range.",
    "error.invalid_type": "This value is not of the expected kind.",
    "error.unknown_field": "This setting is not known by the integration.",
    "error.no_global_entry":
        "Create the global Pellet Stove entry before personalising a thermostat.",
    "error.no_config_entry":
        "No configuration entry owns the settings of this thermostat.",
    "error.unauthorized": "This action requires an administrator.",
    "error.reset_refused": "The reset was refused.",
    "error.reset_not_off":
        "The thermostat did not switch to OFF. Check whether it is locked.",
    "error.reset_not_ready":
        "The thermostat is not ready or has been unloaded. No reset was performed.",
    "error.reset_save_failed":
        "The regulation was reset but the new state could not be saved.",
    "error.invalid_reset_target":
        "The selected thermostat does not use the pellet regulation.",
    "error.reset_target_unavailable":
        "The selected thermostat is unavailable. No reset was performed.",
    "error.unknown": "The action was refused.",
} as const;

const fr = {
    "contribution.card.title": "Poêle à pellets",
    "contribution.card.group": "Régulation pellet",
    "contribution.overview.title": "Poêle à pellets",
    "contribution.diagnostics.title": "Diagnostic de la régulation pellet",

    "overview.title": "Poêles à pellets",
    "overview.column.thermostat": "Thermostat",
    "overview.column.phase": "Phase",
    "overview.column.reason": "Dernier motif",
    "overview.column.next": "Prochaine action autorisée",
    "overview.empty": "Aucun thermostat n'utilise la régulation pellet.",
    "overview.none": "—",
    "common.yes": "Oui",
    "common.no": "Non",

    "diagnostics.phase": "Phase",
    "diagnostics.heating": "En chauffe",
    "diagnostics.on_percent": "Part de marche",
    "diagnostics.level": "Niveau courant",
    "diagnostics.elapsed": "Durée écoulée",
    "diagnostics.boost": "Boost",
    "diagnostics.next": "Prochaine action autorisée",
    "diagnostics.reason": "Dernier motif",
    "diagnostics.guardrails": "Garde-fous",
    "diagnostics.hysteresis": "Hystérésis ON / OFF",
    "diagnostics.min_on_off": "Marche / arrêt minimum",
    "diagnostics.cooldown": "Refroidissement",
    "diagnostics.safety": "Coupure de sécurité",
    "diagnostics.no_sensor":
        "Ce thermostat ne publie pas encore son diagnostic pellet.",

    "phase.off": "Arrêt",
    "phase.igniting": "Allumage",
    "phase.burning": "Combustion",
    "phase.cooldown": "Refroidissement",
    "phase.unknown": "Inconnue",

    "reason.init": "Démarrage",
    "reason.reset": "Réinitialisation",
    "reason.safety": "Coupure de sécurité",
    "reason.hvac_off": "Thermostat à l'arrêt",
    "reason.hold_in_band": "Dans la bande d'hystérésis",
    "reason.below_on_threshold": "Sous le seuil de démarrage",
    "reason.above_off_threshold": "Au-dessus du seuil d'arrêt",
    "reason.locked_on": "Durée de combustion minimale non atteinte",
    "reason.locked_off": "Durée d'arrêt minimale non atteinte",
    "reason.physical_state_not_confirmed_off":
        "Le poêle n'a pas confirmé son extinction",

    "config.title": "Régulation pellet",
    "config.scope": "Portée des valeurs",
    "config.scope.global":
        "Ces valeurs viennent de l'entrée globale. Personnalisez le thermostat pour les modifier.",
    "config.scope.dedicated":
        "Ces valeurs viennent d'une entrée dédiée à ce thermostat.",
    "config.scope.enable": "Personnaliser ce thermostat",
    "config.scope.disable": "Utiliser les valeurs globales",
    "config.scope.pending": "Changement de portée…",
    "config.scope.open_global": "Ouvrir les réglages globaux Pellet Stove",
    "config.scope.immediate":
        "Le changement de portée prend effet immédiatement, sans attendre l'enregistrement.",
    "config.readonly":
        "Les champs sont en lecture seule tant que les valeurs viennent de l'entrée globale.",
    "config.save": "Enregistrer",
    "config.discard": "Annuler",
    "config.saving": "Enregistrement…",
    "config.dirty": "Modifications non enregistrées.",
    "config.saved": "Valeurs enregistrées.",
    "config.reset": "Réinitialiser la régulation",
    "config.reset.running": "Réinitialisation…",
    "config.reset.success": "Régulation réinitialisée.",
    "config.no_entry":
        "Aucune entrée de configuration n'existe encore. Créez d'abord l'entrée globale Pellet Stove.",
    "config.advanced": "Paramètres avancés ({count})",

    "group.hysteresis": "Hystérésis",
    "group.guardrails": "Garde-fous du poêle",
    "group.power": "Pilotage du niveau de puissance",
    "group.advanced": "Paramètres avancés",
    "group.more": "Autres réglages",

    "field.hysteresis_on": "Seuil de démarrage",
    "field.hysteresis_off": "Seuil d'arrêt",
    "field.min_on_percent": "Valeur d'on_percent à l'arrêt",
    "field.max_on_percent": "Valeur d'on_percent en marche",
    "field.min_on_duration_min": "Durée de combustion minimale",
    "field.min_off_duration_min": "Durée d'arrêt minimale",
    "field.cooldown_duration_min": "Refroidissement ajouté à l'arrêt minimal",
    "field.safety_room_temp": "Température de coupure de sécurité",
    "field.power_control_enabled": "Activer le pilotage du niveau",
    "field.power_control_attribute": "Attribut du niveau de puissance",
    "field.power_levels": "Niveaux de puissance",
    "field.power_default_level_index": "Index du niveau par défaut",
    "field.power_min_level_interval_min": "Délai minimal entre changements de puissance",
    "field.power_boost_enabled": "Activer le boost après hausse de consigne",
    "field.power_boost_duration_min": "Durée du boost",

    "field.hysteresis_on.helper":
        "Le poêle démarre quand la température descend de cette valeur sous la consigne.",
    "field.hysteresis_off.helper":
        "Le poêle s'arrête quand la température dépasse la consigne de cette valeur.",
    "field.min_on_percent.helper":
        "La part du cycle utilisée quand la régulation demande l'arrêt.",
    "field.max_on_percent.helper":
        "La part du cycle utilisée quand la régulation demande la marche.",
    "field.min_on_duration_min.helper":
        "Un arrêt est refusé tant que le poêle n'a pas brûlé aussi longtemps. Incluez l'allumage.",
    "field.min_off_duration_min.helper":
        "Un allumage est refusé tant que le poêle n'est pas resté arrêté aussi longtemps.",
    "field.cooldown_duration_min.helper":
        "Repos supplémentaire ajouté à la durée d'arrêt minimale pour couvrir l'extinction.",
    "field.safety_room_temp.helper":
        "Le poêle est forcé à l'arrêt au-dessus de cette température ambiante.",
    "field.power_control_enabled.helper":
        "Piloter le niveau de puissance du poêle via son mode de ventilation ou son préréglage.",
    "field.power_control_attribute.helper":
        "L'attribut du climate sous-jacent qui porte le niveau de puissance.",
    "field.power_levels.helper":
        "Les valeurs acceptées par l'attribut, de la plus faible à la plus forte.",
    "field.power_default_level_index.helper":
        "Le niveau utilisé lorsque la température ambiante est indisponible.",
    "field.power_min_level_interval_min.helper":
        "Délai minimal en minutes entre commandes de puissance. Zéro désactive le délai ; un changement de consigne le libère.",
    "field.power_boost_enabled.helper":
        "Demander le niveau le plus haut pendant un moment après une hausse de consigne.",
    "field.power_boost_duration_min.helper":
        "Combien de temps dure le boost avant le retour au niveau habituel.",

    "option.fan_mode": "Mode ventilateur",
    "option.preset_mode": "Mode préréglage",

    // -- Graphique du cycle -------------------------------------------------
    "diagram.title": "Hystérésis et durées minimales du cycle",
    "diagram.target": "Consigne",
    "diagram.on_threshold": "Seuil de démarrage",
    "diagram.off_threshold": "Seuil d'arrêt",
    "diagram.axis_temperature": "Température par rapport à la consigne",
    "diagram.axis_time": "Temps (min)",
    "diagram.minimum_durations": "Durées minimales",
    "diagram.minimum_burn": "Combustion minimale",
    "diagram.minimum_off": "Arrêt minimal",
    "diagram.cooldown": "Refroidissement",
    "diagram.note":
        "Schéma indicatif : les seuils s'appliquent à la température mesurée ; ce n'est pas une prévision thermique.",
    "diagram.none":
        "Les seuils et les durées minimales ne sont pas tous disponibles.",

    "error.out_of_range": "Cette valeur est hors de la plage autorisée.",
    "error.invalid_type": "Cette valeur n'est pas du type attendu.",
    "error.unknown_field": "Ce réglage n'est pas connu de l'intégration.",
    "error.no_global_entry":
        "Créez d'abord l'entrée globale Pellet Stove avant de personnaliser un thermostat.",
    "error.no_config_entry":
        "Aucune entrée de configuration ne porte les réglages de ce thermostat.",
    "error.unauthorized": "Cette action demande un administrateur.",
    "error.reset_refused": "La réinitialisation a été refusée.",
    "error.reset_not_off":
        "Le thermostat n'est pas passé sur OFF. Vérifiez s'il est verrouillé.",
    "error.reset_not_ready":
        "Le thermostat n'est pas prêt ou a été déchargé. Aucune réinitialisation effectuée.",
    "error.reset_save_failed":
        "La régulation a été réinitialisée mais le nouvel état n'a pas pu être enregistré.",
    "error.invalid_reset_target":
        "Le thermostat sélectionné n'utilise pas la régulation pellet.",
    "error.reset_target_unavailable":
        "Le thermostat sélectionné est indisponible. Aucune réinitialisation effectuée.",
    "error.unknown": "L'action a été refusée.",
} satisfies CompleteCatalog<typeof en>;

export const translations = defineTranslations(en, { fr });

/** The translation function of the plugin, bound to the current language. */
export const t = translations.t;

/** The keys of the catalog, as a type, for the labels looked up by a variable. */
export type MessageKey = keyof typeof en;

/** Whether a key is one of the catalog's keys. */
export function isMessageKey(key: string): key is MessageKey {
    return key in en;
}

/**
 * Translate a key that the integration chose, or return the fallback key's text.
 *
 * @param key - The key to translate.
 * @param fallback - The key to use when `key` is unknown.
 */
export function translateOr(key: string, fallback: MessageKey): string {
    return isMessageKey(key) ? t(key) : t(fallback);
}

/**
 * Translate a key, or return `undefined` when the catalog does not hold it.
 *
 * The regulation names its reasons with stable codes. A code added by a newer
 * integration than this bundle is not in the catalog, and the caller then shows
 * the code itself rather than hiding the information.
 *
 * @param key - The key to look up.
 */
export function tryTranslate(key: string): string | undefined {
    return isMessageKey(key) ? t(key) : undefined;
}
