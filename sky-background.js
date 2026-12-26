(() => {
  const button = document.getElementById('sky-switch');
  const svgs = [...document.querySelectorAll('.sky-motion')];
  let paused = false;
  function setPaused(next) {
    paused = next;
    svgs.forEach(svg => { if (typeof svg.pauseAnimations === 'function') { paused ? svg.pauseAnimations() : svg.unpauseAnimations(); } });
    button.setAttribute('aria-pressed',String(paused));
    button.querySelector('span').textContent = paused ? 'Activar fondo' : 'Pausar fondo';
  }
  button.addEventListener('click', () => setPaused(!paused));
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  if(media.matches) setPaused(true);
  media.addEventListener?.('change', e => setPaused(e.matches));
})();
