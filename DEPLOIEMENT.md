# Mettre Shoply en ligne

Shoply contient un serveur Node.js et une base SQLite : il faut un hébergeur qui fait tourner Node
**et** garde un disque persistant (sinon les comptes clients sont effacés à chaque redémarrage).

| Hébergeur | Disque persistant | Prix indicatif |
|---|---|---|
| Render | Oui (plan Starter) | environ 7 $/mois |
| Railway | Oui (Volume) | environ 5 $/mois selon l'usage |

## Étape 1 — Publier le code sur GitHub (privé)

1. Créez un compte sur github.com, puis un **dépôt privé** nommé `shoply`.
2. Dans le Terminal, dans le dossier du projet :

```bash
git init
git add .
git commit -m "Shoply"
git branch -M main
git remote add origin https://github.com/VOTRE-NOM/shoply.git
git push -u origin main
```

Le fichier `.gitignore` exclut déjà la base des clients, le fichier `.env`, les sauvegardes et les documents Word.

## Étape 2a — Render

> Le `render.yaml` fourni utilise le **plan gratuit** (comptes effacés à chaque redémarrage).
> Pour les conserver : remplacez `plan: free` par `plan: starter`, puis ajoutez sous `healthCheckPath` :
>
> ```yaml
>     disk:
>       name: shoply-data
>       mountPath: /var/data
>       sizeGB: 1
> ```
>
> et la variable `SHOPLY_DB=/var/data/shoply.db`.

1. Créez un compte sur render.com et reliez GitHub.
2. **New → Blueprint** → choisissez le dépôt `shoply`. Render lit `render.yaml`.
3. Remplissez les variables demandées : `SITE_URL`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`.
4. Validez. Le site est en ligne sur `https://shoply-xxxx.onrender.com`.

## Étape 2b — Railway

1. Créez un compte sur railway.com et reliez GitHub.
2. **New Project → Deploy from GitHub repo** → `shoply`.
3. Dans le service : **Settings → Build command** `npm ci --include=dev && npm run build`, **Start command** `npm start`.
4. Ajoutez un **Volume** monté sur `/var/data`.
5. **Variables** : `NODE_ENV=production`, `TRUST_PROXY=1`, `SHOPLY_DB=/var/data/shoply.db`, `SITE_URL`, puis les variables `SMTP_*` et `MAIL_FROM`.
6. **Settings → Networking → Generate Domain** pour obtenir l'adresse publique.

## Vérifier après la mise en ligne

- `https://votre-adresse/healthz` doit afficher `ok`.
- Créez un compte : l'e-mail de bienvenue doit arriver.

## Avant d'ouvrir aux vrais clients

- Page « Données personnelles » (RGPD) et mentions légales.
- Réinitialisation du mot de passe par e-mail.
- Paiement réel (Stripe) avec prix recalculés côté serveur.
