// UI Forge site behavior. Progressive enhancement: every page works without this file.
(function () {
  // State bench: switch demos and drive their state from outside the iframe.
  const bench = document.querySelector('[data-bench]');
  if (bench) {
    const frame = bench.querySelector('iframe');
    const stage = bench.querySelector('.stage-frame');
    const stateList = bench.querySelector('.state-list');
    const note = bench.querySelector('[data-note]');
    const whereDemo = bench.querySelector('[data-where-demo]');
    const whereState = bench.querySelector('[data-where-state]');
    const openLink = bench.querySelector('[data-open]');
    const cardLink = bench.querySelector('[data-card]');
    const demos = JSON.parse(bench.querySelector('script[type="application/json"]').textContent);
    let demo = demos[0];
    let states = [];
    let current = null;

    function renderStates() {
      stateList.innerHTML = '';
      for (const s of states) {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.state = s.id;
        b.setAttribute('aria-pressed', String(s.id === current));
        b.innerHTML = '<span class="tick" aria-hidden="true"></span>';
        b.append(document.createTextNode(s.label));
        li.append(b);
        stateList.append(li);
      }
    }

    function setState(id, fromFrame) {
      current = id;
      const s = states.find((x) => x.id === id);
      stateList.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.state === id)));
      if (s) {
        note.textContent = s.note;
        whereState.textContent = s.label;
      }
      stage.dataset.viewport = id === 'mobile' ? 'mobile' : 'desktop';
      openLink.href = `${demo.href}?state=${encodeURIComponent(id)}`;
      if (!fromFrame) frame.contentWindow.postMessage({ type: 'ui-forge-set-state', state: id }, location.origin);
    }

    function loadDemo(d) {
      demo = d;
      current = null;
      bench.querySelectorAll('.demo-picker button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.demo === d.id)));
      whereDemo.textContent = d.title;
      cardLink.href = d.card;
      cardLink.textContent = `Read the ${d.patternTitle} card`;
      frame.title = `${d.title} demo`;
      frame.src = `${d.href}?embed=1`;
    }

    window.addEventListener('message', (e) => {
      if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
      if (!e.data || e.data.type !== 'ui-forge-demo-state') return;
      if (e.data.states && (!states.length || current === null)) {
        states = e.data.states;
        current = e.data.state;
        renderStates();
      }
      setState(e.data.state, true);
    });

    stateList.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-state]');
      if (b) setState(b.dataset.state, false);
    });
    bench.querySelector('.demo-picker').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-demo]');
      if (!b) return;
      const d = demos.find((x) => x.id === b.dataset.demo);
      if (d && d !== demo) { states = []; loadDemo(d); }
    });

    loadDemo(demo);
  }

  // Install tabs: WAI-ARIA tabs pattern with arrow keys, Home, and End.
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    list.addEventListener('click', (e) => {
      const t = e.target.closest('[role="tab"]');
      if (t) select(t, false);
    });
    list.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const vertical = getComputedStyle(list).flexDirection === 'column';
      const next = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: vertical ? 1 : 0, ArrowUp: vertical ? -1 : 0 }[e.key];
      if (next) { e.preventDefault(); select(tabs[(i + next + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });

  // Copy buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const target = document.getElementById(btn.dataset.copy);
    const status = document.getElementById(btn.dataset.status);
    btn.hidden = !navigator.clipboard;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(target.textContent);
        status.textContent = 'Copied';
      } catch {
        status.textContent = 'Copy failed. Select the text and copy it manually.';
      }
      clearTimeout(btn._t);
      btn._t = setTimeout(() => (status.textContent = ''), 5000);
    });
  });
})();
