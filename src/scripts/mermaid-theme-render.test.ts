import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    run: vi.fn().mockResolvedValue(undefined),
  },
}));

// Separate from mermaid-theme.test.ts: importing the module registers a
// theme-change listener, so each test here loads its own copy and removes it.
describe('diagram rendering', () => {
  let addListener: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.resetModules();
    addListener = vi.spyOn(document, 'addEventListener');
  });

  afterEach(() => {
    for (const [type, listener] of addListener.mock.calls) {
      document.removeEventListener(type as string, listener as EventListener);
    }
    addListener.mockRestore();
    document.body.replaceChildren();
    vi.clearAllMocks();
  });

  async function loadMermaid() {
    const { default: mermaid } = await import('mermaid');
    return vi.mocked(mermaid);
  }

  it('does not initialize mermaid on a page without diagrams', async () => {
    await import('./mermaid-theme');
    await new Promise((resolve) => setTimeout(resolve));
    expect((await loadMermaid()).initialize).not.toHaveBeenCalled();
  });

  it('renders diagrams and re-renders them on theme change', async () => {
    document.body.innerHTML = '<pre class="mermaid" data-diagram="graph TD">graph TD</pre>';
    const { DARK_VARS, LIGHT_VARS } = await import('./mermaid-theme');
    const mermaid = await loadMermaid();
    await vi.waitFor(() => expect(mermaid.run).toHaveBeenCalledTimes(1));
    expect(mermaid.initialize).toHaveBeenLastCalledWith(
      expect.objectContaining({ themeVariables: LIGHT_VARS }),
    );

    document.dispatchEvent(new CustomEvent('theme-change', { detail: { theme: 'dark' } }));
    await vi.waitFor(() => expect(mermaid.run).toHaveBeenCalledTimes(2));
    expect(mermaid.initialize).toHaveBeenLastCalledWith(
      expect.objectContaining({ themeVariables: DARK_VARS }),
    );
  });

  it('leaves room below subgraph titles so they read as headers', async () => {
    document.body.innerHTML = '<pre class="mermaid" data-diagram="graph TD">graph TD</pre>';
    const { SUBGRAPH_TITLE_MARGIN } = await import('./mermaid-theme');
    const mermaid = await loadMermaid();
    await vi.waitFor(() => expect(mermaid.run).toHaveBeenCalledTimes(1));
    expect(SUBGRAPH_TITLE_MARGIN.bottom).toBeGreaterThan(0);
    expect(mermaid.initialize).toHaveBeenLastCalledWith(
      expect.objectContaining({
        flowchart: expect.objectContaining({ subGraphTitleMargin: SUBGRAPH_TITLE_MARGIN }),
      }),
    );
  });

  it('pins the Mermaid 11 layout, look and label sizing', async () => {
    document.body.innerHTML = '<pre class="mermaid" data-diagram="graph TD">graph TD</pre>';
    await import('./mermaid-theme');
    const mermaid = await loadMermaid();
    await vi.waitFor(() => expect(mermaid.run).toHaveBeenCalledTimes(1));
    expect(mermaid.initialize).toHaveBeenLastCalledWith(
      expect.objectContaining({
        layout: 'dagre',
        look: 'classic',
        theme: 'base',
        flowchart: expect.objectContaining({ wrappingWidth: 200, minNodeWidth: 0 }),
      }),
    );
  });
});
