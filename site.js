const root = document.documentElement;
const language = document.querySelector('#language');
const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
const covers = document.querySelectorAll('.landscapes img');
const slides = [...covers, document.querySelector('[data-slide="3"] img')];
const choices = document.querySelectorAll('.choices button');
const viewer = document.querySelector('dialog');
const artwork = viewer.querySelector('img');
const songs = viewer.querySelectorAll('[data-song]');
const landscapes = [...songs].map(song => Number(song.dataset.song));
const allSlides = slides.map((_, index) => index);
let selected = 0;
let slide = 0;
let gallery = allSlides;

function selectCover(index) {
  selected = index;
  choices.forEach((button, i) => {
    button.setAttribute('aria-pressed', i === index);
    covers[i].classList.toggle('current', i === index);
  });
  document.querySelector('#view span').textContent = choices[index].getAttribute('aria-label');
}

function setLanguage(english) {
  root.lang = english ? 'en' : 'zh-CN';
  document.title = english ? 'Han Wang · Experimental Particle Physics' : '王涵 Han Wang · 实验粒子物理';
  for (const element of document.querySelectorAll('[data-en]')) {
    element.dataset.zh ??= element.innerHTML;
    element.innerHTML = english ? element.dataset.en : element.dataset.zh;
  }
  for (const element of document.querySelectorAll('[data-label], [data-alt]')) {
    const attr = element.dataset.label ? 'aria-label' : 'alt';
    element.dataset.original ??= element.getAttribute(attr);
    element.setAttribute(attr, english ? element.dataset.label || element.dataset.alt : element.dataset.original);
  }
  selectCover(selected);
}

const url = new URL(location.href);
setLanguage(url.searchParams.get('lang') === 'en');
language.onclick = () => {
  const english = root.lang !== 'en';
  setLanguage(english);
  const updated = new URL(location.href);
  if (english) updated.searchParams.set('lang', 'en');
  else updated.searchParams.delete('lang');
  history.replaceState(null, '', updated);
};

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !language.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function highlight() {
  for (const link of nav.children) {
    if (link.hash === (location.hash || '#home')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
highlight();
window.addEventListener('hashchange', highlight);

function show(index, sequence = allSlides) {
  gallery = sequence;
  slide = index;
  artwork.src = slides[slide].src;
  artwork.alt = choices[slide]?.getAttribute('aria-label') || (root.lang === 'en' ? 'Particle tracks' : '粒子径迹');
  viewer.querySelector('strong').textContent = artwork.alt;
  for (const song of songs) song.hidden = Number(song.dataset.song) !== slide;
  if (!viewer.open) viewer.showModal();
}
function move(step) {
  const index = (gallery.indexOf(slide) + step + gallery.length) % gallery.length;
  show(gallery[index], gallery);
}
choices.forEach((button, index) => button.onclick = () => selectCover(index));
document.querySelector('#view').onclick = () => show(selected);
for (const button of document.querySelectorAll('[data-slide]')) {
  button.onclick = () => show(Number(button.dataset.slide), button.closest('#beyond') ? landscapes : allSlides);
}
document.querySelector('#previous').onclick = () => move(-1);
document.querySelector('#next').onclick = () => move(1);
document.querySelector('#close').onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target === viewer) viewer.close();
};
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') move(-1);
  if (event.key === 'ArrowRight') move(1);
};
