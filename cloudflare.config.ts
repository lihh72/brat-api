import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'brat-api',
    entrypoint: './worker.mjs',
    compatibilityDate: '2026-12-17',
    env: {
      BROWSER: bindings.browser(),
    },
  },
});
