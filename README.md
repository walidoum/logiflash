# LOGIFLASH 2026 : Opération Sauvetage Lean

Jeu de classe (Lean en logistique, rush de Noël). L'écran animateur projette 4 crises ; chaque équipe
rejoint depuis son téléphone (QR code, en 4G/5G ou sur n'importe quel Wi-Fi) et valide 2 cartes Lean par crise.
À la révélation, les points sont ajoutés tout seuls : 2 cartes justes = +2, 1 carte = +1.
Les boutons -1 / +1 / +2 restent disponibles pour corriger à la main.

- Écran animateur : `index.html` (raccourcis : ← → crises, Espace minuteur, R révéler, F plein écran)
- Téléphones : `join.html#CODE` (le QR code de l'écran y mène directement)

## Mise en ligne (GitHub Pages + Supabase)

1. Supabase > SQL Editor : coller `supabase/setup.sql` puis Run (réexécutable, tables préfixées `lf_`).
2. GitHub > Settings > Secrets and variables > Actions > **Variables** :
   `SUPABASE_URL` (https://xxxx.supabase.co) et `SUPABASE_PUBLISHABLE_KEY` (clé `sb_publishable_…`, jamais la clé secrète).
3. Settings > Pages > Source : GitHub Actions. Chaque push sur `main` publie le dossier `web/`.

Aucune clé n'est dans le dépôt : `web/config.js` est écrit au moment du déploiement.
Les tables sont fermées (RLS) ; le navigateur n'appelle que les fonctions `lf_*`. Un téléphone ne reçoit
jamais la réponse des autres équipes, et une réponse est refusée par le serveur une fois la solution révélée.

## En local

```
npm install
npm test            # logique serveur (même SQL que Supabase, rôle anon)
npm run local       # http://localhost:4182/  (téléphones : même Wi-Fi uniquement)
node scripts/e2e.mjs captures 37   # partie de test : 5 téléphones + 37 joueurs simulés
```
