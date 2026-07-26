import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import projectsData from '../data/projects.json';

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
          el.play().catch(() => {});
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
  const activeProject = projectsData[activeProjectIndex];
  
  const projectContentRef = useRef<HTMLDivElement>(null);
  const isProjectContentActive = useRef(false);
  const whiteFlashRef = useRef<HTMLDivElement>(null);

  const closeProjectView = () => {
    isProjectContentActive.current = false;
    gsap.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current], { opacity: 1, duration: 1, ease: 'power2.inOut' });
    gsap.to(menuBorderWrapperRef.current, { borderColor: 'rgba(255, 255, 255, 0.8)', duration: 1, ease: 'power2.inOut' });
    gsap.to(projectContentRef.current, { opacity: 0, y: 50, pointerEvents: 'none', duration: 1, ease: 'power2.inOut' });
    if (projectContentRef.current?.firstElementChild) {
      gsap.to(projectContentRef.current.firstElementChild, { pointerEvents: 'none', duration: 1 });
    }
    gsap.to(darkOverlayRef.current, { opacity: 1, duration: 1, ease: 'power2.inOut' });
    const slider = document.getElementById('diveSliderContainer');
    if (slider) gsap.to(slider, { opacity: 1, pointerEvents: 'auto', duration: 1, ease: 'power2.inOut' });
    // @ts-ignore
    if (window.avatarController && window.avatarController.diveProgress > 0) {
      // @ts-ignore
      gsap.to({ p: window.avatarController.diveProgress }, { p: 0, duration: 1, onUpdate: function () { window.avatarController.updateDiveProgress(this.targets()[0].p); } });
    }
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
      // If we've reached the buffer step and they want to scroll down, let the page scroll normally!
      if (currentStep >= BUFFER_STEP && e.deltaY > 0) {
        // @ts-ignore
        if (window.lenis) window.lenis.start();
        return;
      }

      // If they are scrolling up and the page is scrolled down, let it scroll up normally
      if (window.scrollY > 0 && e.deltaY < 0) {
        // @ts-ignore
        if (window.lenis) window.lenis.start();
        return;
      }

      // Check if project content overlay is active and allows scrolling
      if (isProjectContentActive.current && projectContentRef.current) {
        const isAtTop = projectContentRef.current.scrollTop === 0;

        // Allow native scroll down, or scroll up if not at the very top
        if (e.deltaY > 0 || (e.deltaY < 0 && !isAtTop)) {
          // @ts-ignore
          if (window.lenis) window.lenis.stop(); // Keep page locked while scrolling inside modal
          return; // Do NOT preventDefault, let the browser scroll the modal div
        }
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

  }, { scope: sectionRef });

  const handlePlayClick = (index: number) => {
    setActiveProjectIndex(index);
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
    const diveObj = { p: 0 };

    // 1. PixiJS Scene Dive (initial 3.0s trajectory)
    diveTl.to(diveObj, {
      p: 1,
      duration: 3.0,
      ease: 'power2.inOut',
      onUpdate: function () {
        // @ts-ignore
        if (window.avatarController) {
          // @ts-ignore
          window.avatarController.updateDiveProgress(diveObj.p);
        }
      }
    }, 0);

    // 2. White Flash Transition (occurs while the scene is actively zooming)
    diveTl.to(whiteFlashRef.current, { opacity: 1, duration: 0.5, ease: 'power2.in' }, 1.4);

    // 3. Show Project Content instantly behind the flash at peak white
    diveTl.set(projectContentRef.current, {
      y: 0,
      opacity: 1,
      pointerEvents: 'auto'
    }, 1.9);

    diveTl.set(projectContentRef.current.firstElementChild, {
      pointerEvents: 'auto'
    }, 1.9);

    // 4. Snap the zoom to the end instantly while hidden by the white flash
    diveTl.add(() => {
      gsap.killTweensOf(diveObj);
      // @ts-ignore
      if (window.avatarController) window.avatarController.updateDiveProgress(1.0);
    }, 1.9);

    // 5. Fade out the white flash to reveal the modal while the zoom concludes
    diveTl.to(whiteFlashRef.current, { opacity: 0, duration: 0.7, ease: 'power2.out' }, 1.9);

    // 4. Fade out the debug slider container if it exists
    const slider = document.getElementById('diveSliderContainer');
    if (slider) {
      diveTl.to(slider, { opacity: 0, pointerEvents: 'none', duration: 0.5, ease: 'power2.out' }, 0);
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

        {/* White Flash Overlay */}
        <div ref={whiteFlashRef} className="absolute inset-0 bg-white z-[9999] pointer-events-none opacity-0"></div>

        {/* Project Content Modal */}
        <div
          ref={projectContentRef}
          className="absolute inset-0 z-40 flex justify-center items-center pointer-events-none bg-black/40 backdrop-blur-sm"
          style={{ opacity: 0 }}
        >
          <div
            className="w-full max-w-[95vw] h-[95vh] bg-white rounded-2xl shadow-2xl overflow-y-auto relative scroll-smooth"
            onWheel={(e) => {
              e.stopPropagation();
            }}
          >
            {/* Top Right Controls - Fixed within the scrolling container bounds */}
            <div className="sticky top-0 z-50 w-full flex justify-end p-8 pointer-events-none">
              <div className="flex items-center gap-6 pointer-events-auto">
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
            <div className="w-full max-w-7xl mx-auto flex flex-row items-start gap-12 lg:gap-20 pb-32 px-8 lg:px-12 -mt-16">
              
              {/* Sticky Left Sidebar Navigation */}
              <div className="w-40 shrink-0 sticky top-32 hidden md:flex flex-col pt-24">
                <h3 className="text-gray-400 font-sans text-[10px] uppercase tracking-widest mb-4">Navigation</h3>
                <ul className="flex flex-col gap-0 w-full">
                  {caseStudySections.map((item, i) => (
                    <li key={i} className="flex items-center justify-between group cursor-pointer py-[5px] transition-all">
                      <span className={`font-medium text-[13px] transition-colors ${i === 0 ? 'text-[#E53935]' : 'text-gray-400 hover:text-gray-900'}`}>{item.name}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Main Content Area */}
              <div className="flex-1 w-full max-w-5xl flex flex-col pt-24">
                {/* Top Typography Row */}
                <div className="w-full flex flex-col justify-start pb-8">
                  <h1 className="text-[#2c2b2a] font-sans text-5xl lg:text-7xl mb-8 leading-[0.9] tracking-tight uppercase">
                    {activeProject.name}
                  </h1>

                  <div className="flex gap-12 mb-6">
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Date</h3>
                      <p className="text-[#4a4947] text-sm font-sans tracking-tight">{activeProject.date}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Services</h3>
                      <p className="text-[#4a4947] text-sm font-sans tracking-tight">{activeProject.services}</p>
                    </div>
                  </div>

                  <p className="text-[#4a4947] text-[22px] leading-tight mb-6 font-sans tracking-tight max-w-2xl">
                    {activeProject.description}
                  </p>
                </div>

                {/* Bottom Image Row */}
                <div className="w-full flex flex-col items-center justify-start relative flex-1 min-h-[500px] bg-white rounded-t-xl overflow-hidden pb-24">
                  <div className="w-full flex flex-col gap-8">
                    {activeProject.images.map((src, idx) => {
                      const isVideo = src.toLowerCase().endsWith('.mp4');
                      if (isVideo) {
                        return (
                          <LazyVideo
                            key={idx}
                            src={src}
                            className="w-full h-auto rounded-lg"
                          />
                        );
                      }
                      return (
                        <img
                          key={idx}
                          src={src}
                          alt={`${activeProject.name} visual ${idx + 1}`}
                          className="w-full h-auto rounded-lg"
                        />
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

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

            {/* Menu List and Text */}
            <div className="mt-auto pointer-events-auto w-full">
              <div ref={menuDescRef} className="mb-4 text-white/90">
                <p className="text-sm font-serif font-light max-w-sm leading-tight">
                  A new world of commerce.<br />
                  150+ product updates.
                </p>
              </div>

              <ul ref={menuListRef} className="flex flex-col gap-0 w-full pr-2">
                {projectsData.map((item, i) => (
                  <li key={i} className="flex items-center justify-between group cursor-pointer py-[2px]" onClick={() => handlePlayClick(i)}>
                    <span ref={el => menuItemsRef.current[i] = el} className="text-white text-base font-semibold tracking-tight leading-none group-hover:text-white/70 transition-colors uppercase">
                      {item.name}
                    </span>
                    <span
                      ref={el => menuNumeralsRef.current[i] = el}
                      className="text-white font-semibold text-sm transition-colors group-hover:text-white/80"
                      style={{ fontFamily: "'Amiri', serif" }}
                    >
                      {item.numeral}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
