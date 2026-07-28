import { useRef, useState, useEffect, useMemo, useTransition } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import projectsData from '../data/projects.json';

gsap.registerPlugin(ScrollTrigger);

gsap.registerPlugin(ScrollTrigger);

const LazyVideo = ({ src, className }: { src: string, className?: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          el.play().catch(() => { });
        } else {
          el.pause();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={inView ? src : undefined}
      muted
      loop
      playsInline
      className={className}
    />
  );
};

export default function VideoSection({ children }: { children?: React.ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const sceneContainerRef = useRef<HTMLDivElement>(null);
  const htmlOverlayRef = useRef<HTMLDivElement>(null);
  const menuOverlayRef = useRef<HTMLDivElement>(null);
  const artisanIntroRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  // New refs for the complex menu animation
  const menuListRef = useRef<HTMLUListElement>(null);
  const menuHeaderRef = useRef<HTMLDivElement>(null);
  const menuDescRef = useRef<HTMLDivElement>(null);
  const menuLinesRef = useRef<HTMLDivElement>(null);
  const menuItemsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const menuNumeralsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const menuBorderWrapperRef = useRef<HTMLDivElement>(null);

  // Project Content
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [imagesReady, setImagesReady] = useState(false);
  const [hoveredProjectIndex, setHoveredProjectIndex] = useState<number | null>(null);
  const activeProject = activeProjectIndex === -1 ? null : projectsData[activeProjectIndex];

  const projectContentRef = useRef<HTMLDivElement>(null);
  const isProjectContentActive = useRef(false);
  const whiteFlashRef = useRef<HTMLDivElement>(null);
  const modalLenisRef = useRef<any>(null);

  useEffect(() => {
    if (activeProjectIndex !== null && activeProjectIndex !== -1) {
      const modalElement = document.getElementById('project-scroll-modal');
      if (modalElement) {
        const lenis = new Lenis({
          wrapper: modalElement,
          content: modalElement.firstElementChild as HTMLElement,
          lerp: 0.08,
          smoothWheel: true,
        });

        modalLenisRef.current = lenis;

        const raf = (time: number) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    }

    return () => {
      if (modalLenisRef.current) {
        modalLenisRef.current.destroy();
        modalLenisRef.current = null;
      }
    };
  }, [activeProjectIndex]);

  // Make the head follow the hovered project
  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).avatarController && (window as any).avatarController.updateHeadTarget) {
      if (hoveredProjectIndex === null) {
        (window as any).avatarController.updateHeadTarget(0);
      } else {
        let target = 0;
        if (hoveredProjectIndex === -1) {
          target = 1.2; // Look down further for Archive
        } else {
          // Map index 0->0 (default), 5->1 (down)
          target = (hoveredProjectIndex / 5);
        }
        (window as any).avatarController.updateHeadTarget(target);
      }
    }
  }, [hoveredProjectIndex]);

  const closeProjectView = () => {
    isProjectContentActive.current = false;
    setImagesReady(false); // Unmount heavy images immediately before reverse animation

    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }

    // @ts-ignore
    if (window.lenis) window.lenis.start(); // Unlock page scroll when modal closes

    const closeTl = gsap.timeline();

    // Slide the modal back out
    closeTl.to(projectContentRef.current, {
      x: '100%',
      duration: 1.2,
      ease: 'power3.inOut',
      onComplete: () => {
        gsap.set(projectContentRef.current, { autoAlpha: 0, pointerEvents: 'none' });
        setActiveProjectIndex(null);
      }
    }, 0);

    // Pan the scene back to the CENTER (where it rests on the menu screen)
    if (window.innerWidth >= 1024) {
      closeTl.to(sceneContainerRef.current, {
        x: '0vw',
        duration: 1.2,
        ease: 'power3.inOut'
      }, 0);
    }



    closeTl.to('#main-nav', {
      opacity: 1,
      duration: 1.2,
      ease: 'power3.inOut'
    }, 0);

    // Fade the menu back in
    closeTl.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current, artisanIntroRef.current], {
      opacity: 1,
      duration: 1,
      ease: 'power2.inOut'
    }, 0.2);

    closeTl.to(menuBorderWrapperRef.current, {
      borderColor: 'rgba(255, 255, 255, 0.8)',
      duration: 1,
      ease: 'power2.inOut'
    }, 0.2);

    const slider = document.getElementById('diveSliderContainer');
    if (slider) closeTl.to(slider, { opacity: 1, pointerEvents: 'auto', duration: 1, ease: 'power2.inOut' }, 0.2);
  };

  useGSAP(() => {
    if (!sectionRef.current || !windowRef.current || !menuOverlayRef.current) return;

    // Set initial states
    // Removed windowRef scaling, it starts full screen.

    gsap.set(menuOverlayRef.current, {
      opacity: 0,
      pointerEvents: 'none',
    });

    const tl = gsap.timeline({ paused: true });

    // ---- STEP 1: Time 0 -> 1 (Logo to Intro Text) ----
    const avatarProxy = { brightness: 1, bgOpacity: 0, parallaxPan: 0 };
    const applyPixiState = () => {
      if (typeof window !== "undefined" && (window as any).avatarController) {
        if ((window as any).avatarController.updateAvatarBrightness) {
          (window as any).avatarController.updateAvatarBrightness(avatarProxy.brightness);
        }
        if ((window as any).avatarController.updateBgOverlayOpacity) {
          (window as any).avatarController.updateBgOverlayOpacity(avatarProxy.bgOpacity);
        }
        if ((window as any).avatarController.updateParallaxPan) {
          (window as any).avatarController.updateParallaxPan(avatarProxy.parallaxPan);
        }
      }
    };

    // Initial state
    tl.set('.text-0-container', { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }, 0);
    tl.set('.text-1-container', { opacity: 0 }, 0);
    tl.set(sceneContainerRef.current, { scale: 1 }, 0);
    tl.set(avatarProxy, { parallaxPan: 0, onUpdate: applyPixiState }, 0); // Explicitly lock initial pan to 0

    // Transition 0 -> 1 (Identity to Menu)

    // Zoom in incredibly smoothly and slowly
    tl.to(sceneContainerRef.current, { scale: 1.08, duration: 1, ease: 'power2.inOut' }, 0);

    // Fade out initial text
    tl.to('.text-0-container', { opacity: 0, y: -20, filter: 'blur(4px)', duration: 0.4 }, 0);

    // Darken the background significantly and darken the character slightly
    tl.to(avatarProxy, { brightness: 0.75, bgOpacity: 0.8, onUpdate: applyPixiState, duration: 1, ease: 'power2.inOut' }, 0);

    // Reveal Left Menu Overlay
    tl.to(menuOverlayRef.current, {
      opacity: 1,
      pointerEvents: 'auto',
      ease: 'power2.out',
      duration: 1
    }, 0);

    // Reveal Right Artisan Overlay
    tl.to(artisanIntroRef.current, {
      opacity: 1,
      pointerEvents: 'auto',
      ease: 'power2.out',
      duration: 1
    }, 0);

    // Phase 1 (Time 0.3): Reveal Eyebrow and Paragraph
    tl.fromTo(menuDescRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      0.3
    );
    tl.fromTo('.artisan-eyebrow',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      0.3
    );

    // Phase 2 (Time 0.6): Reveal "The Conquests" and Project List
    tl.fromTo(menuHeaderRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      0.6
    );
    tl.fromTo(menuListRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      0.7
    );

    tl.addPause(1);

    let currentStep = 0;
    let isAnimating = false;
    const TOTAL_STEPS = 1;
    const BUFFER_STEP = 2;

    const handleWheel = (e: WheelEvent) => {
      // 1. If modal is open, NEVER let the page scroll!
      if (isProjectContentActive.current) {
        // @ts-ignore
        if (window.lenis) window.lenis.stop(); // Keep page locked
        return; // Allow the local Lenis instance on the modal to handle all scrolling
      }

      // 2. If the user has scrolled down the page natively, let them scroll freely in BOTH directions!
      if (window.scrollY > 0) {
        // @ts-ignore
        if (window.lenis) window.lenis.start();
        return;
      }

      // 3. If we are at the end of the presentation and want to scroll down, start native scroll!
      if (currentStep >= BUFFER_STEP && e.deltaY > 0) {
        // @ts-ignore
        if (window.lenis) window.lenis.start();
        return;
      }

      // Otherwise, we are in the presentation! Prevent normal scroll.
      e.preventDefault();
      // @ts-ignore
      if (window.lenis) window.lenis.stop();

      if (isAnimating) return;

      if (e.deltaY > 5 && currentStep < BUFFER_STEP) {
        // Scroll Down
        isAnimating = true;
        currentStep++;

        if (currentStep <= TOTAL_STEPS) {
          // Normal slide transition
          const duration = currentStep === 1 ? 2.5 : 1.5;
          tl.tweenTo(currentStep, { duration: duration, ease: "power2.inOut", onComplete: () => isAnimating = false });
        } else {
          // Reached Buffer Step. Don't animate, just absorb the scroll with an 800ms cooldown.
          setTimeout(() => { isAnimating = false; }, 800);
        }
      } else if (e.deltaY < -5 && currentStep > 0) {
        // Scroll Up
        isAnimating = true;

        // Smoothly reverse any dive/menu click transitions
        closeProjectView();

        if (currentStep === BUFFER_STEP) {
          // Immediately drop back into the slide presentation without cooldown
          currentStep--;
          isAnimating = false;
        } else {
          currentStep--;
          const duration = currentStep === 0 ? 2.5 : 1.5;
          tl.tweenTo(currentStep, { duration: duration, ease: "power2.inOut", onComplete: () => isAnimating = false });
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
    };

  }, { scope: sectionRef, dependencies: [] });

  const [isPending, startTransition] = useTransition();

  const handlePlayClick = (index: number) => {
    setImagesReady(false);
    isProjectContentActive.current = true;

    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }

    // Auto-scroll the page to perfectly align with this section
    if (sectionRef.current) {
      // @ts-ignore
      if (window.lenis) {
        // @ts-ignore
        window.lenis.scrollTo(sectionRef.current, { duration: 1.0 });
      } else {
        sectionRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }


    // 1. Fade out the decorative elements and the menu entirely
    gsap.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current, artisanIntroRef.current], {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out'
    });
    gsap.to(menuBorderWrapperRef.current, {
      borderColor: 'rgba(255, 255, 255, 0)',
      duration: 0.5,
      ease: 'power2.out'
    });
    gsap.to('#main-nav', {
      opacity: 0.3,
      duration: 1.2,
      ease: 'power3.inOut'
    });

    const diveTl = gsap.timeline();

    // 2. Pan the 3D scene to the left on desktop
    if (window.innerWidth >= 1024) {
      diveTl.to(sceneContainerRef.current, {
        x: '-18vw',
        duration: 1.2,
        ease: 'power3.inOut'
      }, 0);
    }



    // 3. Make modal visible and slide it in from the right
    diveTl.set(projectContentRef.current, {
      autoAlpha: 1,
      pointerEvents: 'auto'
    }, 0);

    diveTl.to(projectContentRef.current, {
      x: '0%',
      duration: 1.2,
      ease: 'power3.inOut'
    }, 0);

    diveTl.add(() => {
      setActiveProjectIndex(index);

      // HARD LOCK LENIS
      // @ts-ignore
      if (window.lenis) window.lenis.stop();
    }, 0.2); // Mount the lightweight React components early during the slide

    // 4. Mount the heavy images ONLY after the slide is 100% finished
    diveTl.add(() => {
      setImagesReady(true);
    }, 1.2);

    // Fade out the debug slider container if it exists
    const slider = document.getElementById('diveSliderContainer');
    if (slider) {
      gsap.to(slider, { opacity: 0, pointerEvents: 'none', duration: 0.5, ease: 'power2.out' });
    }
  };

  const caseStudySections = [
    { name: "Overview" },
    { name: "Context" },
    { name: "Problem" },
    { name: "Strategy" },
    { name: "UX system" },
    { name: "UI design" },
    { name: "Development" },
    { name: "Results" }
  ];

  return (
    <div ref={sectionRef} className="relative w-full h-screen bg-transparent pointer-events-none">

      {/* The Animated Window */}
      <div
        ref={windowRef}
        className="absolute inset-0 w-full h-full overflow-hidden bg-black pointer-events-auto flex items-center justify-center"
      >
        {/* Avatar Scene */}
        <div ref={sceneContainerRef} className="absolute inset-0 w-full h-full">
          {children}
        </div>

        {/* Scroll Indicator */}
        <div
          ref={scrollIndicatorRef}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex items-center gap-2 opacity-100"
        >
          <div className="w-[18px] h-[28px] border-[1.5px] border-white rounded-full flex justify-center p-[3px]">
            <div className="w-[3px] h-[5px] bg-white rounded-full animate-pulse"></div>
          </div>
          <span className="text-white font-serif text-[15px] tracking-wide drop-shadow-sm">Scroll</span>
        </div>

        {/* Project Content Modal */}
        {useMemo(() => (
          <div
            ref={projectContentRef}
            className="absolute inset-y-0 right-0 z-40 flex justify-end items-stretch pointer-events-none invisible"
            style={{ opacity: 0, transform: 'translateX(100%)' }}
          >

            <div
              id="project-scroll-modal"
              className="w-[100vw] lg:w-[65vw] h-full bg-[#f4f1e1] overflow-y-auto overflow-x-hidden relative shadow-[-20px_0_40px_rgba(0,0,0,0.15)] pointer-events-auto"
            >
              {/* Top Right Controls - Fixed within the scrolling container bounds */}
              <div className="sticky top-0 z-50 w-full h-0 flex justify-end pointer-events-none">
                <div className="p-8 flex items-center pointer-events-auto">
                  {/* Unified Navigation Block */}
                  <div className="flex items-center gap-6 bg-[#1A2436] pl-6 pr-2 py-2 rounded-full shadow-md border border-[#E5DCC5]/20">
                    <span className="tracking-widest uppercase text-[11px] font-sans font-bold text-[#E5DCC5]/50">
                      {activeProjectIndex !== null && activeProjectIndex !== -1 ? (activeProjectIndex + 1).toString().padStart(2, '0') : 'AR'} / 06
                    </span>
                    <button
                      onClick={closeProjectView}
                      className="px-5 py-1.5 bg-[#E5DCC5] text-[#1A2436] hover:bg-white rounded-full transition-colors font-bold text-xs tracking-widest uppercase flex items-center gap-2"
                    >
                      <span className="font-normal opacity-70">←</span> ALL CONQUESTS
                    </button>
                  </div>
                </div>
              </div>

              {/* Layout Wrapper */}
              <div className="w-full flex flex-col items-start bg-transparent min-h-full">

                {/* Main Content Area */}
                <div className="w-full flex flex-col">
                  {activeProjectIndex === -1 ? (
                    <div className="w-full max-w-7xl mx-auto flex flex-col gap-32 pb-24 px-12 pt-32">
                      <div className="w-full flex flex-col justify-start">
                        <h1 className="text-[#1a202c] font-sans text-5xl lg:text-7xl mb-4 leading-[0.9] tracking-tight uppercase">
                          The Archive
                        </h1>
                        <p className="text-[#1a202c]/80 text-[22px] leading-tight font-sans tracking-tight max-w-2xl">
                          A collection of other digital works, brand identities, and experiments.
                        </p>
                      </div>
                      {projectsData.slice(6).map((proj, i) => (
                        <div key={i} className="flex flex-col">
                          <div className="w-full flex flex-col justify-start pb-16">
                            <h2 className="text-[#1a202c] font-sans text-4xl lg:text-5xl mb-6 leading-[0.9] tracking-tight uppercase">
                              {proj.name}
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-8 md:gap-16">
                              <div>
                                <h3 className="text-xl md:text-2xl font-medium tracking-tight text-[#1a202c]">About the project</h3>
                              </div>
                              <div className="flex flex-col gap-8">
                                <p className="text-[16px] md:text-[18px] leading-[1.6] text-[#1a202c]/85">
                                  {proj.description}
                                </p>
                                <div className="flex flex-col gap-3 mt-4 border-t border-[#E5DCC5]/50 pt-6">
                                  <h3 className="text-sm text-[#1a202c]/60 uppercase tracking-widest font-semibold">Services</h3>
                                  <div className="flex flex-wrap gap-3">
                                    {proj.services.split(',').map((service, idx) => (
                                      <span key={idx} className="px-4 py-2 bg-[#E5DCC5]/40 border border-[#E5DCC5]/60 rounded-full text-sm font-medium text-[#1a202c]">
                                        {service.trim()}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="w-full flex flex-col items-center justify-start relative flex-1 min-h-[300px] bg-transparent overflow-hidden pt-4">
                            <div className="w-full flex flex-col gap-12 md:gap-24">
                              {proj.images.map((src, idx) => {
                                if (!imagesReady) return <div key={idx} className="w-full min-h-[500px] bg-[#f5f5f5]" />;
                                const isVideo = src.toLowerCase().endsWith('.mp4');
                                if (isVideo) {
                                  return <LazyVideo key={idx} src={src} className="w-[90%] md:w-[85%] mx-auto h-auto rounded-sm border border-[#1a202c]/20 shadow-lg" />;
                                }
                                return <img key={idx} src={src} alt={`${proj.name} visual ${idx + 1}`} loading="lazy" decoding="async" className="w-[90%] md:w-[85%] mx-auto h-auto rounded-sm border border-[#1a202c]/20 shadow-lg" />;
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : activeProject && (
                    <>
                      {/* Introduction Block (Ornate Dark Header) */}
                      <div className="w-full bg-[#0F172A] text-white flex flex-col justify-end relative">
                        {/* Content Wrapper */}
                        <div className="w-full min-h-[35vh] md:min-h-[40vh] rounded-sm flex flex-col justify-end pb-12 pt-8 px-12 relative">
                          <div className="w-full max-w-3xl mt-16">
                            <div className="flex items-center gap-3 mb-6">
                              {/* Rotating Diamond */}
                              <div className="relative flex items-center justify-center w-3 h-3">
                                <div className="absolute w-1.5 h-1.5 bg-[#D4AF37] rotate-45"></div>
                                <div className="absolute w-3 h-3 border border-[#D4AF37]/50 rotate-45"></div>
                              </div>
                              <span className="text-xs md:text-sm font-medium uppercase tracking-widest text-[#E5DCC5]">
                                {activeProject.name}
                              </span>
                            </div>
                            <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-medium leading-[1.1] tracking-tight mb-4 text-[#F5F2EB]">
                              {activeProject.hoverDesc || activeProject.description.split('.')[0] + '.'}
                            </h1>
                          </div>
                        </div>
                      </div>

                      {/* Metadata Bar */}
                      <div className="w-full bg-[#E5DCC5]/40 border-b border-[#E5DCC5] px-12 py-3.5 flex items-center gap-4 text-[#1a202c]">
                        <svg className="w-4 h-4 text-[#D4AF37]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l2.4 7.4h7.6l-6 4.6 2.3 7.4-6.3-4.8-6.3 4.8 2.3-7.4-6-4.6h7.6z" /></svg>
                        <span className="text-[11px] md:text-[12px] tracking-widest uppercase font-bold opacity-90">
                          {activeProject.shortCategory?.split('·')[0].trim() || 'Project'} • {activeProject.date}
                        </span>
                      </div>
                      {/* Dynamic Content Blocks */}
                      {activeProject.content && activeProject.content.map((block: any, idx: number) => {
                        if (block.type === 'intro_text') {
                          return (
                            <div key={idx} className="w-full bg-transparent px-12 pt-8 md:pt-10 pb-16 flex justify-center border-b border-[#E5DCC5]/50">
                              <div className="w-full max-w-[760px] flex flex-col items-start gap-8 text-left">
                                <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-medium tracking-tight text-[#1a202c]">{block.title || 'About the project'}</h2>
                                <p className="font-sans text-[16px] md:text-[18px] lg:text-[20px] leading-[1.6] tracking-tight text-[#1a202c]/85 text-left">
                                  {block.text}
                                </p>
                                {block.services && (
                                  <div className="flex flex-col items-start gap-4 mt-8 w-full border-t border-[#E5DCC5] pt-8">
                                    <h3 className="text-[11px] md:text-xs text-[#1a202c]/60 font-medium uppercase tracking-widest">Services</h3>
                                    <div className="flex flex-wrap justify-start gap-3 md:gap-4">
                                      {block.services.split(',').map((service: string, i: number) => (
                                        <div key={i} className="flex items-center gap-2 px-3 py-1.5 bg-transparent rounded-[4px] border border-[#1a202c]/20">
                                          <span className="text-[10px] font-mono text-[#1a202c]/50">{(i + 1).toString().padStart(2, '0')}</span>
                                          <span className="text-[13px] font-medium text-[#1a202c] tracking-wide">
                                            {service.trim()}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        }

                        if (block.type === 'text') {
                          return (
                            <div key={idx} className="w-full bg-transparent px-12 py-16 flex justify-center">
                              <div className="w-full max-w-[760px] flex flex-col items-start gap-8 text-left border-t border-[#E5DCC5]/50 pt-16">
                                <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-medium tracking-tight text-[#1a202c]">{block.title}</h2>
                                <p className="font-sans text-[16px] md:text-[18px] lg:text-[20px] leading-[1.6] tracking-tight text-[#1a202c]/85 text-left">
                                  {block.text}
                                </p>
                              </div>
                            </div>
                          );
                        }

                        if (block.type === 'quote') {
                          return (
                            <div key={idx} className="w-full py-24 md:py-32 px-12 flex flex-col items-center justify-center overflow-visible">
                              <div className="w-full max-w-5xl bg-[#E5DCC5]/50 border border-[#E5DCC5] relative px-12 py-8 md:py-12 lg:py-16 flex items-center min-h-[160px] z-10">
                                {/* Left Text */}
                                <div className="w-full md:w-[70%] z-10 relative text-left">
                                  <p className="text-lg md:text-2xl lg:text-3xl font-serif font-medium text-[#1a202c] leading-[1.4] tracking-tight max-w-4xl">
                                    "{block.text}"
                                  </p>
                                </div>

                                {/* Right Bleeding Image */}
                                <div className="absolute right-0 bottom-0 h-[115%] md:h-[125%] lg:h-[135%] pointer-events-none z-20 flex justify-end items-end">
                                  <img
                                    src="/assets/read.png"
                                    alt="The Artisan"
                                    className="h-full w-auto object-contain object-bottom"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        }

                        if (block.type === 'image_grid') {
                          return (
                            <div key={idx} className="w-full flex flex-col items-center justify-start relative flex-1 bg-transparent py-24 border-t border-[#E5DCC5]/50 mt-16">
                              <div className="w-full max-w-[1440px] flex flex-col gap-12 md:gap-32">
                                {block.images.map((src: string, i: number) => {
                                  if (!imagesReady) return <div key={i} className="w-full min-h-[600px] bg-[#f5f5f5]" />;
                                  const isVideo = src.toLowerCase().endsWith('.mp4');
                                  if (isVideo) {
                                    return (
                                      <LazyVideo
                                        key={i}
                                        src={src}
                                        className="w-[90%] md:w-[85%] mx-auto h-auto rounded-sm border border-[#1a202c]/20 shadow-lg"
                                      />
                                    );
                                  }
                                  return (
                                    <div key={i} className="w-full flex justify-center">
                                      <img
                                        src={src}
                                        alt={`${activeProject.name} visual ${i + 1}`}
                                        loading="lazy"
                                        decoding="async"
                                        className="w-[90%] md:w-[85%] h-auto rounded-sm border border-[#1a202c]/20 shadow-lg"
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        }

                        return null;
                      })}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ), [activeProjectIndex, activeProject, imagesReady])}

        {/* Text Layers for Scroll Presentation */}
        <div ref={htmlOverlayRef} className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-center">

          {/* Scroll Sequence Text 0 (Logo) */}
          <div className="text-0-container absolute inset-0 flex items-center justify-center z-20 pointer-events-none drop-shadow-lg opacity-100">
            <div className="px-4 w-full max-w-xl flex flex-col items-center">
              <img src="/assets/yzd6.svg" className="w-full h-auto object-contain max-h-[28vh] filter invert" alt="YZD Logo" />
              <h2 className="mt-1 text-[3.2rem] md:text-[5.2rem] font-serif font-medium uppercase text-white leading-none">
                Yazid Talbi
              </h2>
              <p className="text-xl md:text-2xl font-serif italic text-white/80 lowercase mt-1">
                product designer
              </p>
            </div>
          </div>
        </div>


        {/* Renaissance Edition Overlay Menu (LEFT SIDE) */}
        <div
          ref={menuOverlayRef}
          className="absolute inset-y-0 left-0 w-full lg:w-1/3 pointer-events-none z-30 flex items-center justify-start lg:pl-[6vw]"
          style={{ opacity: 0 }}
        >
          <div ref={menuBorderWrapperRef} className="relative w-[340px] max-w-[90vw] flex flex-col pointer-events-none">

            {/* Blueprint Construction Lines */}
            <div ref={menuLinesRef}></div>

            {/* Header */}
            <div className="text-white mb-2">
              <h1 ref={menuHeaderRef} className="text-4xl font-semibold tracking-tighter leading-[0.9]" style={{ opacity: 0, transform: 'translateY(20px)' }}>
                The<br />
                <span className="italic font-serif font-medium text-[1.2em]">Conquests</span>
              </h1>
            </div>

            {/* Menu List */}
            <div className="mt-8 pointer-events-auto w-full">
              <ul ref={menuListRef} className="flex flex-col w-full pr-4 mt-4" style={{ opacity: 0, transform: 'translateY(20px)' }}>
                {projectsData.slice(0, 6).map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between group cursor-pointer border-b border-white/10 py-3 transition-colors hover:border-white/30"
                    onClick={() => handlePlayClick(i)}
                    onMouseEnter={() => setHoveredProjectIndex(i)}
                    onMouseLeave={() => setHoveredProjectIndex(null)}
                  >
                    <div className="flex items-center gap-4">
                      {/* Diamond Icon */}
                      <div className="relative flex items-center justify-center w-3 h-3">
                        <div className={`absolute w-1.5 h-1.5 rotate-45 transition-all duration-300 ${hoveredProjectIndex === i ? 'bg-[#D4AF37] scale-150' : 'bg-white/40'}`}></div>
                        <div className={`absolute w-3 h-3 border rotate-45 transition-all duration-300 ${hoveredProjectIndex === i ? 'border-[#D4AF37]/50 scale-125' : 'border-transparent'}`}></div>
                      </div>

                      <span ref={el => menuItemsRef.current[i] = el} className={`font-serif text-xl md:text-[22px] tracking-wide leading-none transition-all duration-300 ${hoveredProjectIndex === i ? 'text-white font-bold transform translate-x-2' : 'text-white/60 font-medium'}`}>
                        {item.name.charAt(0).toUpperCase() + item.name.slice(1).toLowerCase()}
                      </span>
                    </div>
                    <span className={`text-[10px] font-sans font-bold tracking-widest transition-colors duration-300 ${hoveredProjectIndex === i ? 'text-[#D4AF37]' : 'text-white/30'}`}>
                      0{i + 1}
                    </span>
                  </li>
                ))}

                {/* The Archive */}
                <li
                  className="flex items-center justify-between group cursor-pointer mt-2 py-4 border-b border-white/10 transition-colors hover:border-white/30"
                  onClick={() => handlePlayClick(-1)}
                  onMouseEnter={() => setHoveredProjectIndex(-1)}
                  onMouseLeave={() => setHoveredProjectIndex(null)}
                >
                  <div className="flex items-center gap-4">
                    <div className="relative flex items-center justify-center w-3 h-3">
                      <div className={`absolute w-1.5 h-1.5 rotate-45 transition-all duration-300 ${hoveredProjectIndex === -1 ? 'bg-[#D4AF37] scale-150' : 'bg-white/30'}`}></div>
                      <div className={`absolute w-3 h-3 border rotate-45 transition-all duration-300 ${hoveredProjectIndex === -1 ? 'border-[#D4AF37]/50 scale-125' : 'border-transparent'}`}></div>
                    </div>
                    <span className={`text-lg font-serif font-medium tracking-wide leading-none transition-all duration-300 ${hoveredProjectIndex === -1 ? 'text-white font-bold transform translate-x-2' : 'text-white/50'}`}>
                      The Archive
                    </span>
                  </div>
                  <span className={`text-[10px] font-sans font-bold tracking-widest transition-colors duration-300 ${hoveredProjectIndex === -1 ? 'text-[#D4AF37]' : 'text-white/30'}`}>
                    07
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right Side Info & Previews */}
        <div
          ref={artisanIntroRef}
          className="absolute inset-y-0 right-0 w-full lg:w-1/3 pointer-events-none z-30 hidden lg:flex flex-col justify-center items-end text-right lg:pr-[6vw]"
          style={{ opacity: 0 }}
        >
          {/* Subtle dark radial gradient for readability against pale board */}
          <div className="absolute inset-y-0 left-[-10vw] w-[150%] bg-[radial-gradient(ellipse_at_center,_rgba(0,0,0,0.5)_0%,_rgba(0,0,0,0)_70%)] mix-blend-multiply opacity-60 -z-10 blur-xl"></div>

          <div className="relative w-full max-w-[360px] ml-auto">
            {/* The Artisan Base Layer (Provides intrinsic height) */}
            <div className={`relative w-full flex flex-col justify-center items-end transition-opacity duration-300 ${hoveredProjectIndex === null ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
              <h1 className="text-4xl font-semibold tracking-tighter leading-[0.9] text-white mb-6 text-right">
                Meet the<br />
                <span className="italic font-serif font-medium text-[1.2em]">Artisan</span>
              </h1>

              <div ref={menuDescRef} className="flex flex-col items-end text-white relative z-20 text-right">
                <p className="text-[15px] md:text-[17px] font-normal leading-relaxed text-white/90">
                  7+ years shaping <span className="italic font-light text-[#E5DCC5]">distinctive</span><br />
                  digital products through strategy,<br />
                  craft and <span className="italic font-light text-[#E5DCC5]">independent thought.</span>
                </p>
                <div className="flex flex-col gap-3 mt-8 w-full">
                  <div className="flex justify-between items-center w-full border-b border-white/5 pb-2">
                    <div className="text-[13px] md:text-sm font-sans font-medium text-white/70">Years shaping digital products</div>
                    <div className="text-xl md:text-2xl font-bold font-serif text-[#D4AF37] text-right min-w-[2rem]">7</div>
                  </div>
                  <div className="flex justify-between items-center w-full border-b border-white/5 pb-2">
                    <div className="text-[13px] md:text-sm font-sans font-medium text-white/70">Products & experiences delivered</div>
                    <div className="text-xl md:text-2xl font-bold font-serif text-[#D4AF37] text-right min-w-[2rem]">30</div>
                  </div>
                  <div className="flex justify-between items-center w-full pb-2">
                    <div className="text-[13px] md:text-sm font-sans font-medium text-white/70">AI workflows & prototypes</div>
                    <div className="text-xl md:text-2xl font-bold font-serif text-[#D4AF37] text-right min-w-[2rem]">12</div>
                  </div>
                </div>
              </div>
            </div>

            {/* The Project Hover Content Layer */}
            <div className={`absolute inset-0 w-full flex flex-col justify-center items-end transition-opacity duration-300 ${hoveredProjectIndex !== null ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
              <h1 className="text-5xl font-semibold tracking-tighter leading-[0.9] text-white mb-6 text-right">
                {hoveredProjectIndex === -1 ? 'The Archive' : projectsData[hoveredProjectIndex ?? 0]?.name}
              </h1>
              
              <div className="flex flex-col items-end text-white relative z-20 text-right">
                <p className="text-xl font-serif font-light leading-[1.2] tracking-tight text-white/90">
                  {hoveredProjectIndex === -1 ? 'A complete ledger of past explorations, concepts, and retired interfaces.' : projectsData[hoveredProjectIndex ?? 0]?.hoverDesc}
                </p>
                
                <span className="mt-4 text-[11px] uppercase tracking-[0.3em] font-sans font-bold text-[#D4AF37]">
                  {hoveredProjectIndex === -1 ? 'Exploration · Concepts' : projectsData[hoveredProjectIndex ?? 0]?.hoverTags}
                </span>

                <div className="flex items-center gap-2 mt-8 text-[#D4AF37] uppercase tracking-widest text-[10px] font-bold group cursor-pointer" onClick={() => handlePlayClick(hoveredProjectIndex ?? 0)}>
                  <span className="group-hover:translate-x-1 transition-transform duration-300">
                    {hoveredProjectIndex === -1 ? 'Explore archive' : 'Explore conquest'}
                  </span>
                  <svg className="w-3 h-3 group-hover:translate-x-2 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
