/*
 * <plot-embed> puts a plot in any web page. Load this file once, then:
 *
 *   <plot-embed name="run42"></plot-embed>        data/run42.json, a Plotly figure
 *   <plot-embed name="run42.csv"></plot-embed>    data/run42.csv, first column is x, each other column a line
 *   <plot-embed live="wave"></plot-embed>        live/wave/, an ImPlot program compiled to WebAssembly
 *
 * (`name` and not `src`, because some site builders rewrite every src they find.)
 *
 * Optional attributes: height="420" (pixels) and caption="...".
 * Files are found relative to this script, so a page's own address never matters.
 *
 * Text, background and font come from the page. To set the rest, in CSS:
 *   --plot-colors: #ff9e20, #215e61, ...;     line and bar colors, in order
 *   --plot-scale:  #215e61, #fff, #ff9e20;    heatmaps and surfaces, low to high
 */
(() => {
  if (customElements.get('plot-embed')) return;

  const script = document.currentScript;
  const HOME = new URL('.', script.src).href;
  // To host Plotly yourself, add data-plotly="https://.../" to the script tag.
  const PLOTLY = script.dataset.plotly
    ? (name) => new URL(`${name}.min.js`, new URL(script.dataset.plotly, location.href)).href
    : (name) => `https://cdn.jsdelivr.net/npm/${name.replace('plotly', 'plotly.js')}-dist-min@4.4.0/${name}.min.js`;

  const COLORS = '#0072b2, #e69f00, #009e73, #d55e00, #cc79a7, #56b4e9';
  const SCALE = '#440154, #3b528b, #21918c, #5ec962, #fde725';
  const FLAT = ['bar', 'box', 'contour', 'heatmap', 'histogram', 'histogram2d', 'histogram2dcontour', 'image', 'pie', 'scatter', 'scatterternary', 'violin'];
  const SOLID = ['cone', 'isosurface', 'mesh3d', 'scatter', 'scatter3d', 'streamtube', 'surface', 'volume'];

  // An adopted sheet, because sites with instant navigation (Zensical) swap <head> and drop added <style> tags.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    plot-embed { display: block; margin: 1.5em 0; }
    plot-embed > div { position: relative; }
    plot-embed iframe { display: block; width: 100%; height: 100%; border: 0; }
    plot-embed small { display: block; margin-top: .4em; font-size: .9em; opacity: .8; }`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

  // ---- Plotly, downloaded once, in the smallest build that can draw the figure ----
  const libs = {};
  const plotly = (types) => {
    const all = (set) => types.every((t) => set.includes(t));
    const name = all(FLAT) ? 'plotly-cartesian' : all(SOLID) ? 'plotly-gl3d' : 'plotly';
    return (libs[name] ??= new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = PLOTLY(name);
      s.onload = () => ok(window.Plotly);
      s.onerror = () => { delete libs[name]; fail(new Error('Plotly could not be downloaded')); };
      document.head.append(s);
    }));
  };

  // ---- Colors, read from the page ----
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  /** Any CSS color, color-mix() included, as [r, g, b, a]. */
  const rgba = (css) => {
    pixel.clearRect(0, 0, 1, 1);
    pixel.fillStyle = css;
    pixel.fillRect(0, 0, 1, 1);
    return [...pixel.getImageData(0, 0, 1, 1).data];
  };
  const str = ([r, g, b], a = 1) => `rgba(${r},${g},${b},${a})`;
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  function look(el) {
    const style = getComputedStyle(el);
    const probe = el.appendChild(document.createElement('i'));
    const list = (name, fallback) =>
      (style.getPropertyValue(name).trim() || fallback).split(/,(?![^(]*\))/).map((c) => {
        probe.style.color = c.trim();
        return rgba(getComputedStyle(probe).color);
      });
    const colors = list('--plot-colors', COLORS);
    const scale = list('--plot-scale', SCALE);
    probe.remove();
    let bg = [255, 255, 255];
    for (let n = el; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 250) { bg = c; break; }
    }
    return { bg, ink: rgba(style.color), colors, scale, font: style.fontFamily };
  }

  /** Defaults only: whatever the figure sets itself wins. */
  function template({ bg, ink, colors, scale, font }) {
    const line = str(mix(bg, ink, 0.5));
    const grid = str(mix(bg, ink, 0.16));
    const clear = 'rgba(0,0,0,0)';
    const axis = { gridcolor: grid, linecolor: line, zerolinecolor: line, tickcolor: line, automargin: true };
    const wall = { ...axis, showbackground: false };
    const colorscale = scale.map((c, i) => [i / (scale.length - 1), str(c)]);
    const bar = { outlinewidth: 0, thickness: 14 };
    const control = { bgcolor: clear, bordercolor: line, font: { color: str(ink) } };
    return {
      data: Object.fromEntries(['surface', 'heatmap', 'contour', 'histogram2d', 'histogram2dcontour', 'isosurface', 'volume', 'cone', 'streamtube', 'mesh3d']
        .map((t) => [t, [{ colorscale, colorbar: bar }]])),
      layout: {
        paper_bgcolor: clear, plot_bgcolor: clear,
        font: { family: font, size: 12, color: str(ink) },
        colorway: colors.map((c) => str(c)),
        coloraxis: { colorscale, colorbar: bar },
        margin: { t: 32, r: 16, b: 48, l: 56 },
        xaxis: axis, yaxis: axis,
        scene: { xaxis: wall, yaxis: wall, zaxis: wall, aspectmode: 'cube', camera: { eye: { x: 1.55, y: 1.55, z: 1 }, center: { x: 0, y: 0, z: -0.12 } } },
        hoverlabel: { bgcolor: str(bg), bordercolor: line, font: { family: font, color: str(ink) } },
        legend: { orientation: 'h', y: 1.12, x: 0 },
        updatemenudefaults: control,
        sliderdefaults: { ...control, activebgcolor: str(colors[0]), tickcolor: line },
      },
    };
  }

  // ---- Data ----
  function fromCsv(text) {
    const rows = text.trim().split(/\r?\n/).map((r) => r.split(',').map((c) => c.trim().replace(/^"|"$/g, '')));
    const named = rows[0].some((c) => c !== '' && isNaN(c));
    const names = named ? rows.shift() : rows[0].map(() => undefined);
    const value = (c) => (c === '' || c === undefined ? null : isNaN(c) ? c : Number(c));
    const column = (i) => rows.map((r) => value(r[i]));
    const x = column(0);
    return {
      data: names.slice(1).map((name, i) => ({ type: 'scatter', mode: 'lines', name, x, y: column(i + 1) })),
      layout: { showlegend: names.length > 2, xaxis: { title: { text: names[0] } }, yaxis: { title: { text: names.length === 2 ? names[1] : undefined } } },
    };
  }

  class PlotEmbed extends HTMLElement {
    connectedCallback() {
      const caption = this.getAttribute('caption');
      this.replaceChildren();
      const box = this.appendChild(document.createElement('div'));
      box.style.height = `${parseInt(this.getAttribute('height')) || 380}px`;
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', caption || 'Interactive plot');
      if (caption) this.appendChild(document.createElement('small')).textContent = caption;

      this.stop = new AbortController();
      const { signal } = this.stop;
      const seen = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        this.start(box, signal).catch((err) => {
          if (signal.aborted) return;
          console.error('plot-embed:', err);
          box.style.height = 'auto';
          box.textContent = `Plot unavailable: ${err.message}`;
        });
      }, { rootMargin: '300px' });
      seen.observe(this);
      signal.addEventListener('abort', () => seen.disconnect());
    }

    disconnectedCallback() { this.stop?.abort(); }

    async start(box, signal) {
      const live = this.getAttribute('live');
      const name = this.getAttribute('name');
      if (live) return this.startLive(box, signal, live);
      if (!name) throw new Error('add name="..." or live="..."');

      const url = new URL(`data/${/\.(json|csv)$/.test(name) ? name : `${name}.json`}`, HOME);
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error(`${url.pathname} was not found`);
      const { data, layout = {}, frames } = url.pathname.endsWith('.csv') ? fromCsv(await res.text()) : await res.json();
      const lib = await plotly(data.map((d) => d.type ?? 'scatter'));
      if (signal.aborted) return;
      const { template: _, width, height, ...rest } = layout;
      const plot = box.appendChild(document.createElement('div'));
      plot.style.height = '100%';
      // scrollZoom off: scrolling past a plot should scroll the page.
      await lib.newPlot(plot, { data, frames, layout: { ...rest, autosize: true, template: template(look(this)) }, config: { responsive: true, displaylogo: false, scrollZoom: false } });
      if (signal.aborted) return lib.purge(plot);
      signal.addEventListener('abort', () => lib.purge(plot));
      this.onTheme(signal, (l) => lib.relayout(plot, { template: template(l) }));
    }

    startLive(box, signal, name) {
      const frame = document.createElement('iframe');
      frame.title = this.getAttribute('caption') || 'Interactive plot';
      frame.src = new URL(`live/${encodeURIComponent(name)}/index.html`, HOME).href;
      const send = ({ bg, ink, colors }) => {
        const n = ([r, g, b]) => (r << 16) | (g << 8) | b;
        frame.contentWindow?.postMessage({ plotColors: [n(bg), n(ink), n(colors[1] ?? ink), n(colors[0])] }, '*');
      };
      addEventListener('message', (e) => { if (e.source === frame.contentWindow && e.data === 'plot-ready') send(look(this)); }, { signal });
      this.onTheme(signal, send);
      box.append(frame);
    }

    /** Calls back when the page's colors change, however the site switches its theme. */
    onTheme(signal, callback) {
      const key = () => { const { bg, ink, colors } = look(this); return JSON.stringify([bg, ink, colors]); };
      let last = key();
      const check = () => { const now = key(); if (now !== last) { last = now; callback(look(this)); } };
      // Checked twice, since many themes fade between colors.
      const soon = () => { check(); setTimeout(() => { if (!signal.aborted) check(); }, 400); };
      const watch = new MutationObserver(soon);
      for (const el of [document.documentElement, document.body]) watch.observe(el, { attributes: true });
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', soon, { signal });
      signal.addEventListener('abort', () => watch.disconnect());
    }
  }
  customElements.define('plot-embed', PlotEmbed);
})();
