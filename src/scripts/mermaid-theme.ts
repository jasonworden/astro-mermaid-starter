const FONT_FAMILY =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

// Multi-section diagrams (timeline, journey, pie…) colour each section from a
// cScale<N> background / cScaleLabel<N> foreground pair. Mermaid's base theme
// only defines the first several slots, so a diagram with many sections — e.g.
// a 9-entry timeline — falls back to a default light fill on the overflow
// sections while the label stays light, rendering unreadable light-on-light in
// dark mode. Pin all 12 slots to one on-theme surface/label pair so the diagram
// stays consistent and legible regardless of how many sections it has.
export function sectionScale(bkg: string, label: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (let i = 0; i < 12; i++) {
    vars[`cScale${i}`] = bkg;
    vars[`cScaleLabel${i}`] = label;
  }
  return vars;
}

// Pie slices, git branches and xychart plots need clearly different colours.
// Mermaid derives them from the node colours, which are deliberately close, so
// slices came out indistinguishable and branches black in dark mode. Spread one
// series of eight hues over pie1..pie12 (repeating) and git0..git7.
export function seriesColours(
  series: readonly string[],
  { onSeries, surface, text }: { onSeries: string; surface: string; text: string },
): Record<string, string> {
  const vars: Record<string, string> = {
    pieOpacity: '1',
    pieStrokeColor: surface,
    pieOuterStrokeColor: surface,
    pieSectionTextColor: onSeries,
    pieTitleTextColor: text,
    pieLegendTextColor: text,
    commitLabelColor: text,
    commitLabelBackground: surface,
    tagLabelColor: text,
    tagLabelBackground: surface,
    tagLabelBorder: series[0] ?? text,
  };
  for (let i = 0; i < 12; i++) vars[`pie${i + 1}`] = series[i % series.length] ?? text;
  for (let i = 0; i < 8; i++) {
    const colour = series[i % series.length] ?? text;
    vars[`git${i}`] = colour;
    vars[`gitInv${i}`] = colour;
    vars[`gitBranchLabel${i}`] = onSeries;
  }
  return vars;
}

// Diagrams render on a transparent container (see global.css), so they inherit
// the page background. These variables keep arrows, labels, and node text
// readable in each mode and use a pink/green accent palette rather
// than mermaid's stock blue. Colours are hex because mermaid's theming engine
// (khroma) cannot parse oklch().
// Mermaid's base theme reads `darkMode` when deriving every colour we don't set:
// with it off it lightens ER rows to near-white and darkens git branches to
// near-black, which is wrong on a dark page. Set it in both maps so the derived
// defaults always match the mode.
export type ThemeVariables = Record<string, string | boolean | Record<string, string>>;

// Deep hues that hold white text and read on the light page.
export const LIGHT_SERIES = [
  '#c24c66',
  '#2f7f78',
  '#b0661c',
  '#4c63b6',
  '#8a4fb0',
  '#2e8a4e',
  '#b5477f',
  '#5f6670',
] as const;

// Bright hues that hold dark text and read on the dark page.
export const DARK_SERIES = [
  '#5dc49b',
  '#db8ab0',
  '#e0b45c',
  '#7fa8f0',
  '#b996e6',
  '#6cc4d4',
  '#f08f7f',
  '#a3aab2',
] as const;

export const LIGHT_VARS: ThemeVariables = {
  darkMode: false,
  background: 'transparent',
  primaryColor: '#f3eef7',
  primaryBorderColor: '#c24c66',
  primaryTextColor: '#2b2e33',
  secondaryColor: '#e7f1ec',
  secondaryBorderColor: '#5d8682',
  tertiaryColor: '#f5f5f8',
  tertiaryBorderColor: '#5d8682',
  mainBkg: '#f3eef7',
  nodeBorder: '#c24c66',
  lineColor: '#566066',
  textColor: '#2b2e33',
  edgeLabelBackground: '#f5f5f8',
  clusterBkg: '#f0f0f4',
  clusterBorder: '#c24c66',
  titleColor: '#2b2e33',
  // Gantt: two clearly different section bands, a quiet grid, readable task text.
  sectionBkgColor: '#f5f5f8',
  altSectionBkgColor: '#ffffff',
  sectionBkgColor2: '#f5f5f8',
  gridColor: '#d5d8dc',
  taskBkgColor: '#f3eef7',
  taskBorderColor: '#c24c66',
  taskTextColor: '#2b2e33',
  taskTextLightColor: '#2b2e33',
  taskTextDarkColor: '#2b2e33',
  taskTextOutsideColor: '#2b2e33',
  // Gantt task states and markers: Mermaid's defaults are fixed colours (grey
  // done tasks, pure red critical tasks, navy markers), so match the palette.
  doneTaskBkgColor: '#e4e6ea',
  doneTaskBorderColor: '#9aa4ac',
  activeTaskBkgColor: '#e7f1ec',
  activeTaskBorderColor: '#2f7f78',
  critBkgColor: '#f8dcd6',
  critBorderColor: '#c0392b',
  excludeBkgColor: '#eceef1',
  todayLineColor: '#c24c66',
  vertLineColor: '#4c63b6',
  // Notes (sequence, state, class): a warm palette surface, not Mermaid's yellow.
  noteBkgColor: '#fdf1dc',
  noteBorderColor: '#b0661c',
  noteTextColor: '#2b2e33',
  // ER attribute rows: alternate two light surfaces.
  rowOdd: '#ffffff',
  rowEven: '#f5f5f8',
  attributeBackgroundColorOdd: '#ffffff',
  attributeBackgroundColorEven: '#f5f5f8',
  ...seriesColours(LIGHT_SERIES, { onSeries: '#ffffff', surface: '#ffffff', text: '#2b2e33' }),
  xyChart: { plotColorPalette: LIGHT_SERIES.join(', ') },
};

export const DARK_VARS: ThemeVariables = {
  darkMode: true,
  background: 'transparent',
  primaryColor: '#2b2f37',
  primaryBorderColor: '#5dc49b',
  primaryTextColor: '#d3d6db',
  secondaryColor: '#2f3a39',
  secondaryBorderColor: '#db8ab0',
  tertiaryColor: '#262b33',
  tertiaryBorderColor: '#5dc49b',
  mainBkg: '#2b2f37',
  nodeBorder: '#5dc49b',
  lineColor: '#9aa4ac',
  textColor: '#d3d6db',
  edgeLabelBackground: '#22262e',
  clusterBkg: '#262b33',
  clusterBorder: '#5dc49b',
  titleColor: '#d3d6db',
  // Gantt: Mermaid would derive a light-grey band and dim text here, so set
  // dark section bands, a subtle grid and the usual light text explicitly.
  sectionBkgColor: '#22262e',
  altSectionBkgColor: '#1b1e24',
  sectionBkgColor2: '#22262e',
  gridColor: '#3a4048',
  taskBkgColor: '#2b2f37',
  taskBorderColor: '#5dc49b',
  taskTextColor: '#d3d6db',
  taskTextLightColor: '#d3d6db',
  taskTextDarkColor: '#d3d6db',
  taskTextOutsideColor: '#d3d6db',
  // Gantt task states and markers: Mermaid's defaults are fixed light colours
  // (light grey done tasks and excluded days, pure red critical tasks) that hide
  // the light task text, so use dark surfaces with coloured borders.
  doneTaskBkgColor: '#3a4048',
  doneTaskBorderColor: '#9aa4ac',
  activeTaskBkgColor: '#2f3a39',
  activeTaskBorderColor: '#5dc49b',
  critBkgColor: '#4a2a2d',
  critBorderColor: '#f08f7f',
  excludeBkgColor: '#2b2f37',
  todayLineColor: '#f08f7f',
  vertLineColor: '#7fa8f0',
  // Notes (sequence, state, class): Mermaid's light yellow glares on the dark page.
  noteBkgColor: '#3b3424',
  noteBorderColor: '#e0b45c',
  noteTextColor: '#d3d6db',
  // ER attribute rows: Mermaid would lighten one row to near-white under the
  // light text, so alternate two dark surfaces instead.
  rowOdd: '#22262e',
  rowEven: '#2b2f37',
  attributeBackgroundColorOdd: '#22262e',
  attributeBackgroundColorEven: '#2b2f37',
  // Uniform dark section surface + light label so timeline/journey sections
  // match the other diagram nodes and never go light-on-light.
  ...sectionScale('#2b2f37', '#d3d6db'),
  ...seriesColours(DARK_SERIES, { onSeries: '#1b1e24', surface: '#1b1e24', text: '#d3d6db' }),
  xyChart: { plotColorPalette: DARK_SERIES.join(', ') },
};

// Space in pixels above and below subgraph titles ("Authoring"). Mermaid's
// default of 0 puts the title right on top of the first row of nodes; this
// is layout space, so it has to come from Mermaid rather than CSS.
export const SUBGRAPH_TITLE_MARGIN = { top: 4, bottom: 16 };

export function currentMode(): 'dark' | 'light' {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

// Serialize renders: mermaid.run() mutates the diagram nodes, so two
// overlapping calls (e.g. fast theme toggles) corrupt each other's input and
// throw "Syntax error in text". Only one render runs at a time; a request
// that arrives mid-render is coalesced and applied afterwards.
let rendering = false;
let pendingMode: 'dark' | 'light' | null = null;

async function renderMermaid(mode: 'dark' | 'light') {
  if (rendering) {
    pendingMode = mode;
    return;
  }
  rendering = true;
  const nodes = document.querySelectorAll<HTMLPreElement>('pre.mermaid');
  if (nodes.length) {
    // Restore each diagram's raw source before re-rendering so the toggle
    // can switch themes repeatedly without a page reload. Use textContent
    // (not innerHTML) so arrow syntax like `-->` is never HTML-parsed.
    nodes.forEach((el) => {
      el.removeAttribute('data-processed');
      el.textContent = el.getAttribute('data-diagram') || el.textContent || '';
    });
    try {
      // Loaded on demand so pages without diagrams never download the library.
      const { default: mermaid } = await import('mermaid');
      mermaid.initialize({
        startOnLoad: false,
        // Mermaid 12 made ELK and the `neo` look the defaults. Pin the
        // Mermaid 11 layout and look: the palette below was tuned for them,
        // and ELK is a separate chunk the page would otherwise download.
        layout: 'dagre',
        look: 'classic',
        // Mermaid 12 also wraps flowchart labels at 120px (was 200px) and
        // widens every node to at least 120px, which makes our diagrams
        // much taller and narrower. Keep the Mermaid 11 sizing.
        flowchart: {
          wrappingWidth: 200,
          minNodeWidth: 0,
          subGraphTitleMargin: SUBGRAPH_TITLE_MARGIN,
        },
        theme: 'base',
        fontFamily: FONT_FAMILY,
        // Medium-weight labels: the regular weight reads thin at diagram sizes,
        // especially light on dark. Set here, in the CSS Mermaid scopes to each
        // SVG, because Mermaid measures labels before the SVG reaches the page;
        // a page stylesheet would apply after measuring and clip the labels.
        // Mermaid 12 parses this as a stylesheet, so it needs selectors; it
        // scopes them to the diagram. <b>/<strong> labels stay bold.
        themeCSS: 'text, tspan, span, p { font-weight: 500; }',
        themeVariables: mode === 'dark' ? DARK_VARS : LIGHT_VARS,
      });
      await mermaid.run({ querySelector: 'pre.mermaid' });
    } catch {
      // A failed load or render leaves the source in place; the next toggle retries.
    }
  }
  rendering = false;
  if (pendingMode !== null && pendingMode !== mode) {
    const next = pendingMode;
    pendingMode = null;
    void renderMermaid(next);
  } else {
    pendingMode = null;
  }
}

let requestedMode = currentMode();
void renderMermaid(requestedMode);

// Re-render whenever data-theme changes, whatever changed it: the toggle (via
// ThemeProvider's `theme-change` listener), an OS theme change, or a bfcache
// restore. Watching the attribute rather than the event means one render per
// change, and none when the attribute is set to the mode already shown.
new MutationObserver(() => {
  const mode = currentMode();
  if (mode === requestedMode) return;
  requestedMode = mode;
  void renderMermaid(mode);
}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
