/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL da API Java (ex.: https://ecofeira-api.onrender.com). Vazio = mesma origem (/api). */
  readonly VITE_API_URL?: string
  /** "true" = modo demonstração: a API roda simulada no navegador (GitHub Pages). */
  readonly VITE_DEMO?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
