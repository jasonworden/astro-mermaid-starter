/**
 * `<site-menu>` collapses the header's site nav behind a menu button on
 * narrow screens. Without JavaScript the button stays hidden and the nav
 * shows as a row of links, so navigation never depends on this script.
 *
 * Expected markup: a `button[aria-controls]` (starting `hidden`) and the
 * element it names. On upgrade the button is shown, `data-enhanced` is set
 * (CSS hides the nav below `lg` until `data-open` is set too), and the button
 * toggles `aria-expanded` and `data-open`. Escape closes the menu and returns
 * focus to the button.
 */
class SiteMenu extends HTMLElement {
  #button: HTMLButtonElement | null = null;
  #onClick = () => this.#setOpen(!this.hasAttribute('data-open'));
  #onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.hasAttribute('data-open')) {
      this.#setOpen(false);
      this.#button?.focus();
    }
  };

  connectedCallback() {
    // Wait a microtask so the children exist when this element is upgraded
    // while the page (or innerHTML) is still being parsed.
    queueMicrotask(() => this.#enhance());
  }

  #enhance() {
    if (!this.isConnected) return;
    this.#button = this.querySelector<HTMLButtonElement>('button[aria-controls]');
    if (!this.#button) {
      console.warn('Site Menu: No button[aria-controls] found');
      return;
    }
    this.#button.hidden = false;
    this.#button.setAttribute('aria-expanded', 'false');
    this.setAttribute('data-enhanced', '');
    this.#button.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKeydown);
  }

  disconnectedCallback() {
    this.#button?.removeEventListener('click', this.#onClick);
    this.removeEventListener('keydown', this.#onKeydown);
    this.#button = null;
  }

  #setOpen(open: boolean) {
    this.toggleAttribute('data-open', open);
    this.#button?.setAttribute('aria-expanded', String(open));
  }
}

customElements.define('site-menu', SiteMenu);
