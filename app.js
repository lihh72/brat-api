import 'dotenv/config';
import axios from 'axios';
import express from 'express';
import morgan from 'morgan';
import { readFileSync } from 'node:fs';
import os from 'node:os';
import { chromium } from 'playwright';
import { SIZE, VARIANTS, apiInfo, createRenderer, getOptions } from './render.mjs';

const app = express();
const port = process.env.PORT || 3000;
const font = readFileSync(new URL(
  './site/www.bratgenerator.com/sites/g/files/g2000017981/files/2024-03/arial_narrow-webfont.bin',
  import.meta.url,
));
const renderHtml = createRenderer(font);
let browserPromise;

function getBrowser() {
  browserPromise ??= chromium.launch().then(browser => {
    browser.once('disconnected', () => { browserPromise = undefined; });
    return browser;
  }, error => {
    browserPromise = undefined;
    throw error;
  });
  return browserPromise;
}

async function fetchCount() {
  try {
    const response = await axios.get('https://api.counterapi.dev/v1/aqul/brat/up', { timeout: 3000 });
    return response.data?.count || 0;
  } catch {
    return 0;
  }
}

app.use(morgan('common'));
app.use(async (req, res) => {
  const options = getOptions(new URL(req.originalUrl, 'http://localhost').searchParams);
  const hit = fetchCount();
  if (!options.text) {
    return res.json({
      ...apiInfo,
      hit: await hit,
      runtime: {
        os: os.type(),
        platform: os.platform(),
        architecture: os.arch(),
        cpuCount: os.cpus().length,
        uptime: `${os.uptime()} seconds`,
        memoryUsage: `${Math.round((os.totalmem() - os.freemem()) / 1024 / 1024)} MB used of ${Math.round(os.totalmem() / 1024 / 1024)} MB`,
      },
    });
  }
  if (!VARIANTS.includes(options.variant)) {
    return res.status(400).json({ message: 'Varian tidak dikenal', variants: VARIANTS });
  }

  try {
    const browser = await getBrowser();
    const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
    try {
      await page.setContent(renderHtml(options), { timeout: 5000 });
      await page.waitForSelector('#cover[data-ready]', { timeout: 5000 });
      const image = await page.screenshot({ type: 'png', timeout: 5000 });
      res.type('png').send(image);
    } finally {
      await page.close();
    }
  } catch (error) {
    console.error('Gagal membuat gambar', error);
    if (!res.headersSent) res.status(500).json({ message: 'Gagal membuat gambar' });
  }
});

const server = app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

function shutdown() {
  server.close(async () => {
    await browserPromise?.then(browser => browser.close()).catch(console.error);
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
