import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// L'API d'authentification tourne dans le même serveur que le site : une seule commande.
// Import différé : `vite build` n'ouvre pas la base de données.
const apiHandler = (req, res, next) => import('./server/api.js').then((m) => m.apiHandler(req, res, next))
const api = {
  name: 'shoply-api',
  configureServer: (server) => { server.middlewares.use(apiHandler) },
  configurePreviewServer: (server) => { server.middlewares.use(apiHandler) },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), api],
  // Le fichier de base ne doit pas recharger la page quand il change.
  server: {
    watch: { ignored: ['**/server/data/**'] },
    // Le dossier server (base de données, e-mails, code serveur) ne doit jamais être servi au navigateur.
    // On garde les protections par défaut de Vite (.env, certificats).
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/server/**'] },
  },
  build: {
    rolldownOptions: {
      output: {
        // React et le routeur changent rarement : un fichier à part reste en cache
        // chez le visiteur quand seul le code de Shoply change.
        advancedChunks: {
          groups: [{ name: 'vendor', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ }],
        },
      },
    },
  },
})
