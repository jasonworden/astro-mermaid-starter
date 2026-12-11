import { beforeEach, describe, expect, it } from 'vitest';

import './theme-toggle';

beforeEach(() => {
  document.documentElement.removeAttribute('data-theme');
  document.body.innerHTML = `
    <theme-toggle>
      <button type="button"></button>
    </theme-toggle>
  `;
});

describe('ThemeToggle', () => {
  it('is registered as a custom element', () => {
    expect(customElements.get('theme-toggle')).toBeDefined();
  });

  it('sets role=switch on the button', () => {
    const button = document.querySelector<HTMLButtonElement>('theme-toggle button')!;
    expect(button.getAttribute('role')).toBe('switch');
  });

  it('sets aria-checked to false in light mode', () => {
    const button = document.querySelector<HTMLButtonElement>('theme-toggle button')!;
    expect(button.getAttribute('aria-checked')).toBe('false');
  });

  it('sets aria-checked to true in dark mode', async () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.body.innerHTML = `
      <theme-toggle>
        <button type="button"></button>
      </theme-toggle>
    `;
    await Promise.resolve();
    const button = document.querySelector<HTMLButtonElement>('theme-toggle button')!;
    expect(button.getAttribute('aria-checked')).toBe('true');
  });

  it('dispatches theme-change event on click', () => {
    const events: CustomEvent[] = [];
    document.addEventListener('theme-change', (e) => events.push(e as CustomEvent));

    document.querySelector<HTMLButtonElement>('theme-toggle button')!.click();

    expect(events).toHaveLength(1);
    expect(events[0]!.detail.theme).toMatch(/^(light|dark)$/);
  });
});
