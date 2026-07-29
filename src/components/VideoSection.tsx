import { useRef, useState, useEffect, useMemo, useTransition } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import projectsData from '../data/projects.json';
import CardWarpTool from './CardWarpTool';

gsap.registerPlugin(ScrollTrigger);

gsap.registerPlugin(ScrollTrigger);

const CONQUESTS_PARALLAX_PAN = 0.45;
const CARD_PERSPECTIVE_TRANSFORM =
  'matrix3d(2.55717361,0.05358082,0,0.00035934,0.11459554,1.79705301,0,-0.00011427,0,0,1,0,-143.59375,-238.359375,0,1)';
const PIXI_CARD_SETTINGS_KEY = 'pixiConquestsCardSettings_v1';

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

  // --- PERSPECTIVE CONTROL TOOL STATE ---
  const [use3D, setUse3D] = useState(false);
  const [showTool, setShowTool] = useState(false);
  const [showPixiCorners, setShowPixiCorners] = useState(false);
  const [pixiSettingsSaved, setPixiSettingsSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [pixiCardScale, setPixiCardScale] = useState(1);
  const [pixiCardPosition, setPixiCardPosition] = useState({ x: 0, y: 0 });
  const [conquestsCharacterPosition, setConquestsCharacterPosition] = useState({ x: 140, y: 0 });
  const [conquestsCharacterScale, setConquestsCharacterScale] = useState(1);
  const [conquestsMonitorTransform, setConquestsMonitorTransform] = useState({ x: 0, y: 75, scale: 1 });
  const [conquestsPlanTransform, setConquestsPlanTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [conquestsTitleTransform, setConquestsTitleTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [pixiCorners, setPixiCorners] = useState({
    tl: { x: 0, y: 0 },
    tr: { x: 0, y: 44 },
    bl: { x: 85, y: 11 },
    br: { x: -23, y: 2 },
  });

  // 2D Matrix Mode defaults: matrix(1, 0.052, 0.065, 1, 0, 0)
  const [matrixA, setMatrixA] = useState(1);
  const [matrixB, setMatrixB] = useState(0.052);
  const [matrixC, setMatrixC] = useState(0.065);
  const [matrixD, setMatrixD] = useState(1);
  const [matrixTx, setMatrixTx] = useState(0);
  const [matrixTy, setMatrixTy] = useState(0);

  // 3D Perspective Mode defaults
  const [perspective, setPerspective] = useState(1000);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [rotateZ, setRotateZ] = useState(0);
  const [skewX, setSkewX] = useState(3.7);
  const [skewY, setSkewY] = useState(3.0);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PIXI_CARD_SETTINGS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.corners) setPixiCorners(saved.corners);
      if (typeof saved.scale === 'number') setPixiCardScale(saved.scale);
      if (saved.position) setPixiCardPosition(saved.position);
      if (saved.characterPosition) setConquestsCharacterPosition(saved.characterPosition);
      if (typeof saved.characterScale === 'number') setConquestsCharacterScale(saved.characterScale);
      if (saved.monitorTransform) setConquestsMonitorTransform(saved.monitorTransform);
      if (saved.planTransform) setConquestsPlanTransform(saved.planTransform);
      if (saved.titleTransform) setConquestsTitleTransform(saved.titleTransform);
    } catch {
      // Ignore malformed or unavailable browser storage.
    }
  }, []);

  useEffect(() => {
    const applyCorners = () => {
      (window as any).avatarController?.updateConquestsCardCorners?.(pixiCorners);
    };
    applyCorners();
    window.addEventListener('avatar-controller-ready', applyCorners);
    return () => window.removeEventListener('avatar-controller-ready', applyCorners);
  }, [pixiCorners]);

  useEffect(() => {
    const applyScale = () => {
      (window as any).avatarController?.updateConquestsCardScale?.(pixiCardScale);
    };
    applyScale();
    window.addEventListener('avatar-controller-ready', applyScale);
    return () => window.removeEventListener('avatar-controller-ready', applyScale);
  }, [pixiCardScale]);

  useEffect(() => {
    const applyPosition = () => {
      (window as any).avatarController?.updateConquestsCardPosition?.(pixiCardPosition);
    };
    applyPosition();
    window.addEventListener('avatar-controller-ready', applyPosition);
    return () => window.removeEventListener('avatar-controller-ready', applyPosition);
  }, [pixiCardPosition]);

  useEffect(() => {
    const applyCharacterPosition = () => {
      (window as any).avatarController?.updateConquestsAvatarPosition?.(
        conquestsCharacterPosition,
      );
    };
    applyCharacterPosition();
    window.addEventListener('avatar-controller-ready', applyCharacterPosition);
    return () => window.removeEventListener('avatar-controller-ready', applyCharacterPosition);
  }, [conquestsCharacterPosition]);

  useEffect(() => {
    const applySceneTransforms = () => {
      const controller = (window as any).avatarController;
      controller?.updateConquestsAvatarScale?.(conquestsCharacterScale);
      controller?.updateConquestsMonitorTransform?.(conquestsMonitorTransform);
      controller?.updateConquestsPlanTransform?.(conquestsPlanTransform);
      controller?.updateConquestsTitleTransform?.(conquestsTitleTransform);
    };
    applySceneTransforms();
    window.addEventListener('avatar-controller-ready', applySceneTransforms);
    return () => window.removeEventListener('avatar-controller-ready', applySceneTransforms);
  }, [conquestsCharacterScale, conquestsMonitorTransform, conquestsPlanTransform, conquestsTitleTransform]);

  const transformStyle = use3D
    ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) skewX(${skewX}deg) skewY(${skewY}deg) translate3d(${translateX}px, ${translateY}px, 0px)`
    : `matrix(${matrixA}, ${matrixB}, ${matrixC}, ${matrixD}, ${matrixTx}, ${matrixTy})`;

  const resetTransform = () => {
    setMatrixA(1);
    setMatrixB(0.052);
    setMatrixC(0.065);
    setMatrixD(1);
    setMatrixTx(0);
    setMatrixTy(0);

    setPerspective(1000);
    setRotateX(0);
    setRotateY(0);
    setRotateZ(0);
    setSkewX(3.7);
    setSkewY(3.0);
    setTranslateX(0);
    setTranslateY(0);
  };

  const copyToClipboard = () => {
    const perspectiveLine = use3D ? `perspective: ${perspective}px;\n` : '';
    const cssText = `${perspectiveLine}transform: ${transformStyle};`;
    navigator.clipboard.writeText(cssText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  // --------------------------------------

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

  // --- CARD MOUSE PARALLAX ---
  const cardParallaxMouseX = useRef(0);
  const cardParallaxMouseY = useRef(0);
  const cardParallaxCurrentX = useRef(0);
  const cardParallaxCurrentY = useRef(0);
  const cardParallaxRafRef = useRef<number | null>(null);
  const latestTransformStyle = useRef('');
  const warpActiveRef = useRef(false);
  // Stores the card's BCR before diving, so we can animate back to it on close
  const cardOriginalRectRef = useRef<DOMRect | null>(null);
  const diveActiveRef = useRef(false);
  // Permanent card perspective; the warp tool may still preview adjustments at runtime.
  const savedWarpRef = useRef<string>(CARD_PERSPECTIVE_TRANSFORM);

  // Keep latestTransformStyle and parallax perspective in sync with state
  const latestPerspective = useRef(1000);
  const latestUse3D = useRef(false);
  useEffect(() => {
    latestTransformStyle.current = transformStyle;
    latestPerspective.current = perspective;
    latestUse3D.current = use3D;
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      cardParallaxMouseX.current = e.clientX / window.innerWidth - 0.5;
      cardParallaxMouseY.current = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const tick = () => {
      cardParallaxCurrentX.current += (cardParallaxMouseX.current - cardParallaxCurrentX.current) * 0.05;
      cardParallaxCurrentY.current += (cardParallaxMouseY.current - cardParallaxCurrentY.current) * 0.05;
      const offsetX = cardParallaxCurrentX.current * -25;
      const offsetY = cardParallaxCurrentY.current * -25;
      if (menuBorderWrapperRef.current && isDesktop && !warpActiveRef.current && !diveActiveRef.current) {
        // Only apply 3D warp transform if menu overlay is actually visible / active on Step 1+
        const overlay = menuOverlayRef.current;
        const isVisible = overlay && overlay.style.visibility !== 'hidden' && parseFloat(overlay.style.opacity || '0') > 0.05;

        if (isVisible) {
          // Use saved corner-warp as base when available, otherwise fall back to slider transform
          const baseTransform = savedWarpRef.current || latestTransformStyle.current;
          // Put baseTransform FIRST so the homography matrix applies correctly relative to element's transform origin
          menuBorderWrapperRef.current.style.transform = `${baseTransform} translate3d(${offsetX}px, ${offsetY}px, 0)`.trim();
          // Perspective only applies when using the 3D slider (not when a warp matrix is active)
          menuBorderWrapperRef.current.style.perspective = (!savedWarpRef.current && latestUse3D.current) ? `${latestPerspective.current}px` : '';
          menuBorderWrapperRef.current.style.perspectiveOrigin = '50% 50%';
        } else {
          menuBorderWrapperRef.current.style.transform = '';
          menuBorderWrapperRef.current.style.perspective = '';
        }
      }
      cardParallaxRafRef.current = requestAnimationFrame(tick);
    };
    cardParallaxRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (cardParallaxRafRef.current !== null) cancelAnimationFrame(cardParallaxRafRef.current);
    };
  }, [isDesktop]);
  // --- END CARD MOUSE PARALLAX ---


  const closeProjectView = () => {
    isProjectContentActive.current = false;
    setImagesReady(false);

    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }

    // @ts-ignore
    if (window.lenis) window.lenis.start();

    const closeTl = gsap.timeline();
    const card = menuBorderWrapperRef.current;
    const orig = cardOriginalRectRef.current;

    // Fade out project content first
    closeTl.to(projectContentRef.current, {
      opacity: 0,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: () => {
        gsap.set(projectContentRef.current, { autoAlpha: 0, opacity: 0, x: 0, pointerEvents: 'none' });
        setActiveProjectIndex(null);
      }
    }, 0);

    // Shrink card back to original BCR and restore positioning
    if (card && orig && diveActiveRef.current) {
      closeTl.to(card, {
        top: orig.top,
        left: orig.left,
        width: orig.width,
        height: orig.height,
        borderRadius: 0,
        duration: 1.0,
        ease: 'power3.inOut',
        onComplete: () => {
          // Restore card to normal flow positioning
          gsap.set(card, {
            position: '',
            top: '',
            left: '',
            width: '',
            height: '',
            zIndex: '',
            overflow: '',
            maxWidth: '',
          });
          diveActiveRef.current = false;
          warpActiveRef.current = false;
        }
      }, 0.2);
    }

    // Restore the Conquests composition after closing the project.
    const avatarProxy = { pan: (window as any).avatarController?.parallaxPan ?? 0, dp: (window as any).avatarController?.diveProgress ?? 0 };
    closeTl.to(avatarProxy, {
      pan: CONQUESTS_PARALLAX_PAN,
      dp: 0,
      duration: 1.0,
      ease: 'power3.inOut',
      onUpdate: () => {
        if ((window as any).avatarController) {
          (window as any).avatarController.updateParallaxPan(avatarProxy.pan);
          (window as any).avatarController.updateDiveProgress(avatarProxy.dp);
        }
      }
    }, 0);

    closeTl.to('#main-nav', { opacity: 1, duration: 1.0, ease: 'power3.inOut' }, 0);

    // Fade the menu back in
    closeTl.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current, artisanIntroRef.current], {
      opacity: 1, duration: 0.8, ease: 'power2.inOut'
    }, 0.5);

    closeTl.to(menuBorderWrapperRef.current, {
      backgroundColor: 'rgb(74, 44, 29)',
      duration: 0.8,
      ease: 'power2.inOut'
    }, 0.5);

    closeTl.add(() => {
      gsap.set(menuBorderWrapperRef.current, { opacity: 0 });
      (window as any).avatarController?.updateConquestsCardOpacity?.(1);
    }, 1.2);

    const slider = document.getElementById('diveSliderContainer');
    if (slider) closeTl.to(slider, { opacity: 1, pointerEvents: 'auto', duration: 0.8, ease: 'power2.inOut' }, 0.5);
  };

  useGSAP(() => {
    if (!sectionRef.current || !windowRef.current || !menuOverlayRef.current) return;

    // Set initial states
    // Removed windowRef scaling, it starts full screen.

    gsap.set(menuOverlayRef.current, {
      opacity: 0,
      autoAlpha: 0,
      pointerEvents: 'none',
    });

    const tl = gsap.timeline({ paused: true });

    // ---- STEP 1: Time 0 -> 1 (Logo to Intro Text) ----
    const avatarProxy = {
      brightness: 1,
      bgOpacity: 0,
      parallaxPan: 0,
      cardOpacity: 0,
      conquestsProgress: 0,
    };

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
        if ((window as any).avatarController.updateConquestsCardOpacity) {
          (window as any).avatarController.updateConquestsCardOpacity(avatarProxy.cardOpacity);
        }
        if ((window as any).avatarController.updateConquestsCompositionProgress) {
          (window as any).avatarController.updateConquestsCompositionProgress(avatarProxy.conquestsProgress);
        }
      }
    };

    // Initial state
    tl.set('.text-0-container', { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }, 0);
    tl.set('.text-1-container', { opacity: 0 }, 0);
    tl.set(sceneContainerRef.current, { scale: 1, transformOrigin: '35% 50%' }, 0);
    tl.set(avatarProxy, {
      parallaxPan: 0,
      cardOpacity: 0,
      conquestsProgress: 0,
      onUpdate: applyPixiState,
    }, 0);

    // Transition 0 -> 1 (Identity to Menu)

    // Keep the character comfortably framed while drawing focus to the left-hand screen.
    tl.to(sceneContainerRef.current, {
      scale: 1.23,
      duration: 1,
      ease: 'power2.inOut',
    }, 0);

    // Fade out initial text
    tl.to('.text-0-container', { opacity: 0, y: -20, filter: 'blur(4px)', duration: 0.4 }, 0);

    // Shift the layered composition slightly right so the left-hand screen stays prominent.
    tl.to(avatarProxy, {
      parallaxPan: CONQUESTS_PARALLAX_PAN,
      conquestsProgress: 1,
      onUpdate: applyPixiState,
      duration: 1,
      ease: 'power2.inOut',
    }, 0);
    tl.set(avatarProxy, { cardOpacity: 1, onUpdate: applyPixiState }, 0.3);

    // Reveal Left Menu Overlay
    tl.to(menuOverlayRef.current, {
      autoAlpha: 1,
      pointerEvents: 'none',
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

    // Scroll to section
    if (sectionRef.current) {
      // @ts-ignore
      if (window.lenis) {
        // @ts-ignore
        window.lenis.scrollTo(sectionRef.current, { duration: 1.0 });
      } else {
        sectionRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }

    const card = menuBorderWrapperRef.current;
    const isDesktopDive = window.innerWidth >= 1024 && card;

    if (isDesktopDive) {
      // --- DIVE INTO CARD ANIMATION ---
      warpActiveRef.current = true;
      diveActiveRef.current = true;

      // Preserve the Pixi card's starting bounds for the reverse transition.
      // The replacement surface itself starts fullscreen and transparent.
      const avatarController = (window as any).avatarController;
      const pixiBounds = avatarController?.getConquestsCardScreenBounds?.();
      const fallbackRect = card.getBoundingClientRect();
      const rect = pixiBounds || fallbackRect;
      cardOriginalRectRef.current = new DOMRect(rect.left, rect.top, rect.width, rect.height);

      gsap.set(card, {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        maxWidth: 'none',
        zIndex: 500,
        transform: 'none',
        overflow: 'hidden',
        opacity: 0,
      });
      gsap.set([menuHeaderRef.current, menuListRef.current, menuDescRef.current], { opacity: 0 });

      const diveTl = gsap.timeline();

      // Stage 1: push the actual monitor and its attached Pixi card toward the
      // viewer while the character moves naturally out of the composition.
      const avatarProxy = {
        pan: avatarController?.parallaxPan ?? CONQUESTS_PARALLAX_PAN,
        dp: avatarController?.diveProgress ?? 0,
      };
      diveTl.to(avatarProxy, {
        pan: 2.5,
        dp: 0.82,
        duration: 2.8,
        ease: 'power2.inOut',
        onUpdate: () => {
          if ((window as any).avatarController) {
            (window as any).avatarController.updateParallaxPan(avatarProxy.pan);
            (window as any).avatarController.updateDiveProgress(avatarProxy.dp);
          }
        }
      }, 0);

      // Stage 2 overlaps the camera dive: the replacement surface is already
      // fullscreen and gradually takes over while the monitor is still moving.
      diveTl.to(card, {
        opacity: 1,
        duration: 1.35,
        ease: 'sine.inOut',
      }, 1.15);

      diveTl.to('#main-nav', { opacity: 0.15, duration: 1.6, ease: 'sine.inOut' }, 0);

    } else {
      // --- MOBILE: original slide-in behavior ---
      (window as any).avatarController?.updateConquestsCardOpacity?.(0);
      gsap.to([menuHeaderRef.current, menuDescRef.current, menuLinesRef.current, menuListRef.current, artisanIntroRef.current], {
        opacity: 0, duration: 0.5, ease: 'power2.out'
      });
      gsap.to(menuBorderWrapperRef.current, {
        borderColor: 'rgba(255,255,255,0)',
        backgroundColor: 'rgba(74,44,29,0)',
        duration: 0.5,
      });
      gsap.to('#main-nav', { opacity: 0.3, duration: 1.2, ease: 'power3.inOut' });

      const diveTl = gsap.timeline();
      diveTl.set(projectContentRef.current, { autoAlpha: 1, x: '100%', pointerEvents: 'auto' }, 0);
      diveTl.to(projectContentRef.current, { x: '0%', duration: 1.2, ease: 'power3.inOut' }, 0);
      diveTl.add(() => {
        setActiveProjectIndex(index);
        // @ts-ignore
        if (window.lenis) window.lenis.stop();
      }, 0.2);
      diveTl.add(() => { setImagesReady(true); }, 1.2);
    }

    const slider = document.getElementById('diveSliderContainer');
    if (slider) gsap.to(slider, { opacity: 0, pointerEvents: 'none', duration: 0.5, ease: 'power2.out' });
  };

  useEffect(() => {
    const handlePixiSelection = (event: Event) => {
      const index = (event as CustomEvent<{ index: number }>).detail.index;
      handlePlayClick(index);
    };

    window.addEventListener('pixi-conquest-select', handlePixiSelection);
    return () => window.removeEventListener('pixi-conquest-select', handlePixiSelection);
  }, []);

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
          <div className="absolute inset-0 w-full h-full initial-zoom-animation origin-[60%_50%]">
            {children}
          </div>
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
            className="absolute inset-0 z-[600] flex justify-end items-stretch pointer-events-none invisible"
            style={{ opacity: 0 }}
          >

            <div
              id="project-scroll-modal"
              className="w-[100vw] h-full bg-[#f4f1e1] overflow-y-auto overflow-x-hidden relative shadow-[-20px_0_40px_rgba(0,0,0,0.15)] pointer-events-auto"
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

          {/* Scroll Sequence Text 0 (Identity Lockup) */}
          <div className="text-0-container absolute inset-0 flex items-center justify-center z-20 pointer-events-none opacity-100">

            <div className="relative flex flex-col items-center mt-[25vh] md:mt-[32vh]">
              {/* Subtle dark ambient gradient to separate text from background */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] md:w-[70vw] h-[50vh] bg-[radial-gradient(ellipse_at_center,_rgba(0,0,0,0.6)_0%,_rgba(0,0,0,0)_60%)] blur-2xl -z-10 mix-blend-multiply opacity-80 pointer-events-none"></div>

              <div className="flex flex-col items-center text-center text-white">

                {/* SVG Logo (Main Component) */}
                <img src="/assets/yzd6.svg" className="w-[360px] md:w-[560px] h-auto object-contain opacity-100" style={{ filter: 'invert(1)' }} alt="YZD Logo" />

                {/* Subtitle */}
                <p className="text-xl md:text-2xl font-serif italic lowercase opacity-80 mt-1 tracking-wide">
                  product designer
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Screen Blueprint Construction Lines */}
        <div
          ref={menuLinesRef}
          className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center hidden lg:flex opacity-50"
          style={{ opacity: 0 }}
        >
          {/* Center Blueprint Circle */}
          <div className="absolute w-[100vw] aspect-square border-[1px] border-white/10 rounded-full"></div>
        </div>

        {/* Renaissance Edition Overlay Menu (LEFT SIDE) */}
        <div
          ref={menuOverlayRef}
          className="absolute inset-y-0 left-0 w-full lg:w-[45%] pointer-events-none z-30 flex items-center justify-start lg:pl-[6vw]"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <div
            ref={menuBorderWrapperRef}
            className="relative w-[480px] aspect-video max-w-[90vw] flex flex-col justify-center pointer-events-none bg-[#4A2C1D] px-6 py-6 lg:origin-top-left"
            style={{ opacity: 0 }}
          >

            {/* Header */}
            <div className="text-white mb-2">
              <h1 ref={menuHeaderRef} className="text-4xl font-semibold tracking-tighter leading-[0.9]" style={{ opacity: 0, transform: 'translateY(20px)' }}>
                The<br />
                <span className="italic font-serif font-medium text-[1.2em]">Conquests</span>
              </h1>
            </div>

            {/* Menu List */}
            <div className="mt-4 pointer-events-auto w-full">
              <ul ref={menuListRef} className="flex flex-col w-full pr-4 mt-2" style={{ opacity: 0, transform: 'translateY(20px)' }}>
                {projectsData.slice(0, 6).map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between group cursor-pointer py-1.5 transition-colors"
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

                      <span ref={el => menuItemsRef.current[i] = el} className={`font-serif text-xl md:text-[22px] tracking-wide leading-none transition-all duration-300 ${hoveredProjectIndex === i ? 'text-white font-bold transform translate-x-2' : 'text-white/80 font-semibold'}`}>
                        {item.name.charAt(0).toUpperCase() + item.name.slice(1).toLowerCase()}
                      </span>
                    </div>
                    <span className={`text-[10px] font-sans font-bold tracking-widest transition-colors duration-300 ${hoveredProjectIndex === i ? 'text-[#D4AF37]' : 'text-white/60'}`}>
                      0{i + 1}
                    </span>
                  </li>
                ))}

                {/* The Archive */}
                <li
                  className="flex items-center justify-between group cursor-pointer mt-1 py-1.5 transition-colors"
                  onClick={() => handlePlayClick(-1)}
                  onMouseEnter={() => setHoveredProjectIndex(-1)}
                  onMouseLeave={() => setHoveredProjectIndex(null)}
                >
                  <div className="flex items-center gap-4">
                    <div className="relative flex items-center justify-center w-3 h-3">
                      <div className={`absolute w-1.5 h-1.5 rotate-45 transition-all duration-300 ${hoveredProjectIndex === -1 ? 'bg-[#D4AF37] scale-150' : 'bg-white/30'}`}></div>
                      <div className={`absolute w-3 h-3 border rotate-45 transition-all duration-300 ${hoveredProjectIndex === -1 ? 'border-[#D4AF37]/50 scale-125' : 'border-transparent'}`}></div>
                    </div>
                    <span className={`text-lg font-serif tracking-wide leading-none transition-all duration-300 ${hoveredProjectIndex === -1 ? 'text-white font-bold transform translate-x-2' : 'text-white/80 font-semibold'}`}>
                      The Archive
                    </span>
                  </div>
                  <span className={`text-[10px] font-sans font-bold tracking-widest transition-colors duration-300 ${hoveredProjectIndex === -1 ? 'text-[#D4AF37]' : 'text-white/60'}`}>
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
          className="absolute inset-y-0 right-0 w-full lg:w-[45%] pointer-events-none z-30 hidden lg:flex flex-col justify-end items-end text-right lg:pr-[6vw] pb-[12vh]"
          style={{ opacity: 0 }}
        >

          <div className="relative w-full max-w-[360px] ml-auto">
            {/* The Artisan Base Layer (Provides intrinsic height) */}
            <div className={`relative w-full flex flex-col justify-center items-end transition-opacity duration-300 ${hoveredProjectIndex === null ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
              <h1 className="text-4xl font-semibold tracking-tighter leading-[0.9] text-white mb-6 text-right">
                Meet the<br />
                <span className="italic font-serif font-medium text-[1.2em]">Artisan</span>
              </h1>

              <div ref={menuDescRef} className="flex flex-col items-end text-white relative z-20 text-right">
                <p className="text-[15px] md:text-[17px] font-medium leading-relaxed text-white">
                  7+ years shaping <span className="italic font-light text-[#E5DCC5]">distinctive</span><br />
                  digital products through strategy,<br />
                  craft and <span className="italic font-light text-[#E5DCC5]">independent thought.</span>
                </p>
                <div className="flex flex-col gap-3 mt-8 w-full">
                  <div className="flex justify-between items-center w-full border-b border-white/5 pb-2">
                    <div className="text-[13px] md:text-sm font-sans font-semibold text-white/90">Years shaping digital products</div>
                    <div className="text-xl md:text-2xl font-bold font-serif text-[#D4AF37] text-right min-w-[2rem]">7</div>
                  </div>
                  <div className="flex justify-between items-center w-full border-b border-white/5 pb-2">
                    <div className="text-[13px] md:text-sm font-sans font-semibold text-white/90">Products & experiences delivered</div>
                    <div className="text-xl md:text-2xl font-bold font-serif text-[#D4AF37] text-right min-w-[2rem]">30</div>
                  </div>
                  <div className="flex justify-between items-center w-full pb-2">
                    <div className="text-[13px] md:text-sm font-sans font-semibold text-white/90">AI workflows & prototypes</div>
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

      {/* Floating Perspective Control Tool */}
      <div className="fixed bottom-6 right-6 z-[9999] pointer-events-auto flex flex-col items-end gap-2">
        {showPixiCorners && (
          <div className="w-[340px] bg-black/95 border border-[#D4AF37]/50 rounded-xl p-4 shadow-2xl text-white font-sans">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-sm font-bold text-[#D4AF37]">Pixi Card Corners</div>
                <div className="text-[10px] text-white/50">Offsets in card-texture pixels</div>
              </div>
              <button
                onClick={() => setShowPixiCorners(false)}
                className="text-white/60 hover:text-white px-2"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 rounded-lg border border-blue-400/30 bg-blue-400/5 p-3">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-blue-200">
                Character position · Screen 2
              </div>
              {(['x', 'y'] as const).map((axis) => (
                <label key={axis} className="mb-3 block last:mb-0">
                  <span className="mb-1 flex justify-between text-[10px] text-white/60">
                    <span>{axis.toUpperCase()} offset</span>
                    <span className="font-mono text-blue-300">
                      {conquestsCharacterPosition[axis]}px
                    </span>
                  </span>
                  <input
                    type="range"
                    min={axis === 'x' ? -500 : -300}
                    max={axis === 'x' ? 500 : 300}
                    step="1"
                    value={conquestsCharacterPosition[axis]}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setConquestsCharacterPosition((current) => ({
                        ...current,
                        [axis]: value,
                      }));
                    }}
                    className="h-1 w-full cursor-pointer appearance-none rounded bg-white/15 accent-blue-400"
                  />
                </label>
              ))}
              <label className="mt-3 block border-t border-white/10 pt-3">
                <span className="mb-1 flex justify-between text-[10px] text-white/60">
                  <span>Scale</span>
                  <span className="font-mono text-blue-300">{conquestsCharacterScale.toFixed(2)}×</span>
                </span>
                <input
                  type="range"
                  min="0.5"
                  max="1.8"
                  step="0.01"
                  value={conquestsCharacterScale}
                  onChange={(event) => setConquestsCharacterScale(Number(event.target.value))}
                  className="h-1 w-full cursor-pointer appearance-none rounded bg-white/15 accent-blue-400"
                />
              </label>
            </div>

            {[
              {
                label: 'Monitor + desk',
                value: conquestsMonitorTransform,
                setValue: setConquestsMonitorTransform,
              },
              {
                label: 'Plan · right',
                value: conquestsPlanTransform,
                setValue: setConquestsPlanTransform,
              },
              {
                label: 'Conquests title',
                value: conquestsTitleTransform,
                setValue: setConquestsTitleTransform,
              },
            ].map((group) => (
              <div key={group.label} className="mb-4 rounded-lg border border-violet-400/30 bg-violet-400/5 p-3">
                <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-violet-200">
                  {group.label}
                </div>
                {(['x', 'y'] as const).map((axis) => (
                  <label key={axis} className="mb-3 block">
                    <span className="mb-1 flex justify-between text-[10px] text-white/60">
                      <span>{axis.toUpperCase()} offset</span>
                      <span className="font-mono text-violet-300">{group.value[axis]}px</span>
                    </span>
                    <input
                      type="range"
                      min="-500"
                      max="500"
                      step="1"
                      value={group.value[axis]}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        group.setValue((current) => ({ ...current, [axis]: value }));
                      }}
                      className="h-1 w-full cursor-pointer appearance-none rounded bg-white/15 accent-violet-400"
                    />
                  </label>
                ))}
                <label className="block">
                  <span className="mb-1 flex justify-between text-[10px] text-white/60">
                    <span>Scale</span>
                    <span className="font-mono text-violet-300">{group.value.scale.toFixed(2)}×</span>
                  </span>
                  <input
                    type="range"
                      min={group.label === 'Conquests title' ? '0.4' : '0.5'}
                      max={group.label === 'Conquests title' ? '2.5' : '1.8'}
                    step="0.01"
                    value={group.value.scale}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      group.setValue((current) => ({ ...current, scale: value }));
                    }}
                    className="h-1 w-full cursor-pointer appearance-none rounded bg-white/15 accent-violet-400"
                  />
                </label>
              </div>
            ))}

            <label className="mb-4 block rounded-lg border border-[#D4AF37]/25 bg-[#D4AF37]/5 p-3">
              <span className="mb-2 flex justify-between text-[11px] font-bold uppercase tracking-widest text-white/80">
                <span>Card scale</span>
                <span className="font-mono text-[#D4AF37]">{pixiCardScale.toFixed(2)}×</span>
              </span>
              <input
                type="range"
                min="0.4"
                max="1.8"
                step="0.01"
                value={pixiCardScale}
                onChange={(event) => setPixiCardScale(Number(event.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded bg-white/15 accent-[#D4AF37]"
              />
            </label>

            <div className="mb-4 rounded-lg border border-[#D4AF37]/25 bg-[#D4AF37]/5 p-3">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-white/80">
                Card position
              </div>
              {(['x', 'y'] as const).map((axis) => (
                <label key={axis} className="mb-3 block last:mb-0">
                  <span className="mb-1 flex justify-between text-[10px] text-white/60">
                    <span>{axis.toUpperCase()} offset</span>
                    <span className="font-mono text-[#D4AF37]">{pixiCardPosition[axis]}px</span>
                  </span>
                  <input
                    type="range"
                    min="-500"
                    max="500"
                    step="1"
                    value={pixiCardPosition[axis]}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setPixiCardPosition((current) => ({ ...current, [axis]: value }));
                    }}
                    className="h-1 w-full cursor-pointer appearance-none rounded bg-white/15 accent-[#D4AF37]"
                  />
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
                <div key={corner} className="rounded-lg border border-white/10 bg-white/5 p-2">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-white/80">
                    {corner}
                  </div>
                  {(['x', 'y'] as const).map((axis) => (
                    <label key={axis} className="mb-2 block last:mb-0">
                      <span className="mb-1 flex justify-between text-[10px] text-white/60">
                        <span>{axis.toUpperCase()}</span>
                        <span className="font-mono text-[#D4AF37]">{pixiCorners[corner][axis]}</span>
                      </span>
                      <input
                        type="range"
                        min="-180"
                        max="180"
                        step="1"
                        value={pixiCorners[corner][axis]}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          setPixiCorners((current) => ({
                            ...current,
                            [corner]: { ...current[corner], [axis]: value },
                          }));
                        }}
                        className="h-1 w-full cursor-pointer appearance-none rounded bg-white/15 accent-[#D4AF37]"
                      />
                    </label>
                  ))}
                </div>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  setPixiCardScale(1);
                  setPixiCardPosition({ x: 0, y: 0 });
                  setConquestsCharacterPosition({ x: 140, y: 0 });
                  setConquestsCharacterScale(1);
                  setConquestsMonitorTransform({ x: 0, y: 75, scale: 1 });
                  setConquestsPlanTransform({ x: 0, y: 0, scale: 1 });
                  setConquestsTitleTransform({ x: 0, y: 0, scale: 1 });
                  setPixiCorners({
                    tl: { x: 0, y: 0 },
                    tr: { x: 0, y: 44 },
                    bl: { x: 85, y: 11 },
                    br: { x: -23, y: 2 },
                  });
                }}
                className="flex-1 rounded border border-white/20 px-3 py-2 text-[11px] font-bold hover:bg-white/10"
              >
                Reset
              </button>
              <button
                onClick={() => navigator.clipboard.writeText(JSON.stringify({
                  scale: pixiCardScale,
                  position: pixiCardPosition,
                  characterPosition: conquestsCharacterPosition,
                  characterScale: conquestsCharacterScale,
                  monitorTransform: conquestsMonitorTransform,
                  planTransform: conquestsPlanTransform,
                  titleTransform: conquestsTitleTransform,
                  corners: pixiCorners,
                }))}
                className="flex-1 rounded bg-[#D4AF37] px-3 py-2 text-[11px] font-bold text-black hover:bg-[#c7a431]"
              >
                Copy values
              </button>
              <button
                onClick={() => {
                  localStorage.setItem(PIXI_CARD_SETTINGS_KEY, JSON.stringify({
                    scale: pixiCardScale,
                    position: pixiCardPosition,
                    characterPosition: conquestsCharacterPosition,
                    characterScale: conquestsCharacterScale,
                    monitorTransform: conquestsMonitorTransform,
                    planTransform: conquestsPlanTransform,
                    titleTransform: conquestsTitleTransform,
                    corners: pixiCorners,
                  }));
                  setPixiSettingsSaved(true);
                  window.setTimeout(() => setPixiSettingsSaved(false), 1800);
                }}
                className={`flex-1 rounded px-3 py-2 text-[11px] font-bold transition-colors ${
                  pixiSettingsSaved
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-black hover:bg-white/85'
                }`}
              >
                {pixiSettingsSaved ? 'Saved!' : 'Save'}
              </button>
            </div>
          </div>
        )}

        <button
          onClick={() => setShowPixiCorners((visible) => !visible)}
          className="rounded-full border border-[#D4AF37]/50 bg-[#1A2436]/95 px-4 py-2 text-xs font-semibold text-white shadow-lg"
        >
          ◇ Pixi Card Corners
        </button>

        {/* Corner Warp Tool */}
        <CardWarpTool
          cardRef={menuBorderWrapperRef}
          onActiveChange={(active) => { warpActiveRef.current = active; }}
          onSave={(matrix3d) => { savedWarpRef.current = matrix3d; }}
          onClear={() => { savedWarpRef.current = CARD_PERSPECTIVE_TRANSFORM; }}
        />
        {!showTool ? (
          <button
            onClick={() => setShowTool(true)}
            className="flex items-center gap-2 bg-[#4A2C1D]/90 border border-[#D4AF37]/50 text-white rounded-full px-4 py-2 hover:bg-[#4A2C1D] transition-colors shadow-lg shadow-black/50 text-xs font-semibold"
          >
            <span>🛠️</span>
            <span>Tweak Perspective</span>
          </button>
        ) : (
          <div className="w-[300px] bg-black/90 backdrop-blur-md border border-[#D4AF37]/40 rounded-xl p-4 shadow-2xl flex flex-col gap-3 max-h-[85vh] overflow-y-auto text-white text-xs font-sans">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <span className="font-serif font-bold text-sm tracking-wide text-[#D4AF37]">Card Transform Tool</span>
              <button
                onClick={() => setShowTool(false)}
                className="text-white/60 hover:text-white transition-colors text-sm font-bold px-1"
              >
                ✕
              </button>
            </div>

            {/* Mode Selector */}
            <div className="flex bg-white/5 rounded p-0.5">
              <button
                onClick={() => setUse3D(false)}
                className={`flex-1 py-1 rounded text-center font-medium transition-colors ${!use3D ? 'bg-[#D4AF37] text-black' : 'text-white/70 hover:text-white'}`}
              >
                2D Matrix
              </button>
              <button
                onClick={() => setUse3D(true)}
                className={`flex-1 py-1 rounded text-center font-medium transition-colors ${use3D ? 'bg-[#D4AF37] text-black' : 'text-white/70 hover:text-white'}`}
              >
                3D Perspective
              </button>
            </div>

            {/* Sliders Container */}
            <div className="flex flex-col gap-3 overflow-y-auto max-h-[40vh] pr-1">
              {!use3D ? (
                <>
                  {/* 2D Matrix Controls */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Matrix B (Skew Y / Rotate)</span>
                      <span className="font-mono text-[#D4AF37]">{matrixB.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min="-0.2"
                      max="0.2"
                      step="0.001"
                      value={matrixB}
                      onChange={(e) => setMatrixB(parseFloat(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Matrix C (Skew X)</span>
                      <span className="font-mono text-[#D4AF37]">{matrixC.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min="-0.2"
                      max="0.2"
                      step="0.001"
                      value={matrixC}
                      onChange={(e) => setMatrixC(parseFloat(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Matrix A (Scale X)</span>
                      <span className="font-mono text-[#D4AF37]">{matrixA.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.2"
                      step="0.001"
                      value={matrixA}
                      onChange={(e) => setMatrixA(parseFloat(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Matrix D (Scale Y)</span>
                      <span className="font-mono text-[#D4AF37]">{matrixD.toFixed(3)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.2"
                      step="0.001"
                      value={matrixD}
                      onChange={(e) => setMatrixD(parseFloat(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Translate X (tx)</span>
                      <span className="font-mono text-[#D4AF37]">{matrixTx}px</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      step="1"
                      value={matrixTx}
                      onChange={(e) => setMatrixTx(parseInt(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Translate Y (ty)</span>
                      <span className="font-mono text-[#D4AF37]">{matrixTy}px</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      step="1"
                      value={matrixTy}
                      onChange={(e) => setMatrixTy(parseInt(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </>
              ) : (
                <>
                  {/* 3D Perspective Controls */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Perspective</span>
                      <span className="font-mono text-[#D4AF37]">{perspective}px</span>
                    </div>
                    <input
                      type="range"
                      min="300"
                      max="2000"
                      step="10"
                      value={perspective}
                      onChange={(e) => setPerspective(parseInt(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Rotate X</span>
                      <span className="font-mono text-[#D4AF37]">{rotateX}°</span>
                    </div>
                    <input
                      type="range"
                      min="-45"
                      max="45"
                      step="1"
                      value={rotateX}
                      onChange={(e) => setRotateX(parseInt(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Rotate Y</span>
                      <span className="font-mono text-[#D4AF37]">{rotateY}°</span>
                    </div>
                    <input
                      type="range"
                      min="-45"
                      max="45"
                      step="1"
                      value={rotateY}
                      onChange={(e) => setRotateY(parseInt(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Rotate Z</span>
                      <span className="font-mono text-[#D4AF37]">{rotateZ}°</span>
                    </div>
                    <input
                      type="range"
                      min="-45"
                      max="45"
                      step="1"
                      value={rotateZ}
                      onChange={(e) => setRotateZ(parseInt(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Skew X</span>
                      <span className="font-mono text-[#D4AF37]">{skewX}°</span>
                    </div>
                    <input
                      type="range"
                      min="-20"
                      max="20"
                      step="0.1"
                      value={skewX}
                      onChange={(e) => setSkewX(parseFloat(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Skew Y</span>
                      <span className="font-mono text-[#D4AF37]">{skewY}°</span>
                    </div>
                    <input
                      type="range"
                      min="-20"
                      max="20"
                      step="0.1"
                      value={skewY}
                      onChange={(e) => setSkewY(parseFloat(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Translate X</span>
                      <span className="font-mono text-[#D4AF37]">{translateX}px</span>
                    </div>
                    <input
                      type="range"
                      min="-150"
                      max="150"
                      step="1"
                      value={translateX}
                      onChange={(e) => setTranslateX(parseInt(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>Translate Y</span>
                      <span className="font-mono text-[#D4AF37]">{translateY}px</span>
                    </div>
                    <input
                      type="range"
                      min="-150"
                      max="150"
                      step="1"
                      value={translateY}
                      onChange={(e) => setTranslateY(parseInt(e.target.value))}
                      className="w-full accent-[#D4AF37] bg-white/10 h-1 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Generated CSS String */}
            <div className="flex flex-col gap-1.5 mt-1">
              <span className="text-[10px] text-white/50">Generated CSS:</span>
              <div className="bg-white/5 p-2 rounded border border-white/10 font-mono text-[9px] break-all select-all">
                {use3D && <>perspective: {perspective}px;<br /></>}
                transform: {transformStyle};
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 mt-1">
              <button
                onClick={copyToClipboard}
                className={`flex-1 py-1.5 rounded font-bold text-center transition-colors text-[11px] ${copied ? 'bg-green-600 text-white' : 'bg-[#D4AF37] text-black hover:bg-[#Bfa030]'}`}
              >
                {copied ? 'Copied!' : 'Copy CSS'}
              </button>
              <button
                onClick={resetTransform}
                className="px-3 py-1.5 rounded border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-colors text-[11px] font-medium"
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
