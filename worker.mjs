import font from './site/www.bratgenerator.com/sites/g/files/g2000017981/files/2024-03/arial_narrow-webfont.bin';
import { SIZE, VARIANTS, apiInfo, createRenderer, getOptions } from './render.mjs';
const renderHtml = createRenderer(font);

export default {
  async fetch(request, env) {
    const options = getOptions(new URL(request.url).searchParams);
    if (!options.text) {
      return Response.json({ ...apiInfo, runtime: { platform: 'cloudflare-workers' } });
    }
    if (!VARIANTS.includes(options.variant)) {
      return Response.json({ message: 'Varian tidak dikenal', variants: VARIANTS }, { status: 400 });
    }

    try {
      const image = await env.BROWSER.quickAction('screenshot', {
        html: renderHtml(options),
        viewport: { width: SIZE, height: SIZE },
        waitForSelector: { selector: '#cover[data-ready]', timeout: 5000 },
        screenshotOptions: { type: 'png' },
      });
      if (image.ok) return image;
      console.error('Browser Run screenshot failed', image.status);
      if (image.status === 429) {
        const headers = new Headers();
        const retryAfter = image.headers.get('Retry-After');
        if (retryAfter) headers.set('Retry-After', retryAfter);
        return Response.json({ message: 'Browser Run sedang mencapai batas penggunaan' }, {
          status: 429, headers,
        });
      }
    } catch (error) {
      console.error('Browser Run screenshot failed', error);
    }
    return Response.json({ message: 'Gagal membuat gambar' }, { status: 502 });
  },
};
