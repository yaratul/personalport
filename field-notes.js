import './motion.js';

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    navigation.classList.toggle('is-open', !isOpen);
  });

  navigation.addEventListener('click', (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuButton.setAttribute('aria-expanded', 'false');
      navigation.classList.remove('is-open');
    }
  });
}

const investmentGrid = document.querySelector('.investment-grid');

if (investmentGrid) {
  const investmentCards = Array.from(investmentGrid.children);
  const mobileQuery = window.matchMedia('(max-width: 560px)');
  const hoverQuery = window.matchMedia('(hover: hover)');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let autoAdvanceTimer;
  let temporarilyPaused = false;
  let transitionTimer;
  let pointerStart;
  let isTransitioning = false;
  let currentSlide = 0;

  const currentCards = () => Array.from(investmentGrid.children);

  const updateSlides = () => {
    const cards = currentCards();
    cards.forEach((card, index) => {
      const slideNumber = (currentSlide + index) % cards.length + 1;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', 'slide');
      card.setAttribute('aria-label', `${slideNumber} of ${cards.length}`);
      card.inert = index !== 0;
      card.setAttribute('aria-hidden', String(index !== 0));
    });

  };

  const stopAutoAdvance = () => {
    window.clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = undefined;
  };

  const canAutoAdvance = () =>
    mobileQuery.matches &&
    !temporarilyPaused &&
    !reducedMotionQuery.matches &&
    !document.hidden;

  const scheduleAutoAdvance = () => {
    stopAutoAdvance();
    if (canAutoAdvance()) {
      autoAdvanceTimer = window.setTimeout(() => moveSlide(1), 6000);
    }
  };

  const finishTransition = (direction) => {
    if (direction > 0) {
      investmentGrid.style.transition = 'none';
      investmentGrid.append(investmentGrid.firstElementChild);
      investmentGrid.style.transform = 'translateX(0)';
      investmentGrid.offsetWidth;
      investmentGrid.style.transition = '';
    }

    window.clearTimeout(transitionTimer);
    isTransitioning = false;
    updateSlides();
    scheduleAutoAdvance();
  };

  const moveSlide = (direction) => {
    if (!mobileQuery.matches || isTransitioning) return;
    stopAutoAdvance();

    const cards = currentCards();
    currentSlide = (currentSlide + direction + cards.length) % cards.length;
    if (reducedMotionQuery.matches) {
      if (direction > 0) investmentGrid.append(cards[0]);
      else investmentGrid.prepend(cards[cards.length - 1]);
      updateSlides();
      scheduleAutoAdvance();
      return;
    }

    isTransitioning = true;
    if (direction > 0) {
      investmentGrid.style.transform = 'translateX(-100%)';
    } else {
      investmentGrid.style.transition = 'none';
      investmentGrid.prepend(cards[cards.length - 1]);
      investmentGrid.style.transform = 'translateX(-100%)';
      investmentGrid.offsetWidth;
      investmentGrid.style.transition = '';
      investmentGrid.style.transform = 'translateX(0)';
    }

    transitionTimer = window.setTimeout(() => finishTransition(direction), 450);
  };

  const enableCarousel = () => {
    investmentGrid.classList.add('is-carousel');
    investmentGrid.setAttribute('role', 'region');
    investmentGrid.setAttribute('aria-roledescription', 'carousel');
    investmentGrid.setAttribute('aria-live', 'off');
    investmentGrid.setAttribute('tabindex', '0');
    investmentGrid.style.transform = 'translateX(0)';
    updateSlides();
    scheduleAutoAdvance();
  };

  const disableCarousel = () => {
    stopAutoAdvance();
    window.clearTimeout(transitionTimer);
    investmentGrid.classList.remove('is-carousel');
    investmentGrid.style.removeProperty('transform');
    investmentGrid.style.removeProperty('transition');
    currentSlide = 0;
    investmentCards.forEach((card) => {
      investmentGrid.append(card);
      card.removeAttribute('role');
      card.removeAttribute('aria-roledescription');
      card.removeAttribute('aria-label');
      card.removeAttribute('aria-hidden');
      card.inert = false;
    });
    investmentGrid.removeAttribute('role');
    investmentGrid.removeAttribute('aria-roledescription');
    investmentGrid.removeAttribute('aria-live');
    investmentGrid.removeAttribute('tabindex');
    isTransitioning = false;
  };

  const syncCarousel = () => {
    if (mobileQuery.matches) enableCarousel();
    else disableCarousel();
  };

  investmentGrid.addEventListener('transitionend', (event) => {
    if (event.target === investmentGrid && event.propertyName === 'transform' && isTransitioning) {
      finishTransition(investmentGrid.style.transform === 'translateX(-100%)' ? 1 : -1);
    }
  });

  investmentGrid.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    temporarilyPaused = true;
    stopAutoAdvance();
  });

  window.addEventListener('pointerup', (event) => {
    if (!pointerStart || event.pointerType !== 'touch' || event.pointerId !== pointerStart.id) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = undefined;
    temporarilyPaused = false;

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      moveSlide(deltaX < 0 ? 1 : -1);
    } else {
      scheduleAutoAdvance();
    }
  });

  window.addEventListener('pointercancel', (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    pointerStart = undefined;
    temporarilyPaused = false;
    scheduleAutoAdvance();
  });

  investmentGrid.addEventListener('focusin', () => {
    temporarilyPaused = true;
    investmentGrid.setAttribute('aria-live', 'polite');
    stopAutoAdvance();
    updateSlides();
  });
  investmentGrid.addEventListener('focusout', (event) => {
    if (!investmentGrid.contains(event.relatedTarget)) {
      temporarilyPaused = false;
      investmentGrid.setAttribute('aria-live', 'off');
      updateSlides();
      scheduleAutoAdvance();
    }
  });

  investmentGrid.addEventListener('mouseenter', () => {
    if (!hoverQuery.matches) return;
    temporarilyPaused = true;
    stopAutoAdvance();
    updateSlides();
  });
  investmentGrid.addEventListener('mouseleave', () => {
    if (!hoverQuery.matches) return;
    temporarilyPaused = false;
    updateSlides();
    scheduleAutoAdvance();
  });
  document.addEventListener('visibilitychange', scheduleAutoAdvance);

  mobileQuery.addEventListener('change', syncCarousel);
  reducedMotionQuery.addEventListener('change', () => {
    if (reducedMotionQuery.matches) stopAutoAdvance();
    scheduleAutoAdvance();
  });

  syncCarousel();
}
