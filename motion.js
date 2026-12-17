const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!reducedMotion.matches) {
  const revealTargets = document.querySelectorAll([
    '.page-intro',
    '.home-hero > *',
    '.featured-research-card',
    '.investment-card',
    '.investment-close',
    '.note-row',
    '.content-card',
    '.experience-row',
    '.education-card',
    '.gallery-item',
    '.research-hero',
    '.research-body > section',
    '.section-heading-wrap',
    '.service-card',
    '.section-red',
    '.hiring-card',
    '.faq-accordion-item',
    '.project-slide'
  ].join(','));

  if ('IntersectionObserver' in window && revealTargets.length) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('motion-visible');
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -24px 0px'
    });

    revealTargets.forEach((element, index) => {
      element.dataset.motionReveal = '';
      element.style.setProperty('--motion-delay', `${Math.min(index % 5, 4) * 70}ms`);
      revealObserver.observe(element);
    });
    root.classList.add('motion-ready');
  }

  root.classList.add('page-entering');
  window.setTimeout(() => root.classList.remove('page-entering'), 500);

  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return;

    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;

    const destination = new URL(anchor.href, window.location.href);
    if (
      destination.origin !== window.location.origin ||
      (destination.pathname === window.location.pathname && destination.search === window.location.search)
    ) return;

    event.preventDefault();
    root.classList.remove('page-entering');
    root.classList.add('page-leaving');
    window.setTimeout(() => window.location.assign(destination.href), 180);
  });
}
