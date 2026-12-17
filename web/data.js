// LOGIFLASH 2026 : Opération Sauvetage Lean (Édition Rush de Noël)

window.LOGIFLASH_DATA = {
  kpiBase: {
    leadTime: 72,       // 72h -> 14h
    errorRate: 18.0,    // 18,0% -> 0,5%
    teamHealth: 32,     // 32% -> 94%
    mudaLevels: [
      { label: "Critique", tone: "danger" },
      { label: "Élevé", tone: "danger" },
      { label: "Modéré", tone: "warning" },
      { label: "Faible", tone: "info" },
      { label: "Maîtrisé", tone: "success" }
    ]
  },

  categories: {
    terrain:  { label: "Terrain",  color: "#10b981", bg: "rgba(16, 185, 129, 0.14)", printHex: "#059669" },
    flux:     { label: "Flux",     color: "#3b82f6", bg: "rgba(59, 130, 246, 0.14)", printHex: "#2563eb" },
    qualite:  { label: "Qualité",  color: "#f97316", bg: "rgba(249, 115, 22, 0.14)", printHex: "#ea580c" },
    pilotage: { label: "Pilotage", color: "#06b6d4", bg: "rgba(6, 182, 212, 0.14)",  printHex: "#0891b2" },
    analyse:  { label: "Analyse",  color: "#a855f7", bg: "rgba(168, 85, 247, 0.14)", printHex: "#7c3aed" },
    humain:   { label: "Humain",   color: "#c084fc", bg: "rgba(192, 132, 252, 0.14)", printHex: "#7c3aed" }
  },

  cards: [
    {
      id: 1,
      code: "01",
      title: "Les 5S",
      categoryKey: "terrain",
      categoryBadge: "TERRAIN",
      crisisId: 1,
      definition: "Organiser le poste en 5 étapes : Trier, Ranger, Nettoyer, Standardiser, Discipliner.",
      memo: "« Tom Range Nos Super Disques »",
      warehouseEffect: "Dégage immédiatement les allées, fixe un emplacement visuel pour chaque transpalette et scanner, et divise par 3 le temps de recherche.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="10" y="10" width="19" height="19" rx="4"/>
        <rect x="35" y="10" width="19" height="19" rx="4"/>
        <rect x="10" y="35" width="19" height="19" rx="4"/>
        <rect x="35" y="35" width="19" height="19" rx="4"/>
        <path d="M16 19.5l2.5 2.5 5-5"/>
        <path d="M41 19.5l2.5 2.5 5-5"/>
        <path d="M16 44.5l2.5 2.5 5-5"/>
        <circle cx="44.5" cy="44.5" r="4"/>
      </svg>`
    },
    {
      id: 2,
      code: "02",
      title: "Standard Work",
      categoryKey: "terrain",
      categoryBadge: "TERRAIN",
      crisisId: 1,
      definition: "La meilleure pratique connue, documentée et partagée par tous pour réduire la variabilité et garantir la qualité.",
      memo: "« La référence commune qui évolue avec le Kaizen »",
      warehouseEffect: "Aligne tous les opérateurs sur une même méthode de préparation et de rangement : fini les improvisations en plein rush.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="14" y="10" width="36" height="46" rx="5"/>
        <path d="M24 10V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2"/>
        <path d="M22 24l3 3 6-6"/>
        <line x1="35" y1="24" x2="43" y2="24"/>
        <path d="M22 36l3 3 6-6"/>
        <line x1="35" y1="36" x2="43" y2="36"/>
        <line x1="22" y1="47" x2="43" y2="47"/>
      </svg>`
    },
    {
      id: 3,
      code: "03",
      title: "Kanban & Limite WIP",
      categoryKey: "flux",
      categoryBadge: "FLUX",
      crisisId: 2,
      definition: "Pilotage visuel en flux tiré plafonnant les encours (Work In Progress) pour supprimer le surstock et accélérer les délais.",
      memo: "« On ne démarre que quand l'aval tire »",
      warehouseEffect: "Plafonne le nombre de palettes devant le quai et fluidifie la circulation des chariots en ne préparant que ce que l'expédition peut absorber.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="8" y="12" width="48" height="40" rx="5"/>
        <line x1="24" y1="12" x2="24" y2="52"/>
        <line x1="40" y1="12" x2="40" y2="52"/>
        <rect x="12" y="18" width="8" height="7" rx="1.5"/>
        <rect x="12" y="29" width="8" height="7" rx="1.5"/>
        <rect x="28" y="18" width="8" height="7" rx="1.5"/>
        <rect x="28" y="29" width="8" height="7" rx="1.5"/>
        <rect x="44" y="18" width="8" height="7" rx="1.5"/>
        <path d="M44 37l4 4 4-4"/>
      </svg>`
    },
    {
      id: 4,
      code: "04",
      title: "VSM (Value Stream Mapping)",
      categoryKey: "flux",
      categoryBadge: "FLUX",
      crisisId: 2,
      definition: "Cartographie chiffrée du flux réel de bout en bout (physique + info) pour repérer les goulots et séparer VA / NVA.",
      memo: "« Le VSM, c'est le réel chiffré »",
      warehouseEffect: "Met en évidence le quai d'expédition comme goulot n°1, mesure les temps d'attente des chariots et guide l'ouverture synchronisée du flux.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="8" y="20" width="13" height="14" rx="2.5"/>
        <rect x="26" y="20" width="13" height="14" rx="2.5"/>
        <rect x="44" y="20" width="13" height="14" rx="2.5"/>
        <path d="M21 27h5M39 27h5"/>
        <path d="M10 46h9v-5h11v5h11v-5h13"/>
        <path d="M14 14l18-5 18 5" stroke-dasharray="3 3"/>
      </svg>`
    },
    {
      id: 5,
      code: "05",
      title: "Poka-Yoke",
      categoryKey: "qualite",
      categoryBadge: "QUALITÉ",
      crisisId: 3,
      definition: "Dispositif anti-erreur simple et peu coûteux empêchant ou détectant une faute humaine avant qu'elle ne crée un défaut.",
      memo: "« Prise à sens unique »",
      warehouseEffect: "Impose un gabarit de pose et un contrôle scan colis/étiquette obligatoire : impossible d'expédier une mauvaise étiquette.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M32 8l20 8v14c0 13-8.5 22-20 26-11.5-4-20-13-20-26V16l20-8z"/>
        <path d="M23 32l6 6 13-13"/>
      </svg>`
    },
    {
      id: 6,
      code: "06",
      title: "Andon & Jidoka",
      categoryKey: "qualite",
      categoryBadge: "QUALITÉ",
      crisisId: 3,
      definition: "Alerte visuelle/sonore immédiate (Andon) + arrêt automatique dès qu'une anomalie survient (Jidoka) pour traiter à la source.",
      memo: "« Sirène + Bouton stop auto »",
      warehouseEffect: "Stoppe le tapis dès le premier colis écrasé ou mal étiqueté et appelle le renfort sur place : la benne de retours se vide durablement.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 44V31a12 12 0 0 1 24 0v13"/>
        <rect x="15" y="44" width="34" height="8" rx="3"/>
        <line x1="32" y1="8" x2="32" y2="14"/>
        <line x1="12" y1="22" x2="17" y2="25"/>
        <line x1="52" y1="22" x2="47" y2="25"/>
        <line x1="17" y1="12" x2="21" y2="16"/>
        <line x1="47" y1="12" x2="43" y2="16"/>
        <circle cx="32" cy="31" r="4"/>
      </svg>`
    },
    {
      id: 7,
      code: "07",
      title: "Heijunka (Lissage)",
      categoryKey: "pilotage",
      categoryBadge: "PILOTAGE",
      crisisId: 4,
      definition: "Niveler la charge de travail dans le temps pour éliminer les à-coups (Mura) et prévenir la surcharge (Muri).",
      memo: "« 20 par jour plutôt que 100 le lundi et 0 le mardi »",
      warehouseEffect: "Supprime les avalanches de cadeaux le matin et l'ennui l'après-midi : les équipes travaillent à un rythme régulier et soutenable.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M8 24c4-12 8 12 12 0s8 12 12 0" opacity="0.45" stroke-dasharray="3 3"/>
        <path d="M36 24h20"/>
        <path d="M51 19l5 5-5 5"/>
        <rect x="10" y="38" width="9" height="14" rx="2"/>
        <rect x="23" y="38" width="9" height="14" rx="2"/>
        <rect x="36" y="38" width="9" height="14" rx="2"/>
        <rect x="49" y="38" width="9" height="14" rx="2"/>
      </svg>`
    },
    {
      id: 8,
      code: "08",
      title: "Kaizen & PDCA",
      categoryKey: "pilotage",
      categoryBadge: "PILOTAGE",
      crisisId: 4,
      definition: "Amélioration continue par petits pas quotidiens (Plan-Do-Check-Act) portée par les idées du terrain.",
      memo: "« Prévoir, Démarrer petit, Contrôler, Ajuster »",
      warehouseEffect: "Permet d'ajuster chaque semaine le cadencement et la polyvalence des postes avec les équipes pour maintenir l'équilibre de charge.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M50 28A18 18 0 0 0 18 20"/>
        <path d="M18 12v8h8"/>
        <path d="M14 36a18 18 0 0 0 32 8"/>
        <path d="M46 52v-8h-8"/>
        <circle cx="32" cy="32" r="5"/>
      </svg>`
    },
    {
      id: 9,
      code: "09",
      title: "5 Pourquoi & Ishikawa (A3)",
      categoryKey: "analyse",
      categoryBadge: "ANALYSE",
      crisisId: 5,
      definition: "Remonter des symptômes à la cause racine (5 Pourquoi / 5M) et structurer le plan d'action sur une seule page A3.",
      memo: "« L'enfant de 4 ans + les 5M »",
      warehouseEffect: "Remplace le rafistolage au ruban adhésif par un vrai diagnostic de la panne moteur et un plan A3 qui supprime la récidive.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="10" y1="32" x2="50" y2="32"/>
        <polygon points="54,32 45,26 45,38" fill="currentColor" opacity="0.25"/>
        <polygon points="54,32 45,26 45,38"/>
        <line x1="18" y1="16" x2="26" y2="32"/>
        <line x1="32" y1="16" x2="40" y2="32"/>
        <line x1="18" y1="48" x2="26" y2="32"/>
        <line x1="32" y1="48" x2="40" y2="32"/>
        <circle cx="14" cy="16" r="2.5"/>
        <circle cx="28" cy="16" r="2.5"/>
        <circle cx="14" cy="48" r="2.5"/>
        <circle cx="28" cy="48" r="2.5"/>
      </svg>`
    },
    {
      id: 10,
      code: "10",
      title: "Gemba Walk",
      categoryKey: "humain",
      categoryBadge: "HUMAIN",
      crisisId: 5,
      definition: "Visite régulière du terrain (\"le vrai lieu\") par les managers en posture de coach/apprenant pour observer et soutenir les équipes.",
      memo: "« Va voir sur place avant de juger »",
      warehouseEffect: "Fait descendre les managers de leur mezzanine vitrée pour constater la panne, écouter le technicien et débloquer les moyens.",
      icon: `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 32s8-14 22-14 22 14 22 14-8 14-22 14S10 32 10 32z"/>
        <circle cx="32" cy="32" r="6"/>
        <path d="M32 52v4M22 50l-2 4M42 50l2 4"/>
      </svg>`
    }
  ],

  crises: [
    {
      id: 1,
      shortTitle: "Chaos du Stockage",
      title: "Crise 1 — Le Chaos du Stockage",
      subtitle: "Zone Rayonnages • Rush de Noël",
      severity: "Alerte Rouge • Allées saturées",
      image: "assets/crise_1_chaos.png?v=3",
      pitch: "À J-5 de Noël, les allées débordent de cartons éventrés et de cadeaux en vrac. Les préparateurs perdent un temps fou à chercher leurs scanners et slaloment entre des transpalettes abandonnés.",
      wastes: [
        "Muda : Mouvements inutiles (recherches d'outils et détours)",
        "Muda : Transports superflus & Stocks encombrants",
        "Sécurité : Voies de circulation obstruées"
      ],
      solutionCardIds: [1, 2],
      impactSummary: "Les 5S dégagent les allées en donnant une place visible à chaque outil et transpalette, tandis que le Standard Work aligne toute l'équipe sur une méthode claire pour tenir la cadence des fêtes.",
      kpiDelta: { leadTime: -12, errorRate: -3.0, teamHealth: +15 },
      hotspots: [
        { id: "c1-h1", x: 36, y: 63, label: "Allée bloquée", detail: "Cartons ouverts et scotch bloquent le passage." },
        { id: "c1-h2", x: 42, y: 74, label: "Matériel au sol", detail: "Transpalettes et scanners abandonnés partout au sol." },
        { id: "c1-h3", x: 52, y: 56, label: "Équipe perdue", detail: "Les opérateurs cherchent où ranger les colis." }
      ]
    },
    {
      id: 2,
      shortTitle: "Bouchon d'Expédition",
      title: "Crise 2 — Le Bouchon d'Expédition",
      subtitle: "Quai d'Expédition • Rush de Noël",
      severity: "Alerte Rouge • Goulot bloquant",
      image: "assets/crise_2_goulot.png?v=3",
      pitch: "Les palettes de cadeaux s'empilent en flux poussé devant un unique quai ouvert. Un mur de surstock bloque la sortie et quatre chariots élévateurs patientent, coincés pare-chocs contre pare-chocs.",
      wastes: [
        "Muda : Surproduction & Surstockage devant le quai",
        "Muda : Attente (4 caristes et engins immobilisés)",
        "Goulot d'étranglement non piloté à l'expédition"
      ],
      solutionCardIds: [3, 4],
      impactSummary: "La VSM chiffre les attentes pour localiser le goulot au quai. Le Kanban avec limite WIP bascule l'entrepôt en flux tiré : on prépare une nouvelle palette uniquement quand une place se libère à la sortie.",
      kpiDelta: { leadTime: -26, errorRate: -1.0, teamHealth: +13 },
      hotspots: [
        { id: "c2-h1", x: 70, y: 55, label: "Mur de palettes", detail: "Des dizaines de palettes bloquent le quai." },
        { id: "c2-h2", x: 47, y: 72, label: "Chariots à l'arrêt", detail: "Quatre chariots attendent coincés pare-chocs contre pare-chocs." },
        { id: "c2-h3", x: 78, y: 41, label: "Unique quai ouvert", detail: "Un seul quai ouvert absorbe tout le flux." }
      ]
    },
    {
      id: 3,
      shortTitle: "Pluie d'Erreurs",
      title: "Crise 3 — La Pluie d'Erreurs",
      subtitle: "Ligne de Convoyage • Rush de Noël",
      severity: "Alerte Rouge • Pic de retours",
      image: "assets/crise_3_defauts.png?v=3",
      pitch: "Sous la pression des départs de Noël, les étiquettes sont collées de travers sur les mauvais cadeaux. Le tapis ne s'arrête jamais et remplit une benne rouge de colis cabossés bons pour le retour client.",
      wastes: [
        "Muda : Défauts, colis abîmés et retours clients",
        "Muda : Sur-traitement (reprises en bout de ligne)",
        "Anomalies propagées sans arrêt à la source"
      ],
      solutionCardIds: [5, 6],
      impactSummary: "Le Poka-Yoke sécurise l'étiquetage par un scan obligatoire qui empêche la faute. Andon & Jidoka stoppent le tapis dès le premier colis abîmé pour corriger le défaut avant qu'il n'atteigne la benne.",
      kpiDelta: { leadTime: -8, errorRate: -12.0, teamHealth: +12 },
      hotspots: [
        { id: "c3-h1", x: 56, y: 57, label: "Étiquetage à la hâte", detail: "Une étiquette est collée de travers sans contrôle." },
        { id: "c3-h2", x: 45, y: 64, label: "Tapis non stoppé", detail: "Les colis cabossés avancent sans arrêt du tapis." },
        { id: "c3-h3", x: 51, y: 77, label: "Benne qui déborde", detail: "Les cadeaux abîmés s'empilent dans la benne rouge." }
      ]
    },
    {
      id: 4,
      shortTitle: "L'Effet Yo-Yo",
      title: "Crise 4 — L'Effet Yo-Yo (Mura & Muri)",
      subtitle: "Pilotage Charge • Rush de Noël",
      severity: "Alerte Rouge • Surcharge & Vide",
      image: "assets/crise_4_montagnes_russes.png?v=3",
      pitch: "Le lundi, c'est l'avalanche de cadeaux : l'équipe en sueur est ensevelie sous les commandes. Le mardi, l'entrepôt est vide et deux opérateurs attendent sans rien faire sur une palette.",
      wastes: [
        "Mura : Irrégularité brutale de la charge (pics et creux)",
        "Muri : Surcharge critique et épuisement de l'équipe",
        "Muda : Attente passive durant les périodes creuses"
      ],
      solutionCardIds: [7, 8],
      impactSummary: "L'Heijunka lisse les commandes jour par jour pour supprimer les pics violents comme les temps morts. Le Kaizen & PDCA ajustent ensuite le rythme chaque semaine avec les idées du terrain.",
      kpiDelta: { leadTime: -12, errorRate: -1.5, teamHealth: +22 },
      hotspots: [
        { id: "c4-h1", x: 38, y: 56, label: "Surcharge extrême", detail: "À gauche, l'équipe croule sous les commandes." },
        { id: "c4-h2", x: 50, y: 42, label: "Écart brutal", detail: "On passe du rush total au vide complet." },
        { id: "c4-h3", x: 66, y: 66, label: "Temps mort subi", detail: "À droite, deux opérateurs attendent sans travail." }
      ]
    }
  ],

  initialTeams: [
    { id: 1, name: "Groupe 1", score: 0, color: "#10b981" },
    { id: 2, name: "Groupe 2", score: 0, color: "#3b82f6" },
    { id: 3, name: "Groupe 3", score: 0, color: "#f97316" },
    { id: 4, name: "Groupe 4", score: 0, color: "#06b6d4" },
    { id: 5, name: "Groupe 5", score: 0, color: "#a855f7" }
  ]
};
