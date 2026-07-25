import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

export default function VideoSection({ children }: { children?: React.ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const sceneContainerRef = useRef<HTMLDivElement>(null);
  const htmlOverlayRef = useRef<HTMLDivElement>(null);
  const text1Ref = useRef<HTMLDivElement>(null);
  const text2Ref = useRef<HTMLDivElement>(null);
  const menuOverlayRef = useRef<HTMLDivElement>(null);

  // New refs for the complex menu animation
  const menuListRef = useRef<HTMLUListElement>(null);
  const menuHeaderRef = useRef<HTMLDivElement>(null);
  const menuDescRef = useRef<HTMLDivElement>(null);
  const menuLinesRef = useRef<HTMLDivElement>(null);
  const menuItemsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const menuNumeralsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const menuBorderWrapperRef = useRef<HTMLDivElement>(null);

  // Project Content
  const projectContentRef = useRef<HTMLDivElement>(null);
  const isProjectContentActive = useRef(false);
  const whiteFlashRef = useRef<HTMLDivElement>(null);

  const closeProjectView = () => {
    isProjectContentActive.current = false;
    gsap.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current], { opacity: 1, duration: 1, ease: 'power2.inOut' });
    gsap.to(menuBorderWrapperRef.current, { borderColor: 'rgba(255, 255, 255, 0.8)', duration: 1, ease: 'power2.inOut' });
    gsap.to(projectContentRef.current, { opacity: 0, y: 50, pointerEvents: 'none', duration: 1, ease: 'power2.inOut' });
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
    gsap.set(windowRef.current, {
      scale: 0.25,
      transformOrigin: 'bottom center',
    });

    gsap.set(menuOverlayRef.current, {
      opacity: 0,
      pointerEvents: 'none',
    });

    const tl = gsap.timeline({ paused: true });

    // Step 1: Window Scales to Full AND Text 1 Fades In
    tl.to(windowRef.current, { scale: 1, duration: 1 }, 0);
    tl.fromTo(text1Ref.current, { scale: 0.8, y: 20 }, { scale: 1.2, y: -20, duration: 2, ease: 'none' }, 0);
    tl.to(text1Ref.current, { opacity: 1, duration: 0.5 }, 0.5); // Fades in during the second half of the window scale
    tl.addPause(1);

    // Step 2: Text 1 Fades Out, Text 2 Fades In
    tl.to(text1Ref.current, { opacity: 0, duration: 0.5 }, 1);
    tl.fromTo(text2Ref.current, { scale: 0.8, y: 20 }, { scale: 1.2, y: -20, duration: 2, ease: 'none' }, 1);
    tl.to(text2Ref.current, { opacity: 1, duration: 0.5 }, 1);
    tl.addPause(2);

    // Step 3: Text 2 Fades Out, Menu Fades In, Scene Zooms Slightly
    tl.to(text2Ref.current, { opacity: 0, duration: 0.5 }, 2);
    tl.to(sceneContainerRef.current, { scale: 1.05, duration: 1, ease: 'power2.out' }, 2);
    tl.to(menuOverlayRef.current, {
      opacity: 1,
      pointerEvents: 'auto',
      ease: 'power2.out',
      duration: 1
    }, 2);
    tl.addPause(3);

    let currentStep = 0;
    let isAnimating = false;
    const TOTAL_STEPS = 3;
    const BUFFER_STEP = 4;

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

      if (e.deltaY > 15 && currentStep < BUFFER_STEP) {
        // Scroll Down
        isAnimating = true;
        currentStep++;

        if (currentStep <= TOTAL_STEPS) {
          // Normal slide transition
          tl.tweenTo(currentStep, { duration: 1, ease: "power2.inOut", onComplete: () => isAnimating = false });
        } else {
          // Reached Buffer Step. Don't animate, just absorb the scroll with an 800ms cooldown.
          setTimeout(() => { isAnimating = false; }, 800);
        }
      } else if (e.deltaY < -15 && currentStep > 0) {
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
          tl.tweenTo(currentStep, { duration: 1, ease: "power2.inOut", onComplete: () => isAnimating = false });
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
    };

  }, { scope: sectionRef });

  const handlePlayClick = () => {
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
    gsap.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current], {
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

  const menuItems = [
    { name: "Sidekick", numeral: "١" },
    { name: "Agentic", numeral: "٢" },
    { name: "Online", numeral: "٣" },
    { name: "Retail", numeral: "٤" },
    { name: "Marketing", numeral: "٥" },
    { name: "Checkout", numeral: "٦" },
    { name: "Operations", numeral: "٧" },
    { name: "Shop app", numeral: "٨" },
    { name: "B2B", numeral: "٩" },
    { name: "Finance", numeral: "١٠" },
    { name: "Shipping", numeral: "١١" },
    { name: "Developer", numeral: "١٢" },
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

        {/* White Flash Overlay */}
        <div ref={whiteFlashRef} className="absolute inset-0 bg-white z-[9999] pointer-events-none opacity-0"></div>

        {/* Project Content Modal */}
        <div
          ref={projectContentRef}
          className="absolute inset-0 z-40 flex justify-center items-center pointer-events-none p-10 lg:p-20"
          style={{ opacity: 0 }}
        >
          <div
            className="w-full max-w-[90vw] h-full bg-white rounded-none shadow-[0_0_80px_rgba(0,0,0,0.5)] overflow-hidden relative flex flex-row"
          >
            {/* Left Sidebar Menu */}
            <div className="w-64 lg:w-80 shrink-0 p-8 pb-12 flex flex-col justify-end h-full overflow-y-auto hidden md:flex z-10 relative">
              <div className="w-full mt-auto">
                <h3 className="text-gray-400 font-sans text-xs uppercase tracking-widest mb-6">Navigation</h3>
                <ul className="flex flex-col gap-0 w-full">
                  {menuItems.map((item, i) => (
                    <li key={i} className="flex items-center justify-between group cursor-pointer py-2 border-b border-gray-100/50 last:border-0 hover:pl-2 transition-all">
                      <span className="text-gray-900 font-medium text-base">{item.name}</span>
                      <span className="text-gray-400 text-lg" style={{ fontFamily: "'Amiri', serif" }}>{item.numeral}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Main Content Area */}
            <div
              className="flex-1 h-full overflow-y-auto relative scroll-smooth"
              onWheel={(e) => {
                const target = e.currentTarget;
                if (target.scrollTop === 0 && e.deltaY < -100) {
                  closeProjectView();
                }
                e.stopPropagation();
              }}
            >
              {/* Close Button */}
              <button
                onClick={closeProjectView}
                className="absolute top-6 right-6 z-50 p-2 px-4 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-black font-bold text-sm tracking-wide"
              >
                ← Return
              </button>

              {/* Content Container */}
              <div className="w-full max-w-5xl mx-auto flex flex-col pt-24 pb-32 px-4 lg:px-10">
                {/* Top Typography Row */}
                <div className="w-full flex flex-col justify-start pb-8">
                  <h1 className="text-[#2c2b2a] font-serif text-5xl lg:text-7xl mb-8 leading-[0.9] tracking-tight">
                    <span className="italic text-6xl lg:text-[110px] leading-[0.5] font-light mr-1">I</span>nsights, proactively delivered
                  </h1>

                  <h3 className="text-lg font-bold text-[#2c2b2a] mb-2 font-sans tracking-tight">Smart suggestions</h3>
                  <p className="text-[#4a4947] text-[22px] leading-tight mb-6 font-serif tracking-tight max-w-2xl">
                    Sidekick Pulse delivers personalized recommendations and next steps for your business using market trends and data from your store.
                  </p>

                  <div>
                    <button className="bg-white border border-[#2c2b2a]/20 text-[#2c2b2a] px-3 py-1 text-[11px] font-bold flex items-center gap-1.5 hover:bg-gray-50 transition-colors shadow-sm rounded-sm uppercase tracking-wide">
                      Read help doc <span className="text-[14px]">↗</span>
                    </button>
                  </div>
                </div>

                {/* Bottom Image Row */}
                <div className="w-full flex flex-col items-center justify-start relative flex-1 min-h-[500px]">
                  <div className="w-full h-full bg-white rounded-t-xl border border-gray-200 overflow-hidden flex flex-col">
                    {/* Fake UI Header */}
                    <div className="w-full h-12 bg-[#1A1A1A] flex items-center px-4 gap-4 shrink-0">
                      <div className="w-6 h-6 bg-white/20 rounded-full"></div>
                      <div className="w-48 h-6 bg-white/10 rounded-full"></div>
                    </div>
                    {/* Fake UI Body */}
                    <div className="flex-1 w-full flex bg-white h-full overflow-hidden">
                      {/* Sidebar */}
                      <div className="w-48 h-full border-r border-gray-100 bg-[#F6F6F6] p-4 flex flex-col gap-4 shrink-0">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => <div key={i} className="w-full h-3 bg-gray-200/50 rounded-full"></div>)}
                      </div>
                      {/* Main Content Area */}
                      <div className="flex-1 p-12 overflow-y-auto flex flex-col">
                        <h2 className="text-[40px] leading-[1.1] font-bold text-[#1A1A1A] mb-8 tracking-tight font-sans">New year momentum:<br />convert, bundle, and scale</h2>
                        <div className="w-full min-h-[300px] flex-1 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 shadow-inner"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Second Text Row */}
                <div className="w-full flex flex-col justify-start pt-24 pb-8">
                  <h2 className="text-[#2c2b2a] font-serif text-4xl lg:text-5xl mb-6 leading-[1.1] tracking-tight">
                    Seamless Integration & Performance
                  </h2>
                  <p className="text-[#4a4947] text-[20px] leading-relaxed mb-6 font-serif tracking-tight max-w-3xl">
                    Experience unparalleled speed and reliability. Our infrastructure is designed to handle immense scale while providing a buttery smooth experience for your end users. We've optimized every layer of the stack to ensure your store stays lightning fast during peak events.
                  </p>
                </div>

                {/* Second Image Row */}
                <div className="w-full flex flex-col items-center justify-start relative min-h-[400px]">
                  <div className="w-full h-full bg-white rounded-xl border border-gray-200 overflow-hidden flex">
                    <div className="w-1/2 p-12 flex flex-col justify-center border-r border-gray-100">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-green-400 to-blue-500 mb-6"></div>
                      <h3 className="text-2xl font-bold text-[#1A1A1A] mb-4">Global Edge Network</h3>
                      <p className="text-gray-500">Your content is served from the closest edge node to your customer, reducing latency by up to 80% worldwide.</p>
                    </div>
                    <div className="w-1/2 bg-gray-50 p-8 flex items-center justify-center">
                      <div className="w-full aspect-square rounded-full border-4 border-dashed border-gray-300 flex items-center justify-center relative">
                        <div className="w-3/4 aspect-square rounded-full bg-gradient-to-br from-blue-100 to-indigo-50 absolute"></div>
                        <div className="w-1/2 aspect-square rounded-full bg-blue-500 shadow-xl z-10 flex items-center justify-center">
                          <span className="text-white font-bold text-xl">99.99%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* Scroll Sequence Text 1 */}
        <div ref={text1Ref} className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none" style={{ opacity: 0 }}>
          <h2 className="text-5xl font-serif italic font-medium text-white tracking-tight drop-shadow-lg">
            AI doesn't replace creativity.
          </h2>
        </div>

        {/* Scroll Sequence Text 2 */}
        <div ref={text2Ref} className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none" style={{ opacity: 0 }}>
          <h2 className="text-5xl font-serif italic font-medium text-white tracking-tight drop-shadow-lg">
            It gives you superpowers.
          </h2>
        </div>

        {/* Renaissance Edition Overlay Menu */}
        <div
          ref={menuOverlayRef}
          className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center"
        >
          <div ref={menuBorderWrapperRef} className="relative w-[20vw] h-[60vh] max-w-6xl border-2 border-white/80 p-12 flex flex-col pointer-events-none">

            {/* Blueprint Construction Lines */}
            <div ref={menuLinesRef}>
              <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 w-[100vw] h-[1px] bg-white/20"></div>
              <div className="absolute bottom-[-2px] left-1/2 -translate-x-1/2 w-[100vw] h-[1px] bg-white/20"></div>
              <div className="absolute left-[-2px] top-1/2 -translate-y-1/2 h-[100vh] w-[1px] bg-white/20"></div>
              <div className="absolute right-[-2px] top-1/2 -translate-y-1/2 h-[100vh] w-[1px] bg-white/20"></div>
            </div>

            {/* Header */}
            <div ref={menuHeaderRef} className="text-white">
              <h1 className="text-6xl font-bold tracking-tighter leading-[0.9]">
                The<br />
                <span className="italic font-serif font-medium">Conquests</span>
              </h1>
            </div>

            {/* Menu List and Text */}
            <div className="mt-auto pointer-events-auto w-full">
              <div ref={menuDescRef} className="mb-6 text-white/90">
                <p className="text-xl font-serif font-light max-w-sm leading-tight">
                  A new world of commerce.<br />
                  150+ product updates.
                </p>
              </div>

              <ul ref={menuListRef} className="flex flex-col gap-1 w-64">
                {menuItems.map((item, i) => (
                  <li key={i} className="flex items-center justify-between group cursor-pointer" onClick={handlePlayClick}>
                    <span ref={el => menuItemsRef.current[i] = el} className="text-white text-xl font-bold tracking-tight group-hover:text-white/70 transition-colors">
                      {item.name}
                    </span>
                    <span
                      ref={el => menuNumeralsRef.current[i] = el}
                      className="text-white font-bold text-lg transition-colors group-hover:text-white/80"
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
