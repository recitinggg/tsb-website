// What the pages do beyond showing themselves: the phone menu, "open now" on the branches,
// the order button that follows you down a phone, the one line that fills in as you scroll,
// and sending the catering request. Every page reads fully with this file missing.
(() => {
  const doc = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- The phone menu ----
  const toggle = document.querySelector('.nav__toggle');
  const sheet = document.getElementById('menu');
  if (toggle && sheet) {
    const set = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      doc.style.overflow = open ? 'hidden' : '';
      if (open) {
        sheet.hidden = false;
        requestAnimationFrame(() => sheet.classList.add('is-open'));
      } else {
        sheet.classList.remove('is-open');
        setTimeout(() => { if (toggle.getAttribute('aria-expanded') === 'false') sheet.hidden = true; }, 200);
      }
    };
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
    sheet.addEventListener('click', (event) => { if (event.target.closest('a')) set(false); });
    addEventListener('keydown', (event) => { if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { set(false); toggle.focus(); } });
    matchMedia('(min-width: 900px)').addEventListener('change', (event) => { if (event.matches) set(false); });
  }

  // ---- Open now ----
  // A branch says its hours as "7-3" (opens at 7, closes at 3 the next morning), in Dubai time.
  const dubaiHour = () => { const d = new Date(Date.now() + 4 * 3600e3); return d.getUTCHours() + d.getUTCMinutes() / 60; };
  const sayHour = (h) => (h % 12 || 12) + (h < 12 ? 'am' : 'pm');
  const tell = () => {
    document.querySelectorAll('[data-open]').forEach((el) => {
      const [from, to] = el.dataset.open.split('-').map(Number);
      const now = dubaiHour();
      const open = from < to ? now >= from && now < to : now >= from || now < to;
      el.classList.toggle('is-shut', !open);
      el.querySelector('[data-say]').textContent = open ? `Open now · until ${sayHour(to)}` : `Closed · opens ${sayHour(from)}`;
    });
  };
  if (document.querySelector('[data-open]')) { tell(); setInterval(tell, 60e3); }

  // ---- The order button at the bottom of a phone ----
  // It waits until the page's own first button has scrolled away, so the same button is never on screen twice.
  const bar = document.querySelector('.bar');
  const first = document.querySelector('[data-first-action]');
  if (bar && first && 'IntersectionObserver' in window) {
    document.body.classList.add('has-bar');
    new IntersectionObserver(([entry]) => {
      bar.classList.toggle('is-up', !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }).observe(first);
  }

  // ---- The line set large: its words fill in as it crosses the screen ----
  const say = document.querySelector('.say[data-fill]');
  if (say && !still) {
    const words = [];
    const split = (node, red) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const made = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part.trim()) { made.append(part); return; }
            const span = document.createElement('span');
            span.className = red ? 'w red' : 'w';
            span.textContent = part;
            words.push(span);
            made.append(span);
          });
          child.replaceWith(made);
        } else if (child.nodeType === 1) split(child, red || child.tagName === 'EM');
      });
    };
    split(say, false);
    let queued = false;
    const paint = () => {
      queued = false;
      const box = say.getBoundingClientRect();
      const h = innerHeight;
      // 0 when the line's top reaches the lower part of the screen, 1 when its middle has reached the middle.
      const p = Math.min(1, Math.max(0, (h * 0.9 - box.top) / (h * 0.5 + box.height * 0.5)));
      const soft = 3;
      words.forEach((word, i) => word.style.setProperty('--on', Math.min(1, Math.max(0, (p * (words.length + soft) - i) / soft)).toFixed(3)));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    paint();
  }

  // ---- The catering request ----
  const form = document.getElementById('cateringForm');
  if (form) {
    const note = form.querySelector('.send__note');
    const button = form.querySelector('button[type="submit"]');
    const usual = note.textContent;
    const tellNote = (text, kind) => { note.textContent = text; note.className = 'send__note' + (kind ? ` is-${kind}` : ''); };
    form.addEventListener('input', (event) => {
      event.target.removeAttribute('aria-invalid');
      if (event.target.type === 'radio') form.querySelector('.choices').classList.remove('is-missing');
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      let firstBad = null;
      let empty = 0;
      form.querySelectorAll('[required]').forEach((field) => {
        const blank = field.type === 'radio' ? !form.querySelector(`input[name="${field.name}"]:checked`) : !field.value.trim();
        const missing = blank || (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(field.value.trim()));
        if (blank) empty += 1;
        if (field.type === 'radio') form.querySelector('.choices').classList.toggle('is-missing', missing);
        else field.setAttribute('aria-invalid', String(missing));
        if (missing && !firstBad) firstBad = field;
      });
      if (firstBad) {
        tellNote(empty ? 'Please fill in the fields marked *.' : 'That email address doesn’t look right. Please check it.', 'bad');
        firstBad.focus({ preventScroll: true });
        firstBad.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
        return;
      }
      button.disabled = true;
      button.textContent = 'Sending…';
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (res.ok) {
          form.reset();
          tellNote('Thanks! Your catering request has been sent. We’ll get back to you within one working day.', 'good');
          button.textContent = 'Sent ✓';
          return;
        }
        const data = await res.json().catch(() => ({}));
        tellNote((data.errors && data.errors[0] && data.errors[0].message) || 'Something went wrong. Please email info@thesandwichbox.com instead.', 'bad');
      } catch {
        tellNote('We could not send it (no connection). Please try again, or email info@thesandwichbox.com.', 'bad');
      }
      button.disabled = false;
      button.textContent = 'Send request';
      if (!note.textContent) tellNote(usual);
    });
  }
})();
