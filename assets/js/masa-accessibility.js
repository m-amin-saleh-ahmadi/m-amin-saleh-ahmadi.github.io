/* M.A.S.A. main portal accessibility hardening.
   Associate visible field labels with controls and name remaining controls for assistive technology. */
(() => {
  'use strict';

  const humanize = (value) => String(value || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const enhance = () => {
    const controls = document.querySelectorAll(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]), select, textarea'
    );

    controls.forEach((control, index) => {
      if (control.labels && control.labels.length) return;
      if (control.hasAttribute('aria-label') && control.getAttribute('aria-label').trim()) return;
      if (control.hasAttribute('aria-labelledby')) return;

      const field = control.closest('.field');
      const visibleLabel = field && field.querySelector('label');
      if (visibleLabel) {
        if (!control.id) control.id = 'masa-control-' + (index + 1);
        if (!visibleLabel.htmlFor) {
          visibleLabel.htmlFor = control.id;
          return;
        }
        if (visibleLabel.htmlFor === control.id) return;
      }

      const card = control.closest('.card, section');
      const heading = card && card.querySelector('h3, h2, h1');
      const identifier = humanize(control.id || control.name || control.getAttribute('placeholder'));
      const kind = control.type === 'file' ? ' file upload' :
        control.tagName === 'SELECT' ? ' selection' :
        control.tagName === 'TEXTAREA' ? ' text area' : ' input';
      const fallback = [heading && heading.textContent.trim(), identifier]
        .filter(Boolean)
        .join(' — ');
      control.setAttribute('aria-label', (fallback || 'Form' + kind) + (fallback ? kind : ''));
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhance, { once: true });
  } else {
    enhance();
  }
})();
