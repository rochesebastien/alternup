import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    'shadcn-nuxt',
    '@nuxt/icon',
    '@nuxtjs/color-mode',
    '@pinia/nuxt',
    '@vueuse/nuxt',
    '@nuxt/image',
    'nuxt-auth-utils'
  ],
  // Polices self-hostées : woff2 dans public/fonts/, déclarées dans main.css (aucun fetch réseau)
  css: ['~/assets/css/main.css'],
  // Icônes rendues en CSS, dans la couche `base` : une classe utilitaire
  // (`size-4`, `text-…`) posée sur <Icon> garde ainsi le dernier mot.
  icon: {
    cssLayer: 'base'
  },
  // Composants shadcn-vue : sources dans components/ui/, importés sans préfixe
  // (`<Button>`, `<Dialog>`…). Voir docs/design.md.
  shadcn: {
    prefix: '',
    componentDir: '@/components/ui'
  },
  typescript: {
    strict: true,
    shim: false,
    typeCheck: false
  },
  devtools: { enabled: process.env.NODE_ENV === 'development' },
  // Tailwind CSS 4 : pas de fichier de config, tout est dans assets/css/main.css.
  vite: {
    plugins: [tailwindcss()]
  },
  runtimeConfig: {
    // Serveur uniquement
    databaseUrl: process.env.DATABASE_URL,
    // nuxt-auth-utils lit NUXT_SESSION_PASSWORD automatiquement via runtimeConfig.session
    session: {
      cookie: {
        // Cookie de session réservé à HTTPS. Déclaré ici pour rester surchargeable
        // au runtime : si l'app est exposée en HTTP simple (test derrière une IP,
        // pas de certificat), poser NUXT_SESSION_COOKIE_SECURE=false, sinon le
        // navigateur jette le cookie et la connexion semble « ne rien faire ».
        secure: true
      }
    },
    public: {
      appVersion: process.env.APP_VERSION || '1.0.0'
    }
  },
  app: {
    head: {
      title: "Manage internships and apprenticeships - Alternup",
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: "alternup centralise le suivi de tes alternants et stagiaires : visites, livrables, rapports, compétences." },
        { name: 'theme-color', content: '#F1DE02' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        // Polices du premier écran (texte courant, titres) : réclamées par la
        // feuille de style seulement, elles arriveraient après elle et le texte
        // changerait de police à l'affichage.
        { rel: 'preload', href: '/fonts/StackSansText-Variable.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/StackSansHeadline-Variable.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }
      ]
    }
  },
  nitro: {
    compressPublicAssets: true,
    timing: process.env.NODE_ENV === 'development'
  },
  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light'
  },
  image: {
    provider: 'ipx'
  }
})