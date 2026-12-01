import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { HOME_DESCRIPTION, HOME_TITLE, cleanSiteUrl, injectHead, organizationJsonLd, pageSeo } from './src/lib/seo.js';

// Escribe en el HTML y en robots.txt la dirección pública de la tienda. Al comprar el
// dominio basta con definir VITE_SITE_URL (y SITE_URL para las funciones) y publicar.
function seoPlugin(siteUrl) {
  return {
    name: 'chilling-seo',
    transformIndexHtml: (html) =>
      injectHead(
        html,
        pageSeo({
          siteUrl,
          title: HOME_TITLE,
          description: HOME_DESCRIPTION,
          jsonLd: [organizationJsonLd(siteUrl)],
        }),
      ),
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = cleanSiteUrl(process.env.VITE_SITE_URL || env.VITE_SITE_URL);
  return { plugins: [react(), seoPlugin(siteUrl)] };
});
