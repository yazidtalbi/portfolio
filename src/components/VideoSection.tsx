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
  const darkOverlayRef = useRef<HTMLDivElement>(null);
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

  const closeProjectView = () => {
    isProjectContentActive.current = false;
    setImagesReady(false); // Unmount heavy images immediately before reverse animation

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

    // Pan the scene back to center
    if (window.innerWidth >= 1024) {
      closeTl.to(sceneContainerRef.current, {
        x: '0vw',
        duration: 1.2,
        ease: 'power3.inOut'
      }, 0);
    }

    // Fade the menu back in
    closeTl.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current], {
      opacity: 1,
      duration: 1,
      ease: 'power2.inOut'
    }, 0.2);

    closeTl.to(menuBorderWrapperRef.current, {
      borderColor: 'rgba(255, 255, 255, 0.8)',
      duration: 1,
      ease: 'power2.inOut'
    }, 0.2);

    closeTl.to(darkOverlayRef.current, { opacity: 1, duration: 1, ease: 'power2.inOut' }, 0.2);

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
    const avatarProxy = { brightness: 1, bgOpacity: 0 };
    const applyPixiState = () => {
      if (typeof window !== "undefined" && (window as any).avatarController) {
        if ((window as any).avatarController.updateAvatarBrightness) {
          (window as any).avatarController.updateAvatarBrightness(avatarProxy.brightness);
        }
        if ((window as any).avatarController.updateBgOverlayOpacity) {
          (window as any).avatarController.updateBgOverlayOpacity(avatarProxy.bgOpacity);
        }
      }
    };

    // Initial state
    tl.set('.text-0-container', { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }, 0);
    tl.set('.text-1-container', { opacity: 0 }, 0);
    tl.set(sceneContainerRef.current, { scale: 1 }, 0);

    // Transition 0 -> 1 (Apply slight overlay)
    tl.to('.text-0-container', { opacity: 0, y: -20, filter: 'blur(4px)', duration: 0.4 }, 0);

    // Slight overlay fades in here
    tl.to(darkOverlayRef.current, { opacity: 0.8, duration: 1, ease: 'power2.inOut' }, 0);
    tl.to(avatarProxy, { brightness: 0.6, bgOpacity: 0.4, onUpdate: applyPixiState, duration: 1, ease: 'power2.inOut' }, 0);

    // Zoom in incredibly smoothly and slowly across BOTH screens!
    tl.to(sceneContainerRef.current, { scale: 1.08, duration: 2, ease: 'power1.inOut' }, 0);

    tl.to('.text-1-container', { opacity: 1, y: 0, duration: 0.01 }, 0.3);
    tl.fromTo('.intro-line',
      { y: 24, opacity: 0, filter: 'blur(4px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.4, stagger: 0.1, ease: 'power2.out' },
      0.3
    );
    tl.addPause(1);

    // ---- STEP 2: Time 1 -> 2 (Intro Text to Menu) ----
    tl.to('.text-1-container', { y: -40, duration: 1, ease: 'power2.inOut' }, 1);
    tl.to('.intro-line-fade', { opacity: 0, filter: 'blur(4px)', duration: 0.4, stagger: 0.05, ease: 'power2.inOut' }, 1);
    tl.to(['.intro-part-1', '.intro-part-3'], { opacity: 0, filter: 'blur(4px)', duration: 0.4, ease: 'power2.inOut' }, 1);
    tl.to('.intro-linger', { opacity: 0, filter: 'blur(4px)', duration: 0.5, ease: 'power2.inOut' }, 1.3);

    tl.to(menuOverlayRef.current, {
      opacity: 1,
      pointerEvents: 'auto',
      ease: 'power2.out',
      duration: 1
    }, 1);
    tl.addPause(2);

    let currentStep = 0;
    let isAnimating = false;
    const TOTAL_STEPS = 2;
    const BUFFER_STEP = 3;

    const handleWheel = (e: WheelEvent) => {
      // 1. If modal is open, NEVER let the page scroll!
      if (isProjectContentActive.current) {
        // @ts-ignore
        if (window.lenis) window.lenis.stop(); // Keep page locked
        return; // Allow the local Lenis instance on the modal to handle all scrolling
      }

      // 2. If we've reached the buffer step and they want to scroll down, let the page scroll normally!
      if (currentStep >= BUFFER_STEP && e.deltaY > 0) {
        // @ts-ignore
        if (window.lenis) window.lenis.start();
        return;
      }

      // 3. If they are scrolling up and we are at step 0 (the logo), let the page scroll up!
      if (window.scrollY > 0 && e.deltaY < 0 && currentStep === 0) {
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
          const duration = currentStep === 1 ? 2.5 : 1;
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
          const duration = currentStep === 0 ? 2.5 : 1;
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
    gsap.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current, darkOverlayRef.current], {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out'
    });
    gsap.to(menuBorderWrapperRef.current, {
      borderColor: 'rgba(255, 255, 255, 0)',
      duration: 0.5,
      ease: 'power2.out'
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

        {/* Dark Overlay for Text Legibility */}
        <div ref={darkOverlayRef} className="absolute inset-0 bg-black/40 z-10 pointer-events-none" style={{ opacity: 0 }}></div>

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
              className="w-[100vw] lg:w-[65vw] h-full bg-white overflow-y-auto overflow-x-hidden relative shadow-[-20px_0_40px_rgba(0,0,0,0.15)]"
            >
              {/* Top Right Controls - Fixed within the scrolling container bounds */}
              <div className="sticky top-0 z-50 w-full h-0 flex justify-end pointer-events-none">
                <div className="p-8 flex items-center gap-6 pointer-events-auto">
                  {/* Project Navigation */}
                  <div className="flex items-center gap-4 text-gray-400 font-serif text-sm">
                    <span className="tracking-widest uppercase text-[10px] font-sans font-bold">01 / 05</span>
                    <div className="flex items-center gap-2">
                      <button className="hover:text-black transition-colors px-2">→</button>
                      <button className="hover:text-black transition-colors px-2">→</button>
                    </div>
                  </div>

                  {/* All Conquests Button */}
                  <button
                    onClick={closeProjectView}
                    className="p-2 px-5 bg-[#1a1a1a] text-white hover:bg-black rounded-full transition-colors font-bold text-sm tracking-wide flex items-center gap-2 shadow-sm"
                  >
                    <span className="opacity-60 font-normal">←</span> All Conquests
                  </button>
                </div>
              </div>

              {/* Layout Wrapper */}
              <div className="w-full flex flex-col items-start bg-white min-h-full">

                {/* Main Content Area */}
                <div className="w-full flex flex-col">
                  {activeProjectIndex === -1 ? (
                    <div className="w-full max-w-7xl mx-auto flex flex-col gap-32 pb-24 px-12 pt-32">
                      <div className="w-full flex flex-col justify-start">
                        <h1 className="text-[#2c2b2a] font-sans text-5xl lg:text-7xl mb-4 leading-[0.9] tracking-tight uppercase">
                          The Archive
                        </h1>
                        <p className="text-[#4a4947] text-[22px] leading-tight font-sans tracking-tight max-w-2xl">
                          A collection of other digital works, brand identities, and experiments.
                        </p>
                      </div>
                      {projectsData.slice(6).map((proj, i) => (
                        <div key={i} className="flex flex-col">
                          <div className="w-full flex flex-col justify-start pb-16">
                            <h2 className="text-[#2c2b2a] font-sans text-4xl lg:text-5xl mb-6 leading-[0.9] tracking-tight uppercase">
                              {proj.name}
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-8 md:gap-16">
                              <div>
                                <h3 className="text-xl md:text-2xl font-medium tracking-tight text-black">About the project</h3>
                              </div>
                              <div className="flex flex-col gap-8">
                                <p className="text-lg md:text-xl leading-relaxed text-[#222]">
                                  {proj.description}
                                </p>
                                <div className="flex flex-col gap-3 mt-4">
                                  <h3 className="text-sm text-gray-400">Services</h3>
                                  <div className="flex flex-wrap gap-3">
                                    {proj.services.split(',').map((service, idx) => (
                                      <span key={idx} className="px-4 py-2 bg-[#f5f5f5] rounded-full text-sm font-medium text-black">
                                        {service.trim()}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="w-full flex flex-col items-center justify-start relative flex-1 min-h-[300px] bg-white overflow-hidden pt-4">
                            <div className="w-full flex flex-col gap-12 md:gap-24">
                              {proj.images.map((src, idx) => {
                                if (!imagesReady) return <div key={idx} className="w-full min-h-[500px] bg-[#f5f5f5]" />;
                                const isVideo = src.toLowerCase().endsWith('.mp4');
                                if (isVideo) {
                                  return <LazyVideo key={idx} src={src} className="w-full h-auto shadow-sm" />;
                                }
                                return <img key={idx} src={src} alt={`${proj.name} visual ${idx + 1}`} loading="lazy" decoding="async" className="w-full h-auto" />;
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : activeProject && (
                    <>
                      {/* Introduction Block (Color of the project) */}
                      <div className="w-full min-h-[60vh] bg-[#0b1c3c] text-white flex flex-col justify-end py-16 px-12 relative">
                        <div className="w-full max-w-3xl mt-32">
                          <span className="text-sm md:text-base font-medium block mb-6 opacity-80 uppercase tracking-widest">{activeProject.name}</span>
                          <h1 className="text-3xl md:text-5xl lg:text-7xl font-serif italic font-medium leading-[1.1] tracking-tight mb-8">
                            {activeProject.hoverDesc || activeProject.description.split('.')[0] + '.'}
                          </h1>
                        </div>

                        <div className="absolute bottom-12 right-12 text-right">
                          <span className="text-[10px] md:text-xs tracking-widest uppercase opacity-80 font-bold">
                            {activeProject.shortCategory?.split('·')[0].trim() || 'Project'} • {activeProject.date}
                          </span>
                        </div>
                      </div>
                    {/* Dynamic Content Blocks */}
                    {activeProject.content && activeProject.content.map((block: any, idx: number) => {
                      if (block.type === 'intro_text') {
                        return (
                          <div key={idx} className="w-full bg-white px-12 pt-24 md:pt-32 pb-16 flex justify-center">
                            <div className="w-full max-w-4xl flex flex-col items-start gap-8 text-left">
                              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-medium tracking-tight text-black">{block.title || 'About the project'}</h2>
                              <p className="font-sans text-[18px] md:text-[22px] lg:text-[26px] leading-[1.4] tracking-tight text-gray-800 text-justify">
                                {block.text}
                              </p>
                              {block.services && (
                                <div className="flex flex-col items-start gap-4 mt-8 w-full">
                                  <h3 className="text-sm text-gray-400 font-medium">Services</h3>
                                  <div className="flex flex-wrap justify-start gap-3">
                                    {block.services.split(',').map((service: string, i: number) => (
                                      <span key={i} className="px-5 py-2.5 bg-[#f5f5f5] rounded-full text-sm font-semibold text-black tracking-wide">
                                        {service.trim()}
                                      </span>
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
                          <div key={idx} className="w-full bg-white px-12 py-16 flex justify-center">
                            <div className="w-full max-w-4xl flex flex-col items-start gap-8 text-left">
                              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-medium tracking-tight text-black">{block.title}</h2>
                              <p className="font-sans text-[18px] md:text-[22px] lg:text-[26px] leading-[1.4] tracking-tight text-gray-800 text-justify">
                                {block.text}
                              </p>
                            </div>
                          </div>
                        );
                      }

                      if (block.type === 'quote') {
                        return (
                          <div key={idx} className="w-full py-24 md:py-32 px-12 flex flex-col items-center justify-center overflow-visible">
                            <div className="w-full max-w-5xl bg-[#f2cc7c] relative px-12 py-8 md:py-12 lg:py-16 flex items-center min-h-[160px] z-10">
                              {/* Left Text */}
                              <div className="w-full md:w-[70%] z-10 relative text-left">
                                <p className="text-lg md:text-2xl lg:text-3xl font-serif font-medium text-[#161512] leading-[1.4] tracking-tight max-w-4xl">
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
                              <div key={idx} className="w-full flex flex-col items-center justify-start relative flex-1 bg-white py-24">
                                <div className="w-full max-w-[1440px] flex flex-col gap-12 md:gap-32">
                                  {block.images.map((src: string, i: number) => {
                                    if (!imagesReady) return <div key={i} className="w-full min-h-[600px] bg-[#f5f5f5]" />;
                                    const isVideo = src.toLowerCase().endsWith('.mp4');
                                    if (isVideo) {
                                      return (
                                        <LazyVideo
                                          key={i}
                                          src={src}
                                          className="w-full h-auto"
                                        />
                                      );
                                    }
                                    return (
                                      <img
                                        key={i}
                                        src={src}
                                        loading="lazy"
                                        decoding="async"
                                        alt={`${activeProject.name} visual ${i + 1}`}
                                        className="w-full h-auto"
                                      />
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

        {/* Scroll Sequence Text 1 */}
        <div className="text-1-container absolute inset-0 flex items-center justify-center z-20 pointer-events-none opacity-0">
          <div className="flex flex-col items-center justify-center text-center max-w-5xl px-8 font-serif text-[clamp(12px,3.2vw,48px)] leading-[1.1] tracking-tight">

            <div className="overflow-hidden pb-2 -mb-2">
              <div className="intro-line inline-block text-white whitespace-nowrap">
                <span className="intro-part-1 hidden"></span>
                <span className="intro-linger font-semibold pr-1">7+ years shaping distinctive</span>
              </div>
            </div>

            <div className="overflow-hidden pb-2 -mb-2">
              <div className="intro-line intro-line-fade inline-block text-white whitespace-nowrap">
                digital products through strategy,
              </div>
            </div>

            <div className="overflow-hidden pb-2 -mb-2">
              <div className="intro-line intro-line-fade inline-block text-white whitespace-nowrap">
                craft and <span className="font-semibold italic">independent thought.</span>
              </div>
            </div>

          </div>
        </div>


        {/* Renaissance Edition Overlay Menu */}
        <div
          ref={menuOverlayRef}
          className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center"
        >
          <div ref={menuBorderWrapperRef} className="relative w-[340px] max-w-[90vw] h-[640px] max-h-[70vh] border-2 border-white/80 p-6 flex flex-col pointer-events-none">

            {/* Blueprint Construction Lines */}
            <div ref={menuLinesRef}>
              <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 w-[100vw] h-[1px] bg-white/20"></div>
              <div className="absolute bottom-[-2px] left-1/2 -translate-x-1/2 w-[100vw] h-[1px] bg-white/20"></div>
              <div className="absolute left-[-2px] top-1/2 -translate-y-1/2 h-[100vh] w-[1px] bg-white/20"></div>
              <div className="absolute right-[-2px] top-1/2 -translate-y-1/2 h-[100vh] w-[1px] bg-white/20"></div>
              {/* Kissing Blueprint Circles */}
              <div className="absolute right-1/2 top-1/2 -translate-y-1/2 w-[100vw] aspect-square border-[1px] border-white/10 rounded-full"></div>
              <div className="absolute left-1/2 top-1/2 -translate-y-1/2 w-[100vw] aspect-square border-[1px] border-white/10 rounded-full"></div>

              {/* Center Blueprint Circles */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] aspect-square border-[1px] border-white/10 rounded-full"></div>
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] aspect-square border-[1px] border-white/10 rounded-full"></div>

              {/* Symmetrical Diagonals */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[200vw] h-[1px] bg-white/10 rotate-[30deg]"></div>
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[200vw] h-[1px] bg-white/10 -rotate-[30deg]"></div>
            </div>

            {/* Header */}
            <div ref={menuHeaderRef} className="text-white mb-2">
              <h1 className="text-4xl font-semibold tracking-tighter leading-[0.9]">
                The<br />
                <span className="italic font-serif font-medium text-[1.2em]">Conquests</span>
              </h1>
            </div>

            {/* Hover Info Space */}
            <div className="flex-1 w-full relative">
              {projectsData.slice(0, 6).map((item, i) => (
                <div
                  key={i}
                  className={`absolute inset-0 flex flex-col justify-center transition-opacity duration-200 ${hoveredProjectIndex === i ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                >
                  <h3 className="uppercase text-sm font-semibold tracking-wider mb-1 text-white/90">{item.name}</h3>
                  <p className="font-serif italic text-white/70 mb-1 leading-snug">{item.hoverDesc}</p>
                  <p className="text-[10px] text-white/50 uppercase tracking-widest">{item.hoverTags}</p>
                </div>
              ))}
            </div>

            {/* Menu List and Text */}
            <div className="mt-auto pointer-events-auto w-full">
              <div ref={menuDescRef} className="mb-4 text-white/90">
                <p className="text-sm font-serif font-light max-w-sm leading-tight">
                  Products shaped through strategy,<br />
                  craft and independent thought.
                </p>
              </div>

              <ul ref={menuListRef} className="flex flex-col gap-0 w-full pr-4">
                {projectsData.slice(0, 6).map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between group cursor-pointer py-[3px]"
                    onClick={() => handlePlayClick(i)}
                    onMouseEnter={() => setHoveredProjectIndex(i)}
                    onMouseLeave={() => setHoveredProjectIndex(null)}
                  >
                    <span ref={el => menuItemsRef.current[i] = el} className="text-white text-base font-semibold tracking-tight leading-none group-hover:text-white/70 transition-colors uppercase">
                      {item.name}
                    </span>
                    <span
                      ref={el => menuNumeralsRef.current[i] = el}
                      className="text-white font-semibold text-2xl transition-colors group-hover:text-white/80 w-10 text-right pr-2"
                      style={{ fontFamily: "'Amiri', serif" }}
                    >
                      {item.numeral}
                    </span>
                  </li>
                ))}

                {/* The Archive */}
                <li
                  className="flex items-center justify-between group cursor-pointer py-[4px] mt-4 pt-4 border-t border-white/20"
                  onClick={() => handlePlayClick(-1)}
                >
                  <span className="text-white/60 text-[13px] font-semibold tracking-widest leading-none group-hover:text-white/90 transition-colors uppercase">
                    The Archive
                  </span>
                  <span className="text-white/50 text-[11px] font-medium tracking-wide transition-colors group-hover:text-white/80 italic">
                    5 more works
                  </span>
                </li>
              </ul>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
