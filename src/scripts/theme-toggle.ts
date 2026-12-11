const rootInDarkMode = () => document.documentElement.getAttribute('data-theme') === 'dark';

class ThemeToggle extends HTMLElement {
  #clickHandler: (() => void) | null = null;
  // Keeps aria-checked in sync with data-theme, however the theme changed
  // (this toggle, an OS theme change, or a bfcache restore).
  #themeObserver: MutationObserver | null = null;

  connectedCallback() {
    queueMicrotask(() => {
      const button = this.querySelector<HTMLButtonElement>('button');

      if (button) {
        button.setAttribute('role', 'switch');
        button.setAttribute('aria-checked', String(rootInDarkMode()));
        this.#themeObserver = new MutationObserver(() => {
          button.setAttribute('aria-checked', String(rootInDarkMode()));
        });
        this.#themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme'],
        });

        this.#clickHandler = () => {
          const themeChangeEvent = new CustomEvent('theme-change', {
            detail: {
              theme: rootInDarkMode() ? 'light' : 'dark',
            },
          });
          document.dispatchEvent(themeChangeEvent);
        };
        button.addEventListener('click', this.#clickHandler);
      } else {
        console.warn('Theme Toggle: No button found');
      }
    });
  }

  disconnectedCallback() {
    this.#themeObserver?.disconnect();
    this.#themeObserver = null;
    const button = this.querySelector<HTMLButtonElement>('button');
    if (button && this.#clickHandler) {
      button.removeEventListener('click', this.#clickHandler);
      this.#clickHandler = null;
    }
  }
}

customElements.define('theme-toggle', ThemeToggle);
