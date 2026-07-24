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

  useGSAP(() => {
    if (!sectionRef.current || !windowRef.current || !menuOverlayRef.current) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top top',
        end: '+=150%', // 150vh for the window scale
        scrub: true,
        pin: true,
        onUpdate: (self) => {
          // Window scales from 0.25 to 1.0 based on scroll
          const windowScale = 0.25 + (0.75 * self.progress);
          gsap.set(windowRef.current, { scale: windowScale });
        }
      }
    });

    // Set initial state of the window to be small at the bottom center
    gsap.set(windowRef.current, {
      scale: 0.25,
      transformOrigin: 'bottom center',
    });

    // Set menu initially hidden
    gsap.set(menuOverlayRef.current, {
      opacity: 0,
      pointerEvents: 'none',
    });

    // Fade in the menu right at the end of the scroll (when window is full screen)
    tl.to(menuOverlayRef.current, {
      opacity: 1,
      pointerEvents: 'auto',
      ease: 'power2.out',
    }, 0.9); // Starts at 90% of the timeline

  }, { scope: sectionRef });

  const handlePlayClick = () => {
    // Fade out menu
    gsap.to(menuOverlayRef.current, {
      opacity: 0,
      pointerEvents: 'none',
      duration: 0.2
    });

    const diveTl = gsap.timeline();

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
        <div className="absolute inset-0 w-full h-full">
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

        {/* Renaissance Edition Overlay Menu */}
        <div
          ref={menuOverlayRef}
          className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center p-12"
        >
          <div className="relative w-full h-full max-w-7xl max-h-[90vh] border border-white/30 p-12 flex flex-col pointer-events-none">
            
            {/* Header */}
            <div className="text-white">
              <h1 className="text-7xl font-bold tracking-tighter leading-[0.9]">
                The<br/>
                Ren<span className="italic font-serif font-medium">ai</span>ssance<br/>
                Edition
              </h1>
            </div>

            {/* Middle Text */}
            <div className="mt-24 text-white/90">
              <p className="text-2xl font-serif max-w-sm leading-tight">
                A new world of commerce.<br/>
                150+ product updates.
              </p>
            </div>

            {/* Menu List */}
            <div className="mt-auto pointer-events-auto">
              <ul className="flex flex-col gap-1 w-fit">
                {menuItems.map((item, i) => (
                  <li key={i} className="flex items-center justify-between gap-12 group cursor-pointer" onClick={handlePlayClick}>
                    <span className="text-white text-3xl font-bold tracking-tight group-hover:text-white/70 transition-colors">
                      {item.name}
                    </span>
                    <span className="text-white/60 font-serif text-lg">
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
