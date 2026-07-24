import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

export default function VideoSection({ children }: { children?: React.ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const menuOverlayRef = useRef<HTMLDivElement>(null);
  const htmlOverlayRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const text1Ref = useRef<HTMLDivElement>(null);
  const text2Ref = useRef<HTMLDivElement>(null);
  const sceneContainerRef = useRef<HTMLDivElement>(null);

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
      if (currentStep >= BUFFER_STEP && e.deltaY > 0) return;

      // If they are scrolling up and the page is scrolled down, let it scroll up normally
      if (window.scrollY > 0 && e.deltaY < 0) return;

      // Otherwise, we are in the presentation! Prevent normal scroll.
      e.preventDefault();

      if (isAnimating) return;

      if (e.deltaY > 50 && currentStep < BUFFER_STEP) {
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
      } else if (e.deltaY < -50 && currentStep > 0) {
        // Scroll Up
        isAnimating = true;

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
    // Fade out menu
    gsap.to(menuOverlayRef.current, {
      opacity: 0,
      pointerEvents: 'none',
      duration: 0.2
    });

    const diveTl = gsap.timeline();

    // 1. PixiJS Scene Dive
    diveTl.to({ p: 0 }, {
      p: 1,
      duration: 3.0,
      ease: 'power2.inOut',
      onUpdate: function () {
        const diveProgress = this.targets()[0].p;
        // @ts-ignore
        if (window.avatarController) {
          // @ts-ignore
          window.avatarController.updateDiveProgress(diveProgress);
        }
      }
    }, 0);

    // 2. HTML Container Scale to Full Screen
    diveTl.fromTo(htmlOverlayRef.current, {
      opacity: 0,
      scale: 0.25,
      width: '100vw',
      height: '100vh',
      top: '50%',
      left: '50%',
      xPercent: -50,
      yPercent: -50
    }, {
      opacity: 1,
      scale: 1,
      duration: 3.0,
      ease: 'power2.inOut'
    }, 0);

    // 3. HTML Container Shrink to Top-Right
    diveTl.to(htmlOverlayRef.current, {
      width: '85vw',
      height: '90vh',
      top: '0%',
      left: '100%',
      xPercent: -100,
      yPercent: 0,
      duration: 1.0,
      ease: 'power2.inOut'
    }, 3.0); // Starts right after the dive finishes

    // 4. Menu Fade In (Bottom Left)
    diveTl.fromTo(menuRef.current, {
      opacity: 0,
      y: 50
    }, {
      opacity: 1,
      y: 0,
      duration: 1.0,
      ease: 'power2.out'
    }, 3.0);
  };

  const menuItems = [
    { name: "Sidekick", numeral: "I" },
    { name: "Agentic", numeral: "II" },
    { name: "Online", numeral: "III" },
    { name: "Retail", numeral: "IV" },
    { name: "Marketing", numeral: "V" },
    { name: "Checkout", numeral: "VI" },
    { name: "Operations", numeral: "VII" },
    { name: "Shop app", numeral: "VIII" },
    { name: "B2B", numeral: "IX" },
    { name: "Finance", numeral: "X" },
    { name: "Shipping", numeral: "XI" },
    { name: "Developer", numeral: "XII" },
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

        {/* HTML Project Overlay (Starts on the PC screen, scales to full screen) */}
        <div
          ref={htmlOverlayRef}
          className="absolute shadow-2xl overflow-hidden z-20 flex flex-col bg-white"
          style={{ opacity: 0, top: '50%', left: '50%', transform: 'translate(-50%, -50%) scale(0.25)' }}
        >
          {/* Iframe Content */}
          <div className="flex-1 w-full relative flex flex-col items-center justify-center p-8">
            <h1 className="text-4xl font-bold tracking-tighter mb-4">Fikra Project</h1>
            <p className="text-gray-500 max-w-md text-center mb-8">This container has dynamically docked to the top right corner!</p>
            <div className="w-full max-w-3xl h-64 bg-white shadow-sm border border-gray-100 rounded-lg p-6">
              <div className="w-1/3 h-4 bg-gray-200 rounded mb-4"></div>
              <div className="w-full h-3 bg-gray-100 rounded mb-2"></div>
              <div className="w-5/6 h-3 bg-gray-100 rounded mb-2"></div>
              <div className="w-4/6 h-3 bg-gray-100 rounded"></div>
            </div>
          </div>
        </div>

        {/* Scroll Sequence Text 1 */}
        <div ref={text1Ref} className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none" style={{ opacity: 0 }}>
          <h2 className="text-5xl font-serif text-white tracking-tight drop-shadow-lg">
            AI doesn't replace creativity.
          </h2>
        </div>

        {/* Scroll Sequence Text 2 */}
        <div ref={text2Ref} className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none" style={{ opacity: 0 }}>
          <h2 className="text-5xl font-serif text-white tracking-tight drop-shadow-lg">
            It gives you superpowers.
          </h2>
        </div>

        {/* Renaissance Edition Overlay Menu */}
        <div
          ref={menuOverlayRef}
          className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center"
        >
          <div className="relative w-[30vw] h-[60vh] max-w-6xl border-2 border-white/80 p-12 flex flex-col pointer-events-none">
            
            {/* Blueprint Construction Lines */}
            <div className="absolute top-[-2px] left-1/2 -translate-x-1/2 w-[100vw] h-[1px] bg-white/20"></div>
            <div className="absolute bottom-[-2px] left-1/2 -translate-x-1/2 w-[100vw] h-[1px] bg-white/20"></div>
            <div className="absolute left-[-2px] top-1/2 -translate-y-1/2 h-[100vh] w-[1px] bg-white/20"></div>
            <div className="absolute right-[-2px] top-1/2 -translate-y-1/2 h-[100vh] w-[1px] bg-white/20"></div>

            {/* Header */}
            <div className="text-white">
              <h1 className="text-6xl font-bold tracking-tighter leading-[0.9]">
                The<br/>
                Imperial<br/>
                C<span className="italic font-serif font-medium">on</span>quest
              </h1>
            </div>

            {/* Menu List and Text */}
            <div className="mt-auto pointer-events-auto w-full">
              <div className="mb-6 text-white/90">
                <p className="text-xl font-serif font-light max-w-sm leading-tight">
                  A new world of commerce.<br/>
                  150+ product updates.
                </p>
              </div>

              <ul className="flex flex-col gap-1 w-full">
                {menuItems.map((item, i) => (
                  <li key={i} className="flex items-center justify-between group cursor-pointer" onClick={handlePlayClick}>
                    <span className="text-white text-xl font-bold tracking-tight group-hover:text-white/70 transition-colors">
                      {item.name}
                    </span>
                    <span className="text-white/60 font-serif text-sm">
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
