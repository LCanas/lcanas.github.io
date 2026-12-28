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
