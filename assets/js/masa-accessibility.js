/* M.A.S.A. main portal accessibility hardening.
   Give form controls and icon-only actions reliable accessible names. */
(() => {
  'use strict';

  const humanize = (value) => String(value || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const hasName = (element) =>
    (element.getAttribute('aria-label') || '').trim() ||
    (element.getAttribute('aria-labelledby') || '').trim();

  const enhanceControls = (root) => {
    const controls = [];
    if (root.matches?.('input, select, textarea')) controls.push(root);
    controls.push(...(root.querySelectorAll?.(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]), select, textarea'
    ) || []));

    controls.forEach((control, index) => {
      if ((control.labels && control.labels.length) || hasName(control)) return;

      const field = control.closest('.field');
      const visibleLabel = field && field.querySelector('label');
      if (visibleLabel) {
        if (!control.id) control.id = 'masa-control-' + (index + 1);
        if (!visibleLabel.htmlFor || visibleLabel.htmlFor === control.id) {
          visibleLabel.htmlFor = control.id;
          return;
        }
      }

      const card = control.closest('.card, section');
      const heading = card && card.querySelector('h3, h2, h1');
      const identifier = humanize(control.id || control.name || control.getAttribute('placeholder'));
      const kind = control.type === 'file' ? ' file upload' :
        control.tagName === 'SELECT' ? ' selection' :
        control.tagName === 'TEXTAREA' ? ' text area' : ' input';
      const fallback = [heading && heading.textContent.trim(), identifier].filter(Boolean).join(' — ');
      control.setAttribute('aria-label', (fallback || 'Form') + kind);
    });
  };

  const enhanceButtons = (root) => {
    const buttons = [];
    if (root.matches?.('button')) buttons.push(root);
    buttons.push(...(root.querySelectorAll?.('button') || []));

    buttons.forEach((button) => {
      if (hasName(button)) return;
      const visibleText = (button.innerText || button.textContent || '').replace(/\s+/g, ' ').trim();
      if (visibleText && !/^[↑↓×✕⌕＋↻⌖⋯⋮]+$/.test(visibleText)) return;

      let name = button.getAttribute('title') || button.getAttribute('data-label') || '';
      if (!name && button.hasAttribute('data-up')) name = 'Move item up';
      if (!name && button.hasAttribute('data-down')) name = 'Move item down';
      if (!name && button.hasAttribute('data-remove')) name = 'Remove item';
      if (!name && button.hasAttribute('data-zoom')) name = 'Zoom to item';
      if (!name) {
        const labels = {
          '↑': 'Move item up',
          '↓': 'Move item down',
          '×': 'Remove item',
          '✕': 'Close',
          '⌕': 'Search network',
          '＋': 'Add item',
          '↻': 'Refresh data',
          '⌖': 'Locate on map',
          '⋯': 'More actions',
          '⋮': 'More actions'
        };
        name = labels[visibleText];
      }
      if (!name) name = humanize(button.id || button.name);
      if (name) button.setAttribute('aria-label', name);
    });
  };

  const enhance = (root = document) => {
    enhanceControls(root);
    enhanceButtons(root);
    root.querySelectorAll?.('[tabindex]').forEach((element) => {
      const value = Number(element.getAttribute('tabindex'));
      if (Number.isFinite(value) && value > 0) element.setAttribute('tabindex', '0');
    });
  };

  const start = () => {
    enhance(document);
    if ('MutationObserver' in window && document.body) {
      const observer = new MutationObserver((records) => {
        records.forEach((record) => record.addedNodes.forEach((node) => {
          if (node.nodeType === 1) enhance(node);
        }));
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
