class TestimonialCarousel extends HTMLElement {
  private cleanup?: () => void;

  connectedCallback() {
    const stage = this.querySelector<HTMLElement>('[data-slides]');
    const playback = this.querySelector<HTMLButtonElement>('[data-playback]');
    const status = this.querySelector<HTMLElement>('[role="status"]');
    if (!stage || !status || this.cleanup) return;

    const slides = [...stage.querySelectorAll('figure')];
    const arrows = this.querySelectorAll<HTMLButtonElement>('[data-step]');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const { signal } = controller;
    let index = 0;
    let timer: number | undefined;
    let visible = false;
    let hovering = false;
    let paused = false;
    let resumeRequested = false;

    const show = (step: number, announce = false) => {
      index = (index + step + slides.length) % slides.length;
      slides.forEach((slide, position) => {
        slide.toggleAttribute('data-current', position === index);
        slide.setAttribute('aria-hidden', String(position !== index));
      });
      if (announce) status.textContent = `Testimonial ${index + 1} of ${slides.length}. ${slides[index].textContent?.trim()}`;
    };

    const schedule = () => {
      window.clearTimeout(timer);
      const focusPauses = this.matches(':focus-within') &&
        !(resumeRequested && playback && document.activeElement === playback);
      if (!visible || hovering || paused || motion.matches || document.hidden || focusPauses) return;
      timer = window.setTimeout(() => {
        show(1);
        schedule();
      }, 6000);
    };

    const updatePlayback = () => {
      if (playback) {
        playback.textContent = paused ? 'Play' : 'Pause';
        playback.setAttribute('aria-label', paused ? 'Play testimonials' : 'Pause testimonials');
        playback.hidden = motion.matches;
      }
      schedule();
    };

    this.setAttribute('data-ready', '');
    show(0);
    for (const arrow of arrows) {
      arrow.hidden = false;
      arrow.addEventListener('click', () => {
        // Without a pause button, using an arrow is how a reader stops the rotation.
        if (!playback) paused = true;
        show(Number(arrow.dataset.step), true);
        schedule();
      }, { signal });
    }

    let observer: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      });
      observer.observe(stage);

      playback?.addEventListener('click', () => {
        paused = !paused;
        resumeRequested = !paused;
        updatePlayback();
      }, { signal });
      stage.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        hovering = true;
        schedule();
      }, { signal });
      stage.addEventListener('pointerleave', () => {
        hovering = false;
        schedule();
      }, { signal });
      this.addEventListener('focusin', schedule, { signal });
      this.addEventListener('focusout', () => queueMicrotask(() => {
        if (!signal.aborted) schedule();
      }), { signal });
      document.addEventListener('visibilitychange', schedule, { signal });
      motion.addEventListener('change', updatePlayback, { signal });
      updatePlayback();
    }

    this.cleanup = () => {
      controller.abort();
      observer?.disconnect();
      window.clearTimeout(timer);
      this.removeAttribute('data-ready');
      for (const slide of slides) slide.removeAttribute('aria-hidden');
      for (const arrow of arrows) arrow.hidden = true;
      if (playback) playback.hidden = true;
      this.cleanup = undefined;
    };
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('testimonial-carousel')) {
  customElements.define('testimonial-carousel', TestimonialCarousel);
}

export {};
