import { boot } from './boot.js';
boot();
const f = document.querySelector('[data-help-form]');
f?.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = [...f.querySelectorAll('[required]')].find((i) => !i.checkValidity());
  f.querySelectorAll('[required]').forEach((i) => i.toggleAttribute('aria-invalid', !i.checkValidity()));
  const note = f.querySelector('[data-help-note]');
  if (bad) { note.textContent = bad.type === 'email' ? 'That email looks incomplete.' : 'Please fill in your name, email and message.'; bad.focus(); return; }
  note.textContent = 'Thanks. We’ll reply to your email within one business day.';
  f.querySelector('button').textContent = 'Sent';
  f.querySelector('button').disabled = true;
});
