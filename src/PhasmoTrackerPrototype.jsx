import React, { useMemo, useState } from "react";

/**
 * PHASMO TRACKER — V3 (FR)
 * - Entités, preuves, UI et observations 100% en FR.
 * - Règles “sûres” => exclusion (grisage + badge).
 * - Règles “fortes mais non absolues” => mise en avant (surbrillance).
 * - Partage d’état par URL, recherche, filtres tri-état d’indices.
 *
 * NOTE sources (principales, résumées) :
 *  - Oni ne fait pas d’airball (ghost mist) : phasmo assistant + notes patch. (voir réponse associée pour citations)
 *  - Djinn ne peut pas éteindre le disjoncteur ; l’extinction par surcharge ≠ action du Djinn.
 *  - Cauchemar (Mare) n’allume jamais une lumière.
 *  - Goryo DOTS visibles seulement à la caméra (signal fort).
 *  - Hantu plus rapide dans le froid. Raiju accélère près d’électronique.
 *  - Fantôme disparaît à la photo (event/DOTS/chasse).
 *  - Spectre n’interagit plus du tout avec le sel (depuis 0.8/0.9) → “ne marche jamais dans le sel”.
 */

// =========================
// Données — Preuves (FR)
// =========================
const PREUVES = [
  "EMF niveau 5",
  "Spirit Box",
  "Ultraviolet",
  "Températures glaciales",
  "Orbe fantomatique",
  "Écriture fantomatique",
  "Projecteur D.O.T.S",
];

// =========================
// Données — Entités (FR)
// (preuves provisoires cohérentes)
// =========================
const ENTITES = [
  { nom: "Esprit", preuves: ["EMF niveau 5", "Spirit Box", "Écriture fantomatique"] },
  { nom: "Spectre", preuves: ["EMF niveau 5", "Spirit Box", "Projecteur D.O.T.S"] }, // Wraith
  { nom: "Fantôme", preuves: ["Spirit Box", "Ultraviolet", "Projecteur D.O.T.S"] }, // Phantom
  { nom: "Poltergeist", preuves: ["Spirit Box", "Ultraviolet", "Écriture fantomatique"] },
  { nom: "Banshee", preuves: ["Ultraviolet", "Orbe fantomatique", "Projecteur D.O.T.S"] },
  { nom: "Djinn", preuves: ["EMF niveau 5", "Ultraviolet", "Températures glaciales"] },
  { nom: "Cauchemar", preuves: ["Spirit Box", "Orbe fantomatique", "Écriture fantomatique"] }, // Mare
  { nom: "Revenant", preuves: ["Températures glaciales", "Orbe fantomatique", "Écriture fantomatique"] },
  { nom: "Ombre", preuves: ["EMF niveau 5", "Températures glaciales", "Écriture fantomatique"] }, // Shade
  { nom: "Démon", preuves: ["Ultraviolet", "Températures glaciales", "Écriture fantomatique"] },
  { nom: "Yurei", preuves: ["Températures glaciales", "Orbe fantomatique", "Projecteur D.O.T.S"] },
  { nom: "Oni", preuves: ["EMF niveau 5", "Températures glaciales", "Projecteur D.O.T.S"] },
  { nom: "Yokai", preuves: ["Spirit Box", "Orbe fantomatique", "Projecteur D.O.T.S"] },
  { nom: "Hantu", preuves: ["Ultraviolet", "Températures glaciales", "Orbe fantomatique"] },
  { nom: "Goryo", preuves: ["EMF niveau 5", "Ultraviolet", "Projecteur D.O.T.S"] },
  { nom: "Myling", preuves: ["EMF niveau 5", "Ultraviolet", "Écriture fantomatique"] },
  { nom: "Onryo", preuves: ["Spirit Box", "Températures glaciales", "Orbe fantomatique"] },
  { nom: "Les Jumeaux", preuves: ["EMF niveau 5", "Spirit Box", "Températures glaciales"] },
  { nom: "Raiju", preuves: ["EMF niveau 5", "Orbe fantomatique", "Projecteur D.O.T.S"] },
  { nom: "Obake", preuves: ["EMF niveau 5", "Ultraviolet", "Orbe fantomatique"] },
  { nom: "Le Mimic", preuves: ["Spirit Box", "Ultraviolet", "Températures glaciales"], note: "Affiche souvent un faux 4e indice : Orbe fantomatique." },
  { nom: "Moroï", preuves: ["Spirit Box", "Températures glaciales", "Écriture fantomatique"] },
  { nom: "Deogen", preuves: ["Spirit Box", "Écriture fantomatique", "Projecteur D.O.T.S"] },
  { nom: "Thayé", preuves: ["Orbe fantomatique", "Écriture fantomatique", "Projecteur D.O.T.S"] },
];

// =========================
// Observations — Définition
// Chaque entrée = bouton cliquable.
// type: "exclut" (exclusion dure) | "suggere" (indice fort)
// rules: { exclude: [], suggest: [] }
// =========================
const OBSERVATIONS = [
  // Lumières / électricité
  { id: "light_on", label: "A allumé une lumière (interrupteur)", type: "exclut", rules: { exclude: ["Cauchemar"] } },
  { id: "light_off", label: "A éteint une lumière (interrupteur)", type: "suggere", rules: { suggest: ["Cauchemar"] } },
  { id: "candle_on", label: "A allumé une bougie", type: "suggere", rules: { suggest: [] } },
  { id: "candle_off", label: "A éteint une bougie", type: "suggere", rules: { suggest: ["Onryo"] } }, // Onryo aime les flammes
  { id: "bulb_break", label: "A fait griller une ampoule", type: "suggere", rules: { suggest: ["Cauchemar"] } },
  { id: "breaker_off", label: "A éteint le disjoncteur", type: "exclut", rules: { exclude: ["Djinn"] } },
  { id: "breaker_on", label: "A rallumé le disjoncteur", type: "suggere", rules: { suggest: [] } },
  { id: "avoids_light", label: "Évite les zones éclairées", type: "suggere", rules: { suggest: ["Cauchemar"] } },
  { id: "active_in_dark", label: "Plus actif dans le noir", type: "suggere", rules: { suggest: ["Cauchemar", "Yokai"] } },

  // Objets / interactions physiques
  { id: "threw_object", label: "A lancé un objet", type: "suggere", rules: { suggest: ["Poltergeist"] } },
  { id: "multi_throw", label: "A lancé plusieurs objets simultanément", type: "suggere", rules: { suggest: ["Poltergeist"] } },
  { id: "moved_object_silent", label: "A déplacé un objet sans bruit", type: "suggere", rules: { suggest: [] } },
  { id: "door_touch", label: "A ouvert/fermé une porte", type: "suggere", rules: { suggest: [] } },
  { id: "locked_door", label: "A fermé une porte à clé (hors chasse)", type: "suggere", rules: { suggest: [] } },
  { id: "closet_touch", label: "A ouvert/fermé une armoire/placard", type: "suggere", rules: { suggest: [] } },
  { id: "electronics_interact", label: "A interagi avec des appareils (radio/PC/télé)", type: "suggere", rules: { suggest: ["Raiju"] } },
  { id: "dropped_decor", label: "A fait tomber des objets du décor", type: "suggere", rules: { suggest: [] } },
  { id: "polter_burst", label: "Poltergeist burst (explosion d’objets)", type: "suggere", rules: { suggest: ["Poltergeist"] } },
  { id: "far_interactions", label: "Interagit à distance (hors pièce d’origine)", type: "suggere", rules: { suggest: ["Les Jumeaux", "Fantôme"] } },

  // Bruits / voix / son
  { id: "airball", label: "Souffle (airball) / boule de brume", type: "exclut", rules: { exclude: ["Oni"] } },
  { id: "spiritbox_yes", label: "A répondu à la Spirit Box", type: "suggere", rules: { suggest: ["Yokai", "Moroï", "Deogen", "Onryo", "Esprit", "Poltergeist", "Fantôme", "Les Jumeaux", "Oni"] } },
  { id: "spiritbox_solo", label: "Répond uniquement si joueur seul", type: "suggere", rules: { suggest: ["Yokai"] } },
  { id: "spiritbox_group", label: "Répond uniquement si plusieurs joueurs", type: "suggere", rules: { suggest: [] } },
  { id: "spiritbox_none", label: "Aucun son Spirit Box (conditions OK)", type: "suggere", rules: { suggest: [] } },
  { id: "mic_disrupt", label: "Perturbe radios/micros", type: "suggere", rules: { suggest: ["Raiju", "Myling"] } },
  { id: "hunt_no_steps", label: "Pas de bruit de pas pendant chasse (très faible)", type: "suggere", rules: { suggest: ["Myling"] } },
  { id: "steps_light", label: "Bruits de pas très faibles en chasse", type: "suggere", rules: { suggest: ["Myling"] } },
  { id: "steps_heavy", label: "Bruits de pas lourds en chasse", type: "suggere", rules: { suggest: ["Oni", "Revenant"] } },
  { id: "whispers", label: "Chuchote / gémit hors chasse", type: "suggere", rules: { suggest: [] } },
  { id: "manif_noisy", label: "Fait du bruit en se manifestant (portes/objets)", type: "suggere", rules: { suggest: ["Oni", "Poltergeist"] } },
  { id: "silent_before_hunt", label: "Silence total avant chasse (style Ombre)", type: "suggere", rules: { suggest: ["Ombre"] } },

  // Température / environnement
  { id: "freezing_breath", label: "Souffle visible (glacial)", type: "suggere", rules: { suggest: ["Hantu", "Moroï", "Revenant", "Démon", "Oni", "Ombre", "Yurei", "Djinn", "Les Jumeaux", "Le Mimic"] } },
  { id: "temp_drop_sudden", label: "Baisse brutale de température", type: "suggere", rules: { suggest: [] } },
  { id: "temp_fluct_fast", label: "Fluctuations rapides de température", type: "suggere", rules: { suggest: [] } },
  { id: "no_breath_cold", label: "Pas de souffle malgré froid", type: "suggere", rules: { suggest: [] } },
  { id: "cold_spot", label: "Zone froide localisée", type: "suggere", rules: { suggest: ["Hantu"] } },
  { id: "more_active_cold", label: "Activité accrue dans les zones froides", type: "suggere", rules: { suggest: ["Hantu"] } },
  { id: "faster_in_cold", label: "Devient plus rapide dans le froid", type: "suggere", rules: { suggest: ["Hantu"] } },
  { id: "less_active_heat", label: "Moins actif dans les zones chaudes", type: "suggere", rules: { suggest: ["Hantu"] } },

  // Apparitions / manifestations
  { id: "full_apparition", label: "Apparition complète (hors chasse)", type: "suggere", rules: { suggest: ["Oni"] } },
  { id: "partial_apparition", label: "Apparition partielle (ombre/silhouette)", type: "suggere", rules: { suggest: ["Ombre"] } },
  { id: "changes_appearance", label: "Change d’apparence d’une apparition à l’autre", type: "suggere", rules: { suggest: ["Le Mimic"] } },
  { id: "near_players", label: "Apparaît souvent près des joueurs", type: "suggere", rules: { suggest: ["Oni", "Banshee"] } },
  { id: "only_if_looked", label: "Apparaît uniquement quand on le regarde", type: "suggere", rules: { suggest: [] } },
  { id: "alone_room", label: "Apparaît quand on est seul", type: "suggere", rules: { suggest: ["Yokai"] } },
  { id: "group_room", label: "Apparaît en groupe / plusieurs joueurs", type: "suggere", rules: { suggest: ["Oni"] } },
  { id: "dots_visible", label: "Visible dans les DOTS", type: "suggere", rules: { suggest: ["Goryo","Yurei","Deogen","Thayé","Oni","Spectre","Fantôme","Banshee","Raiju","Yokai"] } },
  { id: "dots_camera_only", label: "DOTS uniquement à la caméra", type: "suggere", rules: { suggest: ["Goryo"] } },
  { id: "visible_only_far", label: "Visible uniquement à distance (style Goryo)", type: "suggere", rules: { suggest: ["Goryo"] } },
  { id: "no_traces", label: "Ne laisse aucune trace après manifestation", type: "suggere", rules: { suggest: ["Fantôme"] } },
  { id: "photo_disappear_fast", label: "Disparaît rapidement après photo", type: "suggere", rules: { suggest: ["Fantôme"] } },
  { id: "photo_disappear_slow", label: "Disparaît lentement après photo", type: "suggere", rules: { suggest: [] } },
  { id: "apparition_sanity_drop", label: "Fait baisser la Sanity lors d’apparition", type: "suggere", rules: { suggest: ["Fantôme","Oni"] } },

  // Comportement / psychologie
  { id: "hunts_early", label: "Attaque plus tôt que 80 % de Sanity", type: "suggere", rules: { suggest: ["Démon","Banshee","Onryo","Cauchemar","Raiju"] } },
  { id: "hunts_high_sanity", label: "Attaque même >85 % Sanity", type: "suggere", rules: { suggest: ["Démon"] } },
  { id: "very_active_no_hunt", label: "Très actif sans déclencher de chasse", type: "suggere", rules: { suggest: ["Oni","Poltergeist","Thayé"] } },
  { id: "low_activity", label: "Peu d’activité", type: "suggere", rules: { suggest: ["Ombre"] } },
  { id: "no_multi_players", label: "N’interagit pas si plusieurs joueurs présents", type: "suggere", rules: { suggest: ["Ombre"] } },
  { id: "targets_player", label: "Cible un joueur spécifique (Banshee-like)", type: "suggere", rules: { suggest: ["Banshee"] } },
  { id: "roams_often", label: "Change souvent de pièce", type: "suggere", rules: { suggest: ["Thayé","Le Mimic"] } },
  { id: "never_leaves_room", label: "Ne quitte jamais sa pièce d’origine", type: "suggere", rules: { suggest: ["Goryo"] } },
  { id: "follows_player", label: "Suit un joueur en particulier", type: "suggere", rules: { suggest: ["Banshee","Fantôme","Spectre"] } },
  { id: "sanity_affects_distance", label: "Affecte la Sanity même à distance", type: "suggere", rules: { suggest: ["Yurei","Fantôme"] } },
  { id: "faster_sanity_dark", label: "Affecte la Sanity plus vite dans le noir", type: "suggere", rules: { suggest: ["Cauchemar","Yokai"] } },
  { id: "restore_sanity", label: "Restaure la Sanity (rare / Mimic)", type: "suggere", rules: { suggest: ["Le Mimic"] } },
  { id: "provoked_voice", label: "Réagit aux provocations vocales", type: "suggere", rules: { suggest: ["Yokai","Oni"] } },
  { id: "incense_react", label: "Réagit aux bougies/encens (fuite/arrêt chasse)", type: "suggere", rules: { suggest: ["Onryo","Esprit"] } },
  { id: "ignore_crucifix", label: "Ignore le crucifix", type: "suggere", rules: { suggest: ["Banshee","Démon"] } },
  { id: "repelled_crucifix", label: "Recul devant crucifix", type: "suggere", rules: { suggest: ["Banshee","Démon"] } },
  { id: "faster_line_of_sight", label: "Plus rapide en ligne de vue (Revenant-like)", type: "suggere", rules: { suggest: ["Revenant","Djinn"] } },
  { id: "slower_no_los", label: "Plus lent hors vision directe", type: "suggere", rules: { suggest: ["Revenant"] } },
  { id: "stops_if_looked", label: "S’arrête si on le regarde (Oni-like)", type: "suggere", rules: { suggest: ["Oni"] } },

  // Équipement / techno
  { id: "motion_trips", label: "Déclenche souvent capteur de mouvement", type: "suggere", rules: { suggest: [] } },
  { id: "sound_trips", label: "Déclenche souvent capteur sonore", type: "suggere", rules: { suggest: ["Myling"] } },
  { id: "emf_far", label: "Fait réagir l’EMF à distance", type: "suggere", rules: { suggest: ["Fantôme"] } },
  { id: "electronics_disrupt", label: "Perturbe les appareils (radio/caméra)", type: "suggere", rules: { suggest: ["Raiju"] } },
  { id: "flashlight_glitch", label: "Perturbe les lampes portées", type: "suggere", rules: { suggest: ["Raiju"] } },
  { id: "pre_hunt_emf_spike", label: "Pic EMF juste avant chasse", type: "suggere", rules: { suggest: [] } },
  { id: "near_electronics_speed", label: "Accélère près des électroniques allumés", type: "suggere", rules: { suggest: ["Raiju"] } },
  { id: "disable_gear", label: "Désactive du matériel (capteurs/caméras)", type: "suggere", rules: { suggest: ["Raiju","Obake"] } },
  { id: "turns_on_devices", label: "Allume volontairement TV/radio", type: "suggere", rules: { suggest: ["Raiju","Yokai"] } },

  // Chasse / combat / vitesse
  { id: "straight_fast", label: "Court plus vite en ligne droite", type: "suggere", rules: { suggest: ["Revenant","Raiju","Hantu","Les Jumeaux"] } },
  { id: "slows_if_no_view", label: "Ralentit s’il ne voit personne", type: "suggere", rules: { suggest: ["Revenant"] } },
  { id: "speeds_if_spotted", label: "Accélère s’il repère un joueur", type: "suggere", rules: { suggest: ["Djinn","Revenant","Raiju"] } },
  { id: "super_fast_near_elec", label: "Très rapide près du matériel actif", type: "suggere", rules: { suggest: ["Raiju"] } },
  { id: "teleports_to_players", label: "Se téléporte sur les joueurs", type: "suggere", rules: { suggest: ["Le Mimic","Fantôme","Spectre"] } },
  { id: "no_steps_hunt", label: "Ne fait pas/peu de pas en chasse", type: "suggere", rules: { suggest: ["Myling"] } },
  { id: "switch_target", label: "Change de cible pendant la chasse", type: "suggere", rules: { suggest: ["Banshee","Le Mimic"] } },
  { id: "hunts_dark_often", label: "Chasse plus souvent dans le noir", type: "suggere", rules: { suggest: ["Cauchemar"] } },
  { id: "stops_with_incense", label: "S’arrête si encens utilisé", type: "suggere", rules: { suggest: ["Esprit","Moroï","Onryo"] } },
  { id: "ignores_incense", label: "Continue malgré encens", type: "suggere", rules: { suggest: ["Démon"] } },
  { id: "ignores_cruci", label: "Ignoré par crucifix", type: "suggere", rules: { suggest: ["Banshee","Démon"] } },
  { id: "blocked_by_cruci", label: "Empêché par crucifix", type: "suggere", rules: { suggest: [] } },
  { id: "instant_after_event", label: "Attaque juste après un event", type: "suggere", rules: { suggest: ["Démon","Raiju"] } },
  { id: "camera_interference_hunt", label: "Réduit visibilité caméra en chasse", type: "suggere", rules: { suggest: ["Raiju"] } },
  { id: "through_walls", label: "Se manifeste à travers murs/objets", type: "suggere", rules: { suggest: ["Spectre","Fantôme"] } },

  // Malédictions / objets spéciaux
  { id: "cursed_mirror", label: "Réagit au miroir maudit", type: "suggere", rules: { suggest: [] } },
  { id: "ouija", label: "Réagit à la planche Ouija", type: "suggere", rules: { suggest: [] } },
  { id: "summoning_circle", label: "Réagit au cercle d’invocation", type: "suggere", rules: { suggest: [] } },
  { id: "voodoo_doll", label: "Réagit à la poupée vaudou", type: "suggere", rules: { suggest: [] } },
  { id: "tarot", label: "Réagit aux cartes de tarot", type: "suggere", rules: { suggest: [] } },
  { id: "demon_altar", label: "Réagit à l’autel / croix démoniaque", type: "suggere", rules: { suggest: ["Démon"] } },
  { id: "unique_manifest_after_curse", label: "Manif. unique après malédiction", type: "suggere", rules: { suggest: [] } },
  { id: "moves_after_curse", label: "Se déplace après malédiction", type: "suggere", rules: { suggest: ["Le Mimic","Thayé"] } },

  // Autres / rares
  { id: "footprints_no_uv", label: "A laissé des empreintes de pas sans UV", type: "suggere", rules: { suggest: [] } },
  { id: "never_footprints", label: "Ne laisse jamais d’empreintes de pas (sel inclus)", type: "suggere", rules: { suggest: ["Spectre"] } },
  { id: "weird_uv", label: "Empreintes UV inhabituelles (6 doigts, disparition rapide)", type: "suggere", rules: { suggest: ["Obake"] } },
  { id: "weather_influence", label: "Influence la météo extérieure", type: "suggere", rules: { suggest: [] } },
  { id: "multi_vs_solo_diff", label: "Comportement différent multi vs solo", type: "suggere", rules: { suggest: ["Ombre","Banshee","Oni","Yokai"] } },
  { id: "multi_cam", label: "Apparaît sur plusieurs caméras à la fois", type: "suggere", rules: { suggest: [] } },
  { id: "outside_building", label: "Apparaît en dehors du bâtiment", type: "suggere", rules: { suggest: [] } },
  { id: "roam_after_apparition", label: "Change de pièce après apparition sans autre signe", type: "suggere", rules: { suggest: ["Le Mimic","Thayé"] } },
];

// =========================
// Utilitaires
// =========================
function cycle(state) {
  if (state === "any") return "yes";
  if (state === "yes") return "no";
  return "any";
}

function classePreuve(state) {
  if (state === "yes") return "bg-emerald-600 text-white ring-2 ring-emerald-300";
  if (state === "no") return "bg-rose-600 text-white ring-2 ring-rose-300 line-through";
  return "bg-slate-800 text-slate-200 hover:bg-slate-700";
}

function serializePreuves(map) {
  const obj = {};
  for (const k of PREUVES) obj[k] = map[k];
  return encodeURIComponent(JSON.stringify(obj));
}

function deserializePreuves(s) {
  if (!s) return null;
  try {
    const obj = JSON.parse(decodeURIComponent(s));
    const map = {};
    for (const k of PREUVES) map[k] = obj[k] ?? "any";
    return map;
  } catch {
    return null;
  }
}

// =========================
// Composant principal
// =========================
export default function PhasmoTracker_v3() {
  const initial = useMemo(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("s");
    return (
      deserializePreuves(fromUrl) ||
      Object.fromEntries(PREUVES.map((e) => [e, "any"]))
    );
  }, []);

  const [preuves, setPreuves] = useState(initial);
  const [recherche, setRecherche] = useState("");
  const [obs, setObs] = useState(Object.fromEntries(OBSERVATIONS.map(o => [o.id, false])));

  const ouiCount = Object.values(preuves).filter((s) => s === "yes").length;
  const nonCount = Object.values(preuves).filter((s) => s === "no").length;

  function togglePreuve(p) {
    setPreuves((prev) => ({ ...prev, [p]: cycle(prev[p]) }));
  }

  function toggleObs(id) {
    setObs((o) => ({ ...o, [id]: !o[id] }));
  }

  function reset() {
    setPreuves(Object.fromEntries(PREUVES.map((e) => [e, "any"])));
    setRecherche("");
    setObs(Object.fromEntries(OBSERVATIONS.map(o => [o.id, false])));
    const url = new URL(window.location.href);
    url.searchParams.delete("s");
    window.history.replaceState({}, "", url.toString());
  }

  function share() {
    const url = new URL(window.location.href);
    url.searchParams.set("s", serializePreuves(preuves));
    navigator.clipboard?.writeText(url.toString());
    alert("Lien copié dans le presse-papiers !");
  }

  // Calcule les entités “exclues” par observations dures
  function exclueParObs(nomEntite) {
    for (const o of OBSERVATIONS) {
      if (!obs[o.id]) continue;
      if (o.type === "exclut" && o.rules?.exclude?.includes(nomEntite)) {
        return true;
      }
    }
    return false;
  }

  // Score de suggestion (mise en avant) par observations non absolues
  function scoreSuggestion(nomEntite) {
    let s = 0;
    for (const o of OBSERVATIONS) {
      if (!obs[o.id]) continue;
      if (o.type === "suggere" && o.rules?.suggest?.includes(nomEntite)) s += 1;
    }
    return s;
  }

  // Filtrage par preuves tri-état + texte
  const liste = useMemo(() => {
    return ENTITES.filter((g) => {
      for (const e of PREUVES) {
        if (preuves[e] === "yes" && !g.preuves.includes(e)) return false;
      }
      for (const e of PREUVES) {
        if (preuves[e] === "no" && g.preuves.includes(e)) return false;
      }
      const q = recherche.trim().toLowerCase();
      if (q && !g.nom.toLowerCase().includes(q) && !(g.note || "").toLowerCase().includes(q)) return false;
      return true;
    }).map((g) => ({
      ...g,
      _excluded: exclueParObs(g.nom),
      _suggestScore: scoreSuggestion(g.nom),
    })).sort((a,b) => {
      // Les exclus restent visibles mais en bas
      if (a._excluded !== b._excluded) return a._excluded ? 1 : -1;
      // Les plus “suggérés” en haut
      if (a._suggestScore !== b._suggestScore) return b._suggestScore - a._suggestScore;
      return a.nom.localeCompare(b.nom, "fr");
    });
  }, [preuves, recherche, obs]);

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-end gap-3 md:gap-6 mb-6">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Phasmo Tracker — V3 (FR)</h1>
            <p className="text-sm text-slate-400 mt-1">Indices (FR) + Observations cliquables : exclusions sûres & suggestions</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={reset} className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700">Réinitialiser</button>
            <button onClick={share} className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500">Partager l’état</button>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Colonne gauche : Indices + Observations */}
          <div className="md:col-span-1 space-y-4">
            {/* Indices */}
            <div className="bg-slate-900/60 rounded-2xl p-4 shadow-lg ring-1 ring-white/5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold">Preuves</h2>
                <span className="text-xs text-slate-400">clic = oui → non → neutre</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PREUVES.map((p) => (
                  <button
                    key={p}
                    onClick={() => togglePreuve(p)}
                    className={`text-left px-3 py-2 rounded-xl border border-white/10 transition ${classePreuve(preuves[p])}`}
                  >
                    <div className="text-sm font-medium">{p}</div>
                    <div className="text-[11px] opacity-75">
                      {preuves[p] === "yes" ? "Recherchée" : preuves[p] === "no" ? "Exclue" : "Indifférent"}
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-4 text-xs text-slate-400 flex flex-wrap gap-3">
                <div><span className="font-semibold text-slate-200">Oui:</span> {ouiCount}</div>
                <div><span className="font-semibold text-slate-200">Non:</span> {nonCount}</div>
                <div><span className="font-semibold text-slate-200">Restants:</span> {liste.length} / {ENTITES.length}</div>
              </div>
            </div>

            {/* Observations */}
            <div className="bg-slate-900/60 rounded-2xl p-4 shadow-lg ring-1 ring-white/5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold">Observations</h2>
                <span className="text-xs text-slate-400">clic = activer/désactiver</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {OBSERVATIONS.map((b) => {
                  const active = !!obs[b.id];
                  return (
                    <button
                      key={b.id}
                      onClick={() => toggleObs(b.id)}
                      className={`text-left px-3 py-2 rounded-xl border border-white/10 transition ${
                        active
                          ? (b.type === "exclut" ? "bg-rose-600 text-white ring-2 ring-rose-300" : "bg-indigo-600 text-white ring-2 ring-indigo-300")
                          : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                      }`}
                    >
                      <div className="text-sm font-medium">{b.label}</div>
                      <div className="text-[11px] opacity-75">
                        {b.type === "exclut" ? "Exclusion sûre" : "Indice fort"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Colonne droite : Entités */}
          <div className="md:col-span-2">
            <div className="bg-slate-900/60 rounded-2xl p-4 shadow-lg ring-1 ring-white/5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                <h2 className="text-lg font-semibold flex-1">Entités possibles</h2>
                <input
                  value={recherche}
                  onChange={(e) => setRecherche(e.target.value)}
                  placeholder="Filtrer par nom / note"
                  className="w-full sm:w-72 px-3 py-2 rounded-xl bg-slate-800 border border-white/10 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {liste.length === 0 ? (
                <div className="p-6 text-center text-slate-400">Aucun résultat avec ces critères.</div>
              ) : (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {liste.map((g) => (
                    <li
                      key={g.nom}
                      className={`rounded-xl border border-white/10 bg-slate-800/60 p-3 ${
                        g._excluded ? "opacity-45 grayscale" : ""
                      }`}
                      title={g._excluded ? "Exclu par observation sûre" : ""}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-semibold text-slate-100 flex items-center gap-2">
                            {g.nom}
                            {g._excluded && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-600 text-white">Exclu</span>
                            )}
                            {!g._excluded && g._suggestScore > 0 && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                                +{g._suggestScore} indice(s)
                              </span>
                            )}
                          </div>
                          {g.note && <div className="text-xs text-slate-400 mt-1">{g.note}</div>}
                        </div>
                        <div className="text-xs text-slate-300 opacity-80">{g.preuves.length} preuves</div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {g.preuves.map((p) => (
                          <span key={p} className="text-[11px] px-2 py-1 rounded-full bg-slate-700 border border-white/10">
                            {p}
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 text-[11px] text-slate-400">
              Astuce : « Partager l’état » copie une URL avec tes réglages (pratique pour envoyer à des amis).
            </div>
          </div>
        </section>

        <footer className="mt-8 text-xs text-slate-500 text-center">
          V3 FR — exclusions sûres (Oni/Djinn/Cauchemar) + suggestions (Goryo/Hantu/Raiju/Fantôme/Spectre…).
        </footer>
      </div>
    </div>
  );
}
