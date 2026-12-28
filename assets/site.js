/* Menu on small screens */
const side = document.querySelector('.side');
const menu = side.querySelector('button');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', side.classList.toggle('open')));

/* Videos: the player loads only when someone presses play */
document.querySelectorAll('button.video').forEach(b => b.addEventListener('click', () => {
  const box = document.createElement('div');
  box.className = 'video';
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1`;
  f.title = b.getAttribute('aria-label');
  f.allow = 'autoplay; fullscreen; picture-in-picture';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  box.append(f);
  b.replaceWith(box);
}));

/* Figures open larger when pressed */
document.querySelectorAll('a.zoom').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const d = document.createElement('dialog'), i = a.querySelector('img').cloneNode(), b = document.createElement('button');
  b.className = 'btn'; b.type = 'button'; b.textContent = 'Close';
  b.addEventListener('click', () => d.close());
  d.addEventListener('click', x => { if (x.target === d) d.close(); });
  d.addEventListener('close', () => d.remove());
  d.append(i, b); document.body.append(d); d.showModal();
}));

/* A link to part of a closed section opens it */
const reveal = () => {
  const t = location.hash && document.getElementById(location.hash.slice(1)), d = t && t.closest('details');
  if (d) { d.open = true; t.scrollIntoView(); }
};
addEventListener('hashchange', reveal);
reveal();
