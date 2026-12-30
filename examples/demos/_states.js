// Shared state switcher for UI Forge demos.
// Reads ?state= from the URL, renders the radio group in .state-bar, and calls window.renderState(name).
// Each demo defines window.DEMO_STATES = [{ id, label, note }] and window.renderState.
// ?embed=1 hides the bar so the site can drive states from outside the iframe.
(function () {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const embedded = params.has('embed');
  if (embedded) root.dataset.embed = '';

  // Focus that never steals focus from the page that embeds this demo.
  window.demoFocus = function (el) {
    document.querySelectorAll('[data-demo-focus]').forEach((n) => n.removeAttribute('data-demo-focus'));
    if (!el) return;
    if (embedded) {
      el.setAttribute('data-demo-focus', '');
      el.addEventListener('blur', () => el.removeAttribute('data-demo-focus'), { once: true });
    } else {
      el.focus({ preventScroll: true });
    }
  };

  const bar = document.querySelector('.state-bar');
  const states = window.DEMO_STATES || [];
  if (!bar || !states.length || typeof window.renderState !== 'function') return;

  const requested = params.get('state');
  let current = states.some((s) => s.id === requested) ? requested : states[0].id;

  const fieldset = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = 'Preview state';
  fieldset.append(legend);
  for (const s of states) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'demo-state';
    input.value = s.id;
    input.checked = s.id === current;
    const span = document.createElement('span');
    span.textContent = s.label;
    label.append(input, span);
    fieldset.append(label);
  }
  const note = document.createElement('p');
  note.className = 'state-note';
  note.setAttribute('aria-live', 'polite');
  bar.append(fieldset, note);

  function apply(id, updateUrl) {
    current = id;
    const s = states.find((x) => x.id === id);
    note.textContent = s.note || '';
    const input = fieldset.querySelector(`input[value="${id}"]`);
    if (input) input.checked = true;
    root.dataset.state = id;
    document.querySelectorAll('[data-demo-focus]').forEach((n) => n.removeAttribute('data-demo-focus'));
    window.renderState(id);
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('state', id);
      history.replaceState(null, '', url);
    }
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'ui-forge-demo-state', state: id, states: states.map(({ id, label, note }) => ({ id, label, note })) }, location.origin);
    }
  }

  fieldset.addEventListener('change', (e) => {
    if (e.target.name === 'demo-state') apply(e.target.value, true);
  });

  // The site drives the state from outside the iframe. Only same-origin parents are accepted.
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin) return;
    if (e.data && e.data.type === 'ui-forge-set-state' && states.some((s) => s.id === e.data.state)) apply(e.data.state, false);
  });

  apply(current, false);
})();
