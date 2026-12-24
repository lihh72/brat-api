const SIZE = 500;
const GREEN = '#8acf00';
const VARIANTS = ['white', 'green', 'green-strike'];

const apiInfo = {
  author: 'zennn08 (aqul)',
  repository: { github: 'https://github.com/lihh72/brat-api/' },
  message: 'Parameter `text` diperlukan',
  variants: VARIANTS,
};

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function createRenderer(fontBytes) {
  const font = btoa(String.fromCharCode(...new Uint8Array(fontBytes)));

  return function renderHtml({ text, variant, background, color }) {
    const white = variant === 'white';
    const backdrop = white ? '#fff' : GREEN;
    const scribble = variant === 'green-strike' ? `
      <svg viewBox="0 0 500 185" aria-hidden="true">
        <path d="M102 14 431 6 98 2 399 19 121 27 455 18 52 34
          Q98 67 434 46 L18 83 421 118 74 107 442 64 128 138
          469 49 81 159 484 99 22 151 425 113 92 173 434 144
          130 183 491 165 96 177 408 128"
          fill="none" stroke="#111" stroke-width="2.5" stroke-linejoin="round"
          stroke-linecap="round"/>
      </svg>` : '';

    return `<!doctype html>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:">
<style>
  @font-face {
    font-family: Brat Narrow;
    src: url(data:font/woff;base64,${font}) format('woff');
  }
  html, body { margin: 0; }
  #cover {
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: ${white ? 'flex-start' : 'center'};
    justify-content: ${white ? 'flex-start' : 'center'};
    width: ${SIZE}px;
    height: ${SIZE}px;
    padding: 20px;
    overflow: hidden;
    background: ${backdrop};
  }
  #text {
    box-sizing: border-box;
    max-width: 100%;
    font: 500 170px/1 'Apple Color Emoji', 'Brat Narrow', 'Arial Narrow', sans-serif;
    text-align: ${white ? 'justify' : 'center'};
    text-align-last: ${white ? 'justify' : 'center'};
    overflow-wrap: anywhere;
    filter: blur(${variant === 'green-strike' ? 1.5 : 2}px);
  }
  svg { position: absolute; left: 20px; width: 460px; }
</style>
<main id="cover" data-background="${escapeHtml(background ?? '')}">
  <span id="text" data-color="${escapeHtml(color ?? '')}">${escapeHtml(text)}</span>
  ${scribble}
</main>
<script>
  const cover = document.getElementById('cover');
  const text = document.getElementById('text');
  if (CSS.supports('background-color', cover.dataset.background)) {
    cover.style.backgroundColor = cover.dataset.background;
  }
  if (CSS.supports('color', text.dataset.color)) {
    text.style.color = text.dataset.color;
  }
  document.fonts.load('500 170px "Brat Narrow"').then(() => {
    let min = 1;
    let max = parseInt(getComputedStyle(text).fontSize, 10);
    while (min < max) {
      const size = Math.ceil((min + max) / 2);
      text.style.fontSize = size + 'px';
      if (text.offsetHeight <= cover.clientHeight - 40 && text.scrollWidth <= text.clientWidth) {
        min = size;
      } else {
        max = size - 1;
      }
    }
    text.style.fontSize = min + 'px';
    cover.dataset.ready = '';
  });
</script>`;
  };
}

function getOptions(params) {
  return {
    text: params.get('text'),
    variant: params.get('variant') ?? 'white',
    background: params.get('background'),
    color: params.get('color'),
  };
}

export { SIZE, VARIANTS, apiInfo, createRenderer, getOptions };
