/* Menu on small screens */
const side = document.querySelector('.side');
const menu = side.querySelector('button');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', side.classList.toggle('open')));

/* Videos open in a large player, which loads only when someone presses play */
document.querySelectorAll('button.video').forEach(b => b.addEventListener('click', () => {
  const d = document.createElement('dialog'), f = document.createElement('iframe'), x = document.createElement('button');
  d.className = 'player';
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1`;
  f.title = b.getAttribute('aria-label');
  f.allow = 'autoplay; fullscreen; picture-in-picture';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  x.className = 'btn'; x.type = 'button'; x.textContent = 'Close';
  x.addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => d.remove());
  d.append(f, x); document.body.append(d); d.showModal();
}));

/* Project figures open larger when pressed */
document.querySelectorAll('.pic img:not(.pub img)').forEach(i => {
  i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', `Enlarge: ${i.alt}`);
  const open = () => {
    const d = document.createElement('dialog'), big = document.createElement('img'), x = document.createElement('button');
    d.className = 'zoom'; big.src = i.src; big.alt = i.alt; big.style.height = `${Math.min(i.naturalHeight * 1.4, innerHeight * .8)}px`;
    x.className = 'btn'; x.type = 'button'; x.textContent = 'Close';
    x.addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { d.remove(); i.focus(); });
    d.append(big, x); document.body.append(d); d.showModal();
  };
  i.addEventListener('click', open);
  i.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});

/* A link to part of a closed section opens it */
const reveal = () => {
  const t = location.hash && document.getElementById(location.hash.slice(1)), d = t && t.closest('details');
  if (d) { d.open = true; t.scrollIntoView(); }
};
addEventListener('hashchange', reveal);
reveal();
