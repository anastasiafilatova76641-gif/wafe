const root = document.documentElement;
const motion = document.getElementById('motion');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
let revealObserver;
const reveals = [...document.querySelectorAll('.reveal')];

function updateMotion() {
  const animate = !reduced.matches && !paused;
  root.classList.toggle('motion',animate);
  motion.hidden = reduced.matches;
  motion.textContent = animate ? 'Остановить анимацию' : 'Включить анимацию';
  if (revealObserver) revealObserver.disconnect();
  for (const item of reveals) item.classList.remove('waiting');
  if (!animate || !('IntersectionObserver' in window)) return;
  revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('waiting');
      revealObserver.unobserve(entry.target);
    }
  },{threshold:0.065});
  for (const item of reveals) {
    if (item.getBoundingClientRect().top <= innerHeight + 10) continue;
    item.classList.add('waiting');
    revealObserver.observe(item);
  }
}
motion.addEventListener('click',() => { paused = !paused; updateMotion(); });
reduced.addEventListener('change',updateMotion);
updateMotion();

const tabs = document.getElementById('element-tabs');
const panels = [...document.querySelectorAll('.element-panel')];
const entries = panels.map(panel => {
  const button = document.createElement('button');
  button.type = 'button';
  button.role = 'tab';
  button.id = 'tab-' + panel.id;
  button.textContent = panel.dataset.element;
  button.setAttribute('aria-controls',panel.id);
  panel.setAttribute('role','tabpanel');
  panel.setAttribute('aria-labelledby',button.id);
  panel.tabIndex = 0;
  tabs.append(button);
  return {button,panel};
});
function activateElement(index,focus = false) {
  entries.forEach(({button,panel},i) => {
    const selected = index === i;
    button.tabIndex = selected ? 0 : -1;
    button.setAttribute('aria-selected',String(selected));
    panel.hidden = !selected;
  });
  if (focus) entries[index].button.focus();
}
entries.forEach(({button},index) => {
  button.addEventListener('click',() => activateElement(index));
  button.addEventListener('keydown',event => {
    const last = entries.length - 1;
    const next = {Home:0,End:last,ArrowLeft:index === 0 ? last : index-1,ArrowRight:index === last ? 0 : index+1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activateElement(next,true);
  });
});
tabs.setAttribute('role','tablist');
tabs.hidden = false;
const initial = entries.findIndex(({panel}) => '#' + panel.id === location.hash);
activateElement(initial < 0 ? 0 : initial);

const progress = document.getElementById('progress');
const chapterLinks = [...document.querySelectorAll('.chapter-links a')];
const chapters = chapterLinks.map(link => document.querySelector(link.hash));
let queued = false;
function updateScroll() {
  const maximum = root.scrollHeight - innerHeight;
  progress.style.transform = 'scaleX(' + (maximum > 0 ? Math.max(0,Math.min(1,scrollY/maximum)) : 0) + ')';
  const currentIndex = chapters.reduce((current,section,index) => section.getBoundingClientRect().top <= Math.min(220,innerHeight/3) ? index : current,-1);
  chapterLinks.forEach((link,index) => {
    if (index === currentIndex) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  queued = false;
}
function queueScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(updateScroll);
}
window.addEventListener('scroll',queueScroll,{passive:true});
window.addEventListener('resize',queueScroll);
window.addEventListener('load',queueScroll);
updateScroll();
