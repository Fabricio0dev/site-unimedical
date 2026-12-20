import { defineConfig } from 'vite';
import { site } from './src/content';

// BASE_PATH vem do GitHub Actions (actions/configure-pages): "/site-unimedical/",
// "/" em dominio proprio ou em usuario.github.io. Na Netlify fica "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  build: { target: 'es2020' },
  plugins: [
    {
      name: 'conteudo-da-clinica',
      transformIndexHtml(html) {
        return html.replace(/\{\{(\w+)\}\}/g, (m, k: string) =>
          k in site ? String(site[k as keyof typeof site]).replace(/&/g, '&amp;').replace(/</g, '&lt;') : m,
        );
      },
    },
  ],
});
