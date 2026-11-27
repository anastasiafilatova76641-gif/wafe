const mockupLinks = [...document.querySelectorAll('.mockup-card-link')];
const mockupViewer = document.getElementById('mockup-viewer');

if (mockupViewer && mockupLinks.length && typeof mockupViewer.showModal === 'function') {
  const viewerTitle = mockupViewer.querySelector('#mockup-viewer-title');
  const position = mockupViewer.querySelector('#mockup-viewer-position');
  const viewport = mockupViewer.querySelector('.mockup-viewer-viewport');
  const fullImage = viewport.querySelector('img');
  const close = mockupViewer.querySelector('[data-viewer-close]');
  const prev = mockupViewer.querySelector('[data-viewer-prev]');
  const next = mockupViewer.querySelector('[data-viewer-next]');
  const zoom = mockupViewer.querySelector('[data-viewer-zoom]');
  const original = mockupViewer.querySelector('[data-viewer-original]');
  let current = 0;
  let opener;

  function updateZoom(actual) {
    viewport.classList.toggle('actual',actual);
    zoom.textContent = actual ? 'Вписать в окно' : 'Полный размер';
    zoom.setAttribute('aria-pressed',String(actual));
    if (actual) {
      viewport.style.setProperty('--actual-width',fullImage.naturalWidth + 'px');
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
      viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
    } else {
      viewport.scrollTo(0,0);
    }
  }

  function showMockup(index) {
    current = (index + mockupLinks.length) % mockupLinks.length;
    const link = mockupLinks[current];
    const image = link.querySelector('img');
    viewerTitle.textContent = link.dataset.title;
    position.textContent = (current + 1) + ' из ' + mockupLinks.length;
    fullImage.alt = image.alt;
    fullImage.src = link.href;
    original.href = link.href;
    zoom.setAttribute('aria-disabled',String(!fullImage.complete || !fullImage.naturalWidth));
    updateZoom(false);
  }

  mockupLinks.forEach((link,index) => {
    link.addEventListener('click',event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      showMockup(index);
      mockupViewer.showModal();
    });
  });

  fullImage.addEventListener('load',() => { zoom.setAttribute('aria-disabled','false'); });
  fullImage.addEventListener('error',() => { zoom.setAttribute('aria-disabled','true'); });
  close.addEventListener('click',()=>mockupViewer.close());
  prev.addEventListener('click',()=>showMockup(current-1));
  next.addEventListener('click',()=>showMockup(current+1));
  zoom.addEventListener('click',() => {
    if (zoom.getAttribute('aria-disabled') !== 'true') updateZoom(!viewport.classList.contains('actual'));
  });
  mockupViewer.addEventListener('close',()=>opener?.focus({preventScroll:true}));
  mockupViewer.addEventListener('click',event => {
    if (event.target === mockupViewer) {
      const rect = mockupViewer.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) mockupViewer.close();
    }
  });
  mockupViewer.addEventListener('keydown',event => {
    if (viewport.classList.contains('actual') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showMockup(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
}
