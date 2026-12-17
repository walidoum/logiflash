// Généré par scripts/make-player-data.mjs (ne pas modifier à la main).
window.LOGIFLASH_PLAYER_DATA = {
 "categories": {
  "terrain": {
   "label": "Terrain",
   "color": "#10b981",
   "bg": "rgba(16, 185, 129, 0.14)"
  },
  "flux": {
   "label": "Flux",
   "color": "#3b82f6",
   "bg": "rgba(59, 130, 246, 0.14)"
  },
  "qualite": {
   "label": "Qualité",
   "color": "#f97316",
   "bg": "rgba(249, 115, 22, 0.14)"
  },
  "pilotage": {
   "label": "Pilotage",
   "color": "#06b6d4",
   "bg": "rgba(6, 182, 212, 0.14)"
  },
  "analyse": {
   "label": "Analyse",
   "color": "#a855f7",
   "bg": "rgba(168, 85, 247, 0.14)"
  },
  "humain": {
   "label": "Humain",
   "color": "#c084fc",
   "bg": "rgba(192, 132, 252, 0.14)"
  }
 },
 "cards": [
  {
   "id": 1,
   "code": "01",
   "title": "Les 5S",
   "categoryKey": "terrain",
   "categoryBadge": "TERRAIN",
   "memo": "« Tom Range Nos Super Disques »",
   "definition": "Organiser le poste en 5 étapes : Trier, Ranger, Nettoyer, Standardiser, Discipliner.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <rect x=\"10\" y=\"10\" width=\"19\" height=\"19\" rx=\"4\"/>\n        <rect x=\"35\" y=\"10\" width=\"19\" height=\"19\" rx=\"4\"/>\n        <rect x=\"10\" y=\"35\" width=\"19\" height=\"19\" rx=\"4\"/>\n        <rect x=\"35\" y=\"35\" width=\"19\" height=\"19\" rx=\"4\"/>\n        <path d=\"M16 19.5l2.5 2.5 5-5\"/>\n        <path d=\"M41 19.5l2.5 2.5 5-5\"/>\n        <path d=\"M16 44.5l2.5 2.5 5-5\"/>\n        <circle cx=\"44.5\" cy=\"44.5\" r=\"4\"/>\n      </svg>"
  },
  {
   "id": 2,
   "code": "02",
   "title": "Standard Work",
   "categoryKey": "terrain",
   "categoryBadge": "TERRAIN",
   "memo": "« La référence commune qui évolue avec le Kaizen »",
   "definition": "La meilleure pratique connue, documentée et partagée par tous pour réduire la variabilité et garantir la qualité.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <rect x=\"14\" y=\"10\" width=\"36\" height=\"46\" rx=\"5\"/>\n        <path d=\"M24 10V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v2\"/>\n        <path d=\"M22 24l3 3 6-6\"/>\n        <line x1=\"35\" y1=\"24\" x2=\"43\" y2=\"24\"/>\n        <path d=\"M22 36l3 3 6-6\"/>\n        <line x1=\"35\" y1=\"36\" x2=\"43\" y2=\"36\"/>\n        <line x1=\"22\" y1=\"47\" x2=\"43\" y2=\"47\"/>\n      </svg>"
  },
  {
   "id": 3,
   "code": "03",
   "title": "Kanban & Limite WIP",
   "categoryKey": "flux",
   "categoryBadge": "FLUX",
   "memo": "« On ne démarre que quand l'aval tire »",
   "definition": "Pilotage visuel en flux tiré plafonnant les encours (Work In Progress) pour supprimer le surstock et accélérer les délais.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <rect x=\"8\" y=\"12\" width=\"48\" height=\"40\" rx=\"5\"/>\n        <line x1=\"24\" y1=\"12\" x2=\"24\" y2=\"52\"/>\n        <line x1=\"40\" y1=\"12\" x2=\"40\" y2=\"52\"/>\n        <rect x=\"12\" y=\"18\" width=\"8\" height=\"7\" rx=\"1.5\"/>\n        <rect x=\"12\" y=\"29\" width=\"8\" height=\"7\" rx=\"1.5\"/>\n        <rect x=\"28\" y=\"18\" width=\"8\" height=\"7\" rx=\"1.5\"/>\n        <rect x=\"28\" y=\"29\" width=\"8\" height=\"7\" rx=\"1.5\"/>\n        <rect x=\"44\" y=\"18\" width=\"8\" height=\"7\" rx=\"1.5\"/>\n        <path d=\"M44 37l4 4 4-4\"/>\n      </svg>"
  },
  {
   "id": 4,
   "code": "04",
   "title": "VSM (Value Stream Mapping)",
   "categoryKey": "flux",
   "categoryBadge": "FLUX",
   "memo": "« Le VSM, c'est le réel chiffré »",
   "definition": "Cartographie chiffrée du flux réel de bout en bout (physique + info) pour repérer les goulots et séparer VA / NVA.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <rect x=\"8\" y=\"20\" width=\"13\" height=\"14\" rx=\"2.5\"/>\n        <rect x=\"26\" y=\"20\" width=\"13\" height=\"14\" rx=\"2.5\"/>\n        <rect x=\"44\" y=\"20\" width=\"13\" height=\"14\" rx=\"2.5\"/>\n        <path d=\"M21 27h5M39 27h5\"/>\n        <path d=\"M10 46h9v-5h11v5h11v-5h13\"/>\n        <path d=\"M14 14l18-5 18 5\" stroke-dasharray=\"3 3\"/>\n      </svg>"
  },
  {
   "id": 5,
   "code": "05",
   "title": "Poka-Yoke",
   "categoryKey": "qualite",
   "categoryBadge": "QUALITÉ",
   "memo": "« Prise à sens unique »",
   "definition": "Dispositif anti-erreur simple et peu coûteux empêchant ou détectant une faute humaine avant qu'elle ne crée un défaut.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <path d=\"M32 8l20 8v14c0 13-8.5 22-20 26-11.5-4-20-13-20-26V16l20-8z\"/>\n        <path d=\"M23 32l6 6 13-13\"/>\n      </svg>"
  },
  {
   "id": 6,
   "code": "06",
   "title": "Andon & Jidoka",
   "categoryKey": "qualite",
   "categoryBadge": "QUALITÉ",
   "memo": "« Sirène + Bouton stop auto »",
   "definition": "Alerte visuelle/sonore immédiate (Andon) + arrêt automatique dès qu'une anomalie survient (Jidoka) pour traiter à la source.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <path d=\"M20 44V31a12 12 0 0 1 24 0v13\"/>\n        <rect x=\"15\" y=\"44\" width=\"34\" height=\"8\" rx=\"3\"/>\n        <line x1=\"32\" y1=\"8\" x2=\"32\" y2=\"14\"/>\n        <line x1=\"12\" y1=\"22\" x2=\"17\" y2=\"25\"/>\n        <line x1=\"52\" y1=\"22\" x2=\"47\" y2=\"25\"/>\n        <line x1=\"17\" y1=\"12\" x2=\"21\" y2=\"16\"/>\n        <line x1=\"47\" y1=\"12\" x2=\"43\" y2=\"16\"/>\n        <circle cx=\"32\" cy=\"31\" r=\"4\"/>\n      </svg>"
  },
  {
   "id": 7,
   "code": "07",
   "title": "Heijunka (Lissage)",
   "categoryKey": "pilotage",
   "categoryBadge": "PILOTAGE",
   "memo": "« 20 par jour plutôt que 100 le lundi et 0 le mardi »",
   "definition": "Niveler la charge de travail dans le temps pour éliminer les à-coups (Mura) et prévenir la surcharge (Muri).",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <path d=\"M8 24c4-12 8 12 12 0s8 12 12 0\" opacity=\"0.45\" stroke-dasharray=\"3 3\"/>\n        <path d=\"M36 24h20\"/>\n        <path d=\"M51 19l5 5-5 5\"/>\n        <rect x=\"10\" y=\"38\" width=\"9\" height=\"14\" rx=\"2\"/>\n        <rect x=\"23\" y=\"38\" width=\"9\" height=\"14\" rx=\"2\"/>\n        <rect x=\"36\" y=\"38\" width=\"9\" height=\"14\" rx=\"2\"/>\n        <rect x=\"49\" y=\"38\" width=\"9\" height=\"14\" rx=\"2\"/>\n      </svg>"
  },
  {
   "id": 8,
   "code": "08",
   "title": "Kaizen & PDCA",
   "categoryKey": "pilotage",
   "categoryBadge": "PILOTAGE",
   "memo": "« Prévoir, Démarrer petit, Contrôler, Ajuster »",
   "definition": "Amélioration continue par petits pas quotidiens (Plan-Do-Check-Act) portée par les idées du terrain.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <path d=\"M50 28A18 18 0 0 0 18 20\"/>\n        <path d=\"M18 12v8h8\"/>\n        <path d=\"M14 36a18 18 0 0 0 32 8\"/>\n        <path d=\"M46 52v-8h-8\"/>\n        <circle cx=\"32\" cy=\"32\" r=\"5\"/>\n      </svg>"
  },
  {
   "id": 9,
   "code": "09",
   "title": "5 Pourquoi & Ishikawa (A3)",
   "categoryKey": "analyse",
   "categoryBadge": "ANALYSE",
   "memo": "« L'enfant de 4 ans + les 5M »",
   "definition": "Remonter des symptômes à la cause racine (5 Pourquoi / 5M) et structurer le plan d'action sur une seule page A3.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <line x1=\"10\" y1=\"32\" x2=\"50\" y2=\"32\"/>\n        <polygon points=\"54,32 45,26 45,38\" fill=\"currentColor\" opacity=\"0.25\"/>\n        <polygon points=\"54,32 45,26 45,38\"/>\n        <line x1=\"18\" y1=\"16\" x2=\"26\" y2=\"32\"/>\n        <line x1=\"32\" y1=\"16\" x2=\"40\" y2=\"32\"/>\n        <line x1=\"18\" y1=\"48\" x2=\"26\" y2=\"32\"/>\n        <line x1=\"32\" y1=\"48\" x2=\"40\" y2=\"32\"/>\n        <circle cx=\"14\" cy=\"16\" r=\"2.5\"/>\n        <circle cx=\"28\" cy=\"16\" r=\"2.5\"/>\n        <circle cx=\"14\" cy=\"48\" r=\"2.5\"/>\n        <circle cx=\"28\" cy=\"48\" r=\"2.5\"/>\n      </svg>"
  },
  {
   "id": 10,
   "code": "10",
   "title": "Gemba Walk",
   "categoryKey": "humain",
   "categoryBadge": "HUMAIN",
   "memo": "« Va voir sur place avant de juger »",
   "definition": "Visite régulière du terrain (\"le vrai lieu\") par les managers en posture de coach/apprenant pour observer et soutenir les équipes.",
   "icon": "<svg viewBox=\"0 0 64 64\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n        <path d=\"M10 32s8-14 22-14 22 14 22 14-8 14-22 14S10 32 10 32z\"/>\n        <circle cx=\"32\" cy=\"32\" r=\"6\"/>\n        <path d=\"M32 52v4M22 50l-2 4M42 50l2 4\"/>\n      </svg>"
  }
 ],
 "crises": [
  {
   "id": 1,
   "shortTitle": "Chaos du Stockage",
   "title": "Crise 1 — Le Chaos du Stockage",
   "subtitle": "Zone Rayonnages • Rush de Noël",
   "pitch": "À J-5 de Noël, les allées débordent de cartons éventrés et de cadeaux en vrac. Les préparateurs perdent un temps fou à chercher leurs scanners et slaloment entre des transpalettes abandonnés.",
   "image": "assets/mini_crise_1_chaos.jpg"
  },
  {
   "id": 2,
   "shortTitle": "Bouchon d'Expédition",
   "title": "Crise 2 — Le Bouchon d'Expédition",
   "subtitle": "Quai d'Expédition • Rush de Noël",
   "pitch": "Les palettes de cadeaux s'empilent en flux poussé devant un unique quai ouvert. Un mur de surstock bloque la sortie et quatre chariots élévateurs patientent, coincés pare-chocs contre pare-chocs.",
   "image": "assets/mini_crise_2_goulot.jpg"
  },
  {
   "id": 3,
   "shortTitle": "Pluie d'Erreurs",
   "title": "Crise 3 — La Pluie d'Erreurs",
   "subtitle": "Ligne de Convoyage • Rush de Noël",
   "pitch": "Sous la pression des départs de Noël, les étiquettes sont collées de travers sur les mauvais cadeaux. Le tapis ne s'arrête jamais et remplit une benne rouge de colis cabossés bons pour le retour client.",
   "image": "assets/mini_crise_3_defauts.jpg"
  },
  {
   "id": 4,
   "shortTitle": "L'Effet Yo-Yo",
   "title": "Crise 4 — L'Effet Yo-Yo (Mura & Muri)",
   "subtitle": "Pilotage Charge • Rush de Noël",
   "pitch": "Le lundi, c'est l'avalanche de cadeaux : l'équipe en sueur est ensevelie sous les commandes. Le mardi, l'entrepôt est vide et deux opérateurs attendent sans rien faire sur une palette.",
   "image": "assets/mini_crise_4_montagnes_russes.jpg"
  }
 ],
 "teams": [
  {
   "id": 1,
   "name": "Groupe 1",
   "color": "#10b981"
  },
  {
   "id": 2,
   "name": "Groupe 2",
   "color": "#3b82f6"
  },
  {
   "id": 3,
   "name": "Groupe 3",
   "color": "#f97316"
  },
  {
   "id": 4,
   "name": "Groupe 4",
   "color": "#06b6d4"
  },
  {
   "id": 5,
   "name": "Groupe 5",
   "color": "#a855f7"
  }
 ]
};
