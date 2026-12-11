const rootInDarkMode = () => document.documentElement.getAttribute('data-theme') === 'dark';

class ThemeToggle extends HTMLElement {
  #clickHandler: (() => void) | null = null;

  connectedCallback() {
    queueMicrotask(() => {
      const button = this.querySelector<HTMLButtonElement>('button');

      if (button) {
        button.setAttribute('role', 'switch');
        button.setAttribute('aria-checked', String(rootInDarkMode()));

        this.#clickHandler = () => {
          const themeChangeEvent = new CustomEvent('theme-change', {
            detail: {
              theme: rootInDarkMode() ? 'light' : 'dark',
            },
          });
          document.dispatchEvent(themeChangeEvent);
          button.setAttribute('aria-checked', String(rootInDarkMode()));
        };
        button.addEventListener('click', this.#clickHandler);
      } else {
        console.warn('Theme Toggle: No button found');
      }
    });
  }

  disconnectedCallback() {
    const button = this.querySelector<HTMLButtonElement>('button');
    if (button && this.#clickHandler) {
      button.removeEventListener('click', this.#clickHandler);
      this.#clickHandler = null;
    }
  }
}

customElements.define('theme-toggle', ThemeToggle);
