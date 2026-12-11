import { beforeEach, describe, expect, it } from 'vitest';

import './site-menu';

const menu = () => document.querySelector('site-menu')!;
const button = () => document.querySelector<HTMLButtonElement>('site-menu button')!;

beforeEach(async () => {
  document.body.innerHTML = `
    <site-menu>
      <button type="button" aria-controls="site-nav" hidden>Menu</button>
      <nav id="site-nav" aria-label="Site"><a href="/">Home</a></nav>
    </site-menu>
  `;
  await Promise.resolve();
});

describe('SiteMenu', () => {
  it('is registered as a custom element', () => {
    expect(customElements.get('site-menu')).toBeDefined();
  });

  it('shows the button, collapsed, once upgraded', () => {
    expect(button().hidden).toBe(false);
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(menu().hasAttribute('data-enhanced')).toBe(true);
    expect(menu().hasAttribute('data-open')).toBe(false);
  });

  it('opens and closes on click', () => {
    button().click();
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(menu().hasAttribute('data-open')).toBe(true);

    button().click();
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(menu().hasAttribute('data-open')).toBe(false);
  });

  it('closes on Escape and returns focus to the button', () => {
    button().click();
    const link = document.querySelector<HTMLAnchorElement>('site-menu a')!;
    link.focus();
    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(menu().hasAttribute('data-open')).toBe(false);
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button());
  });

  it('ignores Escape while closed', () => {
    menu().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.activeElement).not.toBe(button());
  });
});
