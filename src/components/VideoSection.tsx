import { useRef, useState, useEffect, useMemo, useTransition } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import projectsData from '../data/projects.json';
import CardWarpTool from './CardWarpTool';
import VisitFootballCaseStudy from './VisitFootballCaseStudy';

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
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileArtisanRef = useRef<HTMLDivElement>(null);
  const artisanIntroRef = useRef<HTMLDivElement>(null);
  const artisanDetailRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  const isArtisanDetailOpenRef = useRef(false);
  const closeArtisanDetailRef = useRef<() => void>(() => { });

  const setMobileMenuVisible = (open: boolean) => {
    const menu = mobileMenuRef.current;
    if (!menu) return;
    gsap.to(menu, {
      autoAlpha: open ? 1 : 0,
      duration: 0.42,
      ease: open ? 'power3.out' : 'power2.in',
      pointerEvents: open ? 'auto' : 'none',
    });
    document.body.classList.toggle('mobile-project-menu-open', open);
    window.dispatchEvent(new CustomEvent('mobile-project-menu-state', { detail: { open } }));
  };

  useEffect(() => {
    const toggleMenu = () => {
      if (window.innerWidth < 1024) {
        document.getElementById('mobile-conquests')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      const isOpen = Boolean(mobileMenuRef.current && parseFloat(getComputedStyle(mobileMenuRef.current).opacity) > 0.5);
      setMobileMenuVisible(!isOpen);
    };
    window.addEventListener('toggle-mobile-project-menu', toggleMenu);
    return () => window.removeEventListener('toggle-mobile-project-menu', toggleMenu);
  }, []);

  const setMobileArtisanVisible = (open: boolean) => {
    const profile = mobileArtisanRef.current;
    if (!profile) return;
    if (open) setMobileMenuVisible(false);
    gsap.to(profile, {
      autoAlpha: open ? 1 : 0,
      y: open ? 0 : 24,
      duration: 0.48,
      ease: 'power3.out',
      pointerEvents: open ? 'auto' : 'none',
    });
    document.body.classList.toggle('mobile-project-menu-open', open);
  };

  // New refs for the complex menu animation
  const menuListRef = useRef<HTMLUListElement>(null);
  const menuHeaderRef = useRef<HTMLDivElement>(null);
  const menuDescRef = useRef<HTMLButtonElement>(null);
  const menuLinesRef = useRef<HTMLDivElement>(null);
  const menuItemsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const menuNumeralsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const menuBorderWrapperRef = useRef<HTMLDivElement>(null);

  // Project Content
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [imagesReady, setImagesReady] = useState(false);
  const [hoveredProjectIndex, setHoveredProjectIndex] = useState<number | null>(null);
  const [isMaximized, setIsMaximized] = useState(false);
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
  const [artisanCharacterPosition, setArtisanCharacterPosition] = useState({ x: -380, y: 0 });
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
    const scene = sceneContainerRef.current;
    if (!scene) return;

    const updateMobileSceneScale = () => {
      if (window.innerWidth >= 1024) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.5)));
      const scale = 1.1 - progress * 0.1;
      scene.style.transform = `scale(${scale})`;
      scene.style.transformOrigin = '58% 48%';
    };

    updateMobileSceneScale();
    window.addEventListener('scroll', updateMobileSceneScale, { passive: true });
    window.addEventListener('resize', updateMobileSceneScale, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateMobileSceneScale);
      window.removeEventListener('resize', updateMobileSceneScale);
    };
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
      if (saved.artisanCharacterPosition) setArtisanCharacterPosition(saved.artisanCharacterPosition);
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
    const applyArtisanPosition = () => {
      if (!isArtisanDetailOpenRef.current) return;
      (window as any).avatarController?.updateConquestsAvatarPosition?.({
        ...artisanCharacterPosition,
        x: artisanCharacterPosition.x + window.innerWidth * 0.08,
      });
    };
    applyArtisanPosition();
    window.addEventListener('resize', applyArtisanPosition);
    return () => window.removeEventListener('resize', applyArtisanPosition);
  }, [artisanCharacterPosition]);

  useEffect(() => {
    const applyCharacterPosition = () => {
      if (!isArtisanDetailOpenRef.current) {
        (window as any).avatarController?.updateConquestsAvatarPosition?.(
          conquestsCharacterPosition,
        );
      }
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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMaximized) {
        setIsMaximized(false);
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMaximized]);

  useEffect(() => {
    if (activeProjectIndex !== null) {
      const modalElement = document.getElementById('project-scroll-modal');
      if (modalElement) {
        const contentEl = (modalElement.children[1] || modalElement) as HTMLElement;
        const lenis = new Lenis({
          wrapper: modalElement,
          content: contentEl,
          lerp: 0.08,
          smoothWheel: true,
        });

        modalLenisRef.current = lenis;

        const resizeObserver = new ResizeObserver(() => {
          lenis.resize();
        });
        resizeObserver.observe(contentEl);

        let animationFrameId: number;
        const raf = (time: number) => {
          lenis.raf(time);
          animationFrameId = requestAnimationFrame(raf);
        };
        animationFrameId = requestAnimationFrame(raf);

        return () => {
          cancelAnimationFrame(animationFrameId);
          resizeObserver.disconnect();
          lenis.destroy();
          modalLenisRef.current = null;
        };
      }
    }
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
    (window as any).isProjectModalActive = false;
    setImagesReady(false);
    if (typeof (window as any).showNav === 'function') {
      (window as any).showNav();
    }

    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }

    // @ts-ignore
    if (window.lenis) window.lenis.start();

    const closeTl = gsap.timeline();
    const card = menuBorderWrapperRef.current;
    const orig = cardOriginalRectRef.current;

    // Collapse the project view back into a horizontal center line, like a TV
    // switching off, before restoring the Conquests composition.
    closeTl.to(projectContentRef.current, {
      clipPath: 'inset(50% 0% 50% 0%)',
      opacity: 0.25,
      duration: 0.55,
      ease: 'power3.inOut',
      onComplete: () => {
        gsap.set(projectContentRef.current, {
          autoAlpha: 0,
          opacity: 0,
          x: 0,
          clipPath: 'inset(50% 0% 50% 0%)',
          pointerEvents: 'none',
        });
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
            borderRadius: '',
            boxShadow: '',
          });
          diveActiveRef.current = false;
          warpActiveRef.current = false;
        }
      }, 0.2);
    }

    // Restore the Conquests composition after closing the project.
    const avatarProxy = {
      pan: (window as any).avatarController?.parallaxPan ?? 0,
      dp: (window as any).avatarController?.diveProgress ?? 0,
      cp: 1,
      cardOpacity: 0,
    };
    closeTl.to(avatarProxy, {
      pan: CONQUESTS_PARALLAX_PAN,
      dp: 0,
      cp: 0,
      cardOpacity: 1,
      duration: 1.0,
      ease: 'power3.inOut',
      onUpdate: () => {
        if ((window as any).avatarController) {
          (window as any).avatarController.updateParallaxPan(avatarProxy.pan);
          (window as any).avatarController.updateDiveProgress(avatarProxy.dp);
          (window as any).avatarController.updateConquestsCardExpandProgress?.(
            avatarProxy.cp,
          );
          (window as any).avatarController.updateConquestsCardOpacity?.(
            avatarProxy.cardOpacity,
          );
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
        if (avatarProxy.conquestsProgress < 0.9 && isArtisanDetailOpenRef.current && closeArtisanDetailRef.current) {
          closeArtisanDetailRef.current();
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
    tl.to(
      scrollIndicatorRef.current,
      {
        opacity: 0,
        y: 12,
        pointerEvents: 'none',
        duration: 0.3,
        ease: 'power2.out',
      },
      0,
    );

    // Shift the layered composition slightly right so the left-hand screen stays prominent.
    tl.to(avatarProxy, {
      parallaxPan: CONQUESTS_PARALLAX_PAN,
      conquestsProgress: 1,
      onUpdate: applyPixiState,
      duration: 1,
      ease: 'power2.inOut',
    }, 0);
    // Fade the Pixi menu with the scene in both directions. A timeline set here
    // caused the full menu to flash at its intermediate size while reversing.
    tl.to(avatarProxy, {
      cardOpacity: 1,
      onUpdate: applyPixiState,
      duration: 0.45,
      ease: 'power2.inOut',
    }, 0.3);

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
    let canExitPresentation = false;
    let exitUnlockTimer: ReturnType<typeof setTimeout> | null = null;

    const armPresentationExit = () => {
      if (exitUnlockTimer) clearTimeout(exitUnlockTimer);
      exitUnlockTimer = setTimeout(() => {
        canExitPresentation = true;
        // The transition pins and stops Lenis. Resume it as soon as scene two
        // is ready so the visitor's next gesture scrolls the page normally.
        // @ts-ignore
        if (window.lenis) window.lenis.start();
      }, 450);
    };

    const pinPresentationToViewport = () => {
      window.scrollTo(0, 0);
      // Keep Lenis's virtual position aligned with the real document. Stopping
      // it alone can preserve a partially applied wheel offset.
      // @ts-ignore
      if (window.lenis) {
        // @ts-ignore
        window.lenis.scrollTo(0, { immediate: true, force: true });
        // @ts-ignore
        window.lenis.stop();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      // Mobile uses the linear page flow. Never advance the Pixi presentation
      // into its desktop-only Conquests scene.
      if (window.innerWidth < 1024) return;

      // 1. If modal is open, NEVER let the page scroll!
      if (isProjectContentActive.current) {
        // @ts-ignore
        if (window.lenis) window.lenis.stop(); // Keep page locked
        return; // Allow the local Lenis instance on the modal to handle all scrolling
      }

      // Never allow the same physical gesture that started a scene transition
      // to move the document while that transition is still running.
      if (isAnimating) {
        e.preventDefault();
        pinPresentationToViewport();
        return;
      }

      // Once the presentation has deliberately released the page, preserve
      // normal two-way scrolling through the rest of the site.
      if (window.scrollY > 0 && canExitPresentation) {
        // @ts-ignore
        if (window.lenis) window.lenis.start();
        return;
      }

      // Trackpad momentum continues emitting wheel events after the transition
      // reaches scene two. Consume that whole gesture, then unlock only after a
      // short quiet period so leaving the hero requires a fresh scroll.
      if (currentStep >= TOTAL_STEPS && e.deltaY > 0) {
        if (!canExitPresentation) {
          e.preventDefault();
          pinPresentationToViewport();
          armPresentationExit();
          return;
        }
        // @ts-ignore
        if (window.lenis) window.lenis.start();
        return;
      }

      // Otherwise, we are in the presentation! Prevent normal scroll.
      e.preventDefault();
      pinPresentationToViewport();

      if (e.deltaY > 5 && currentStep < TOTAL_STEPS) {
        // Scroll Down
        isAnimating = true;
        canExitPresentation = false;
        if (exitUnlockTimer) clearTimeout(exitUnlockTimer);
        currentStep++;

        const duration = currentStep === 1 ? 2.5 : 1.5;
        tl.tweenTo(currentStep, {
          duration: duration,
          ease: "power2.inOut",
          onComplete: () => {
            isAnimating = false;
            if (window.innerWidth < 1024) setMobileMenuVisible(true);
            armPresentationExit();
          },
        });
      } else if (e.deltaY < -5 && currentStep > 0) {
        // Scroll Up
        isAnimating = true;
        canExitPresentation = false;
        if (exitUnlockTimer) clearTimeout(exitUnlockTimer);

        // Only run the project-close timeline when a project was actually
        // opened. Running it during a normal scene reversal fought the master
        // timeline and briefly forced the Pixi menu back to full opacity.
        if (isProjectContentActive.current || diveActiveRef.current) {
          closeProjectView();
        }
        if (isArtisanDetailOpenRef.current && closeArtisanDetailRef.current) {
          closeArtisanDetailRef.current();
        }

        currentStep--;
        if (window.innerWidth < 1024) setMobileMenuVisible(false);
        const duration = currentStep === 0 ? 2.5 : 1.5;
        tl.tweenTo(currentStep, { duration: duration, ease: "power2.inOut", onComplete: () => isAnimating = false });
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      if (exitUnlockTimer) clearTimeout(exitUnlockTimer);
    };

  }, { scope: sectionRef, dependencies: [] });

  const [isPending, startTransition] = useTransition();

  const handlePlayClick = (index: number) => {
    setActiveProjectIndex(index);
    setImagesReady(false);
    isProjectContentActive.current = true;
    (window as any).isProjectModalActive = true;
    if (typeof (window as any).hideNav === 'function') {
      (window as any).hideNav();
    }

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
      // The replacement surface is inset from the viewport and starts transparent.
      const avatarController = (window as any).avatarController;
      const pixiBounds = avatarController?.getConquestsCardScreenBounds?.();
      const fallbackRect = card.getBoundingClientRect();
      const rect = pixiBounds || fallbackRect;
      cardOriginalRectRef.current = new DOMRect(rect.left, rect.top, rect.width, rect.height);

      gsap.set(card, {
        position: 'fixed',
        top: '6vh',
        left: '6vw',
        width: '88vw',
        height: '88vh',
        maxWidth: 'none',
        zIndex: 500,
        transform: 'none',
        overflow: 'hidden',
        borderRadius: 2,
        boxShadow: '0 28px 80px rgba(0, 0, 0, 0.38)',
        opacity: 0,
      });
      gsap.set([menuHeaderRef.current, menuListRef.current], { opacity: 0 });

      const diveTl = gsap.timeline();

      // Stage 1: push the actual monitor and its attached Pixi card toward the
      // viewer while the character moves naturally out of the composition.
      const avatarProxy = {
        pan: avatarController?.parallaxPan ?? CONQUESTS_PARALLAX_PAN,
        dp: avatarController?.diveProgress ?? 0,
        cp: 0,
        cardOpacity: 1,
      };
      diveTl.to(avatarProxy, {
        pan: 1.8,
        dp: 0.66,
        cp: 1,
        duration: 2.5,
        ease: 'power2.inOut',
        onUpdate: () => {
          if ((window as any).avatarController) {
            (window as any).avatarController.updateParallaxPan(avatarProxy.pan);
            (window as any).avatarController.updateDiveProgress(avatarProxy.dp);
            (window as any).avatarController.updateConquestsCardExpandProgress?.(
              avatarProxy.cp,
            );
            (window as any).avatarController.updateConquestsCardOpacity?.(
              avatarProxy.cardOpacity,
            );
          }
        }
      }, 0);

      diveTl.to(avatarProxy, {
        cardOpacity: 0,
        duration: 0.5,
        ease: 'power2.out',
      }, 1.7);

      diveTl.to('#main-nav', { opacity: 0.15, duration: 1.6, ease: 'sine.inOut' }, 0);
      diveTl.to(artisanIntroRef.current, {
        opacity: 0,
        duration: 0.9,
        ease: 'sine.inOut',
      }, 0);

      diveTl.add(() => {
        setActiveProjectIndex(index);
        setImagesReady(true);
        // @ts-ignore
        if (window.lenis) window.lenis.stop();
      }, 0.2);

      diveTl.set(projectContentRef.current, {
        autoAlpha: 1,
        x: '0%',
        opacity: 1,
        scale: 1,
        clipPath: 'inset(50% 0% 50% 0%)',
        pointerEvents: 'auto',
      }, 1.8);
      diveTl.to(projectContentRef.current, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.85,
        ease: 'power3.inOut',
      }, 1.8);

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
      diveTl.set(projectContentRef.current, {
        autoAlpha: 1,
        x: '0%',
        opacity: 1,
        clipPath: 'inset(50% 0% 50% 0%)',
        pointerEvents: 'auto',
      }, 0);
      diveTl.to(projectContentRef.current, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.9,
        ease: 'power3.inOut',
      }, 0);
      diveTl.add(() => {
        setActiveProjectIndex(index);
        setImagesReady(true);
        // @ts-ignore
        if (window.lenis) window.lenis.stop();
      }, 0.2);
    }

    const slider = document.getElementById('diveSliderContainer');
    if (slider) gsap.to(slider, { opacity: 0, pointerEvents: 'none', duration: 0.5, ease: 'power2.out' });
  };
  const [isArtisanDetailOpen, setIsArtisanDetailOpen] = useState(false);

  const openArtisanDetail = () => {
    setIsArtisanDetailOpen(true);
    isArtisanDetailOpenRef.current = true;
    (window as any).isArtisanDetailActive = true;
    if (typeof (window as any).setNavDarkTheme === 'function') {
      (window as any).setNavDarkTheme();
    }

    // Concurrently dissolve studio/hand into warm ivory while easing hand tilt & parallax
    if ((window as any).avatarController) {
      const sceneProxy = { opacity: 0, rot: 0, pFactor: 1 };
      gsap.to(sceneProxy, {
        opacity: 1,
        rot: -2.2,
        pFactor: 0,
        duration: 0.9,
        ease: 'power2.inOut',
        onUpdate: function () {
          // Keep dark overlay alpha at 0 during warm ivory dissolve to prevent black flashes
          (window as any).avatarController.updateBgOverlayOpacity?.(0);
          (window as any).avatarController.updateWhiteBgOpacity?.(sceneProxy.opacity);
          (window as any).avatarController.updateConquestsCardOpacity?.(1 - sceneProxy.opacity);
          (window as any).avatarController.updateHandRotationOffset?.(sceneProxy.rot);
          (window as any).avatarController.updateParallaxFactor?.(sceneProxy.pFactor);
        }
      });
    }

    // Shift avatar smoothly from exact scene 2 position to scene 3 position
    const startAvatarPos = (window as any).avatarController?.getConquestsAvatarPosition?.() || { x: 140, y: 0 };
    const avatarProxy = { x: startAvatarPos.x, y: startAvatarPos.y };
    if ((window as any).avatarController?.updateConquestsAvatarPosition) {
      gsap.to(avatarProxy, {
        x: artisanCharacterPosition.x + window.innerWidth * 0.08,
        y: artisanCharacterPosition.y,
        duration: 0.95,
        ease: 'power3.inOut',
        onUpdate: function () {
          (window as any).avatarController.updateConquestsAvatarPosition({ x: avatarProxy.x, y: avatarProxy.y });
        }
      });
    }

    // Shift computer screen smoothly to the left from its scene 2 position ({ x: 0, y: 75 })
    const monitorProxy = { x: 0, y: 75 };
    if ((window as any).avatarController?.updateConquestsMonitorTransform) {
      gsap.to(monitorProxy, {
        x: -850,
        y: 75,
        duration: 0.95,
        ease: 'power3.inOut',
        onUpdate: function () {
          (window as any).avatarController.updateConquestsMonitorTransform({ x: monitorProxy.x, y: monitorProxy.y, scale: 1 });
        }
      });
    }

    // Fade out right side "Meet the Artisan" block smoothly
    if (artisanIntroRef.current) {
      gsap.to(artisanIntroRef.current, {
        opacity: 0,
        x: -30,
        duration: 0.45,
        ease: 'power2.inOut',
        onComplete: () => {
          if (artisanIntroRef.current) artisanIntroRef.current.style.pointerEvents = 'none';
        }
      });
    }

    // Slide in Artisan Detail View on the right side seamlessly
    if (artisanDetailRef.current) {
      artisanDetailRef.current.style.pointerEvents = 'auto';
      gsap.fromTo(artisanDetailRef.current,
        { opacity: 0, x: 40 },
        { opacity: 1, x: 0, duration: 0.8, delay: 0.2, ease: 'power3.out' }
      );
    }
  };

  const closeArtisanDetail = () => {
    setIsArtisanDetailOpen(false);
    isArtisanDetailOpenRef.current = false;
    (window as any).isArtisanDetailActive = false;
    if (typeof (window as any).setNavLightTheme === 'function') {
      (window as any).setNavLightTheme();
    }

    // Slide out biography
    if (artisanDetailRef.current) {
      gsap.to(artisanDetailRef.current, {
        opacity: 0,
        x: 40,
        duration: 0.4,
        ease: 'power2.inOut',
        onComplete: () => {
          if (artisanDetailRef.current) artisanDetailRef.current.style.pointerEvents = 'none';
        }
      });
    }

    // Return avatar to exact screen 2 position synchronously
    const startAvatarPos = (window as any).avatarController?.getConquestsAvatarPosition?.() || { x: -720, y: 0 };
    const avatarProxy = { x: startAvatarPos.x, y: startAvatarPos.y };
    if ((window as any).avatarController?.updateConquestsAvatarPosition) {
      gsap.to(avatarProxy, {
        x: conquestsCharacterPosition.x,
        y: conquestsCharacterPosition.y,
        duration: 0.9,
        ease: 'power3.inOut',
        onUpdate: function () {
          (window as any).avatarController.updateConquestsAvatarPosition({ x: avatarProxy.x, y: avatarProxy.y });
        }
      });
    }

    // Return monitor back synchronously
    const monitorProxy = { x: -850 };
    if ((window as any).avatarController?.updateConquestsMonitorTransform) {
      gsap.to(monitorProxy, {
        x: 0,
        duration: 0.9,
        ease: 'power3.out',
        onUpdate: function () {
          (window as any).avatarController.updateConquestsMonitorTransform({ x: monitorProxy.x, y: 75, scale: 1 });
        }
      });
    }

    // Dissolve studio back from warm ivory smoothly
    if ((window as any).avatarController) {
      const sceneProxy = { opacity: 1, rot: -2.2, pFactor: 0 };
      gsap.to(sceneProxy, {
        opacity: 0,
        rot: 0,
        pFactor: 1,
        duration: 0.85,
        ease: 'power2.inOut',
        onUpdate: function () {
          (window as any).avatarController.updateBgOverlayOpacity?.(0);
          (window as any).avatarController.updateWhiteBgOpacity?.(sceneProxy.opacity);
          (window as any).avatarController.updateConquestsCardOpacity?.(1 - sceneProxy.opacity);
          (window as any).avatarController.updateHandRotationOffset?.(sceneProxy.rot);
          (window as any).avatarController.updateParallaxFactor?.(sceneProxy.pFactor);
        }
      });
    }

    // Fade back in "Meet the Artisan" block smoothly
    if (artisanIntroRef.current) {
      artisanIntroRef.current.style.pointerEvents = 'auto';
      gsap.fromTo(artisanIntroRef.current,
        { opacity: 0, x: -30 },
        { opacity: 1, x: 0, duration: 0.75, delay: 0.2, ease: 'power3.out' }
      );
    }
  };
  closeArtisanDetailRef.current = closeArtisanDetail;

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
    <div ref={sectionRef} className="relative h-auto w-full bg-transparent lg:h-[100dvh] pointer-events-none">

      {/* Mobile follows a natural editorial flow: Artisan first, then work.
          The desktop presentation remains inside the cinematic window below. */}
      <div className="relative z-10 w-full bg-transparent text-[#172033] pointer-events-auto lg:hidden">
        <section aria-labelledby="mobile-artisan-title">
          <div className="relative h-[60dvh] max-h-[60dvh] overflow-hidden bg-transparent">
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />
            <div className="absolute inset-x-0 bottom-[6vh] flex flex-col items-center px-5 text-center text-white">
              <img
                src="/assets/yzd6.svg"
                alt="Yazid Talbi"
                className="w-[78vw] max-w-[360px] object-contain"
                style={{ filter: 'invert(1)' }}
              />
              <p className="-mt-1 font-serif text-[24px] italic lowercase tracking-wide text-white">
                product designer
              </p>
            </div>
          </div>

          <div className="bg-[#eee8dc] px-5 py-10">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#76583c]">
              Meet the Artisan
            </p>
            <h1 id="mobile-artisan-title" className="font-serif text-[46px] font-semibold leading-none tracking-[-0.04em]">
              Yazid <span className="italic">Talbi</span>
            </h1>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-[#172033]/75">
              Product and UI/UX designer from Meknes, shaping distinctive digital experiences where complexity disappears behind clarity.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden border border-[#76583c]/20 bg-[#76583c]/20">
              {[
                { image: '/projects/artisan/meet/years.png', value: '7+ Years', label: 'Experience' },
                { image: '/projects/artisan/meet/work.png', value: '20+ Projects', label: 'Delivered' },
                { image: '/projects/artisan/meet/uicraft.png', value: 'UI Redesign', label: 'Speciality' },
                { image: '/projects/artisan/meet/available.png', value: 'Open', label: 'For Projects' },
              ].map((item) => (
                <div key={item.value} className="flex min-h-[165px] flex-col bg-[#eee8dc] p-5">
                  <div className="relative mb-auto flex h-[68px] w-[68px] items-center justify-center overflow-hidden border border-[#76583c]/40 bg-[#d8cec0]/60 p-1 shadow-[0_7px_18px_rgba(67,42,24,.1)]">
                    <span className="pointer-events-none absolute inset-[4px] border border-white/40" />
                    <span className="absolute inset-[5px] bg-gradient-to-br from-[#c9c7c2] via-[#aaa8a3] to-[#85837f]" />
                    <img
                      src={item.image}
                      alt=""
                      className="relative z-10 h-[60px] w-[60px] object-contain"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="block font-serif text-[21px] font-semibold">{item.value}</span>
                  <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.17em] text-[#76583c]">{item.label}</span>
                </div>
              ))}
            </div>

            <a
              href="#contact"
              className="mt-7 flex min-h-14 items-center justify-between rounded-full bg-[#172033] px-6 text-[12px] font-bold uppercase tracking-[0.14em] text-white"
            >
              Start a project <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>

        <section id="mobile-conquests" className="bg-[#f2eee4] px-5 py-14 text-[#211d19]" aria-labelledby="mobile-conquests-title">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#a33b28]">Selected product work</p>
          <h2 id="mobile-conquests-title" className="mb-8 font-serif text-[54px] font-semibold uppercase leading-[0.84] tracking-[-0.055em]">
            The<br />Conquests
          </h2>

          <div className="flex flex-col gap-3">
            <a href="/vf" className="group relative min-h-[245px] overflow-hidden p-5 text-white">
              <img src="/projects/vf/1.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
              <span className="relative z-10 flex min-h-[205px] flex-col justify-end">
                <span className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">Featured case study</span>
                <span className="font-serif text-[38px] font-semibold leading-none">VisitFootball</span>
                <span className="mt-5 flex justify-between border-t border-white/35 pt-3 text-[11px] font-bold uppercase tracking-[0.15em]">Explore <span>→</span></span>
              </span>
            </a>

            <div className="border border-black/15 bg-[#d9c4a2] p-5">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">Next conquest</span>
              <span className="mt-8 block font-serif text-[28px] font-semibold">AFUS</span>
              <span className="flex justify-between text-[12px] text-black/55">Case study coming soon <span>→</span></span>
            </div>

            <a href="#exhibition-section" className="border border-black/15 bg-[#211d19] p-5 text-white">
              <span className="font-serif text-[28px] font-semibold">The Archive</span>
              <span className="mt-3 flex justify-between text-[12px] text-white/60">Selected work <span>→</span></span>
            </a>
          </div>
        </section>
      </div>

      {/* The Animated Window */}
      <div
        ref={windowRef}
        className="absolute inset-x-0 top-0 z-0 flex h-[60dvh] w-full overflow-hidden bg-black pointer-events-auto items-center justify-center lg:h-full"
      >
        {/* Mobile-only project menu. This deliberately replaces the cinematic
            scene on screen two instead of compressing the desktop composition. */}
        <div
          id="mobile-project-menu"
          ref={mobileMenuRef}
          className="hidden"
          aria-label="Project menu"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setMobileMenuVisible(false)}
              className="flex min-h-11 items-center gap-2 text-[13px] font-semibold"
              aria-label="Close project menu"
            >
              <span aria-hidden="true">←</span>
              <span>Back</span>
            </button>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#211d19]/55">Menu</span>
          </div>

          <header className="mb-7 mt-8">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#a33b28]">Selected product work</p>
            <h2 className="font-serif text-[clamp(2.7rem,14vw,4.5rem)] font-semibold uppercase leading-[0.82] tracking-[-0.055em]">
              The<br />Conquests
            </h2>
          </header>

          <div className="flex flex-1 flex-col gap-3">
            <button
              type="button"
              onClick={() => handlePlayClick(2)}
              className="group relative min-h-[230px] w-full overflow-hidden border border-black/15 p-5 text-left text-white"
              aria-label="Explore the VisitFootball case study"
            >
              <img src="/projects/vf/1.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />
              <span className="relative z-10 flex h-full min-h-[188px] flex-col justify-end">
                <span className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70">Featured case study</span>
                <span className="font-serif text-[38px] font-semibold leading-none">VisitFootball</span>
                <span className="mt-5 flex items-center justify-between border-t border-white/35 pt-3 text-[12px] font-bold uppercase tracking-[0.14em]">
                  Explore <span aria-hidden="true">→</span>
                </span>
              </span>
            </button>

            <div className="flex min-h-[120px] w-full flex-col justify-end border border-black/15 bg-[#d9c4a2] p-5">
              <span className="mb-auto text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Next conquest</span>
              <span className="font-serif text-[28px] font-semibold leading-none">AFUS</span>
              <span className="mt-2 flex items-center justify-between text-[12px] font-medium text-black/60">
                Case study coming soon <span aria-hidden="true">→</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => handlePlayClick(-1)}
              className="flex min-h-[112px] w-full flex-col justify-end border border-black/15 bg-[#211d19] p-5 text-left text-white"
              aria-label="Browse selected work in the archive"
            >
              <span className="font-serif text-[28px] font-semibold leading-none">The Archive</span>
              <span className="mt-3 flex items-center justify-between text-[12px] font-medium text-white/65">
                Selected work <span aria-hidden="true">→</span>
              </span>
            </button>
          </div>

          <a
            href="#contact"
            onClick={() => setMobileMenuVisible(false)}
            className="mt-4 flex min-h-14 w-full items-center justify-between rounded-full bg-[#a33b28] px-6 text-[12px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_12px_30px_rgba(108,36,24,0.2)]"
          >
            Start a project <span className="text-lg" aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            onClick={() => setMobileArtisanVisible(true)}
            className="mt-3 flex min-h-14 w-full items-center justify-between border border-black/20 px-5 text-left font-serif text-[20px] font-semibold"
          >
            Meet the Artisan <span aria-hidden="true">→</span>
          </button>
        </div>

        {/* Dedicated mobile Artisan screen. The character remains the visual
            lead, while the desktop side-by-side content becomes a readable stack. */}
        <div
          ref={mobileArtisanRef}
          className="hidden"
          data-lenis-prevent
          aria-label="Meet the Artisan"
        >
          <div className="sticky top-0 z-30 flex items-center justify-between bg-[#eee8dc]/90 px-5 pb-3 pt-[max(18px,env(safe-area-inset-top))] backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                setMobileArtisanVisible(false);
                setMobileMenuVisible(true);
              }}
              className="flex min-h-11 items-center gap-2 text-[13px] font-semibold"
            >
              <span aria-hidden="true">←</span> Back
            </button>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#76583c]">The Artisan</span>
          </div>

          <div className="relative h-[330px] overflow-hidden bg-[#9ec4e8]">
            <img
              src="/vfvfvf.png"
              alt="Yazid Talbi working in his design atelier"
              className="absolute inset-0 h-full w-full object-cover object-[52%_42%]"
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#eee8dc] to-transparent" />
          </div>

          <div className="relative z-10 -mt-5 px-5 pb-[max(32px,env(safe-area-inset-bottom))]">
            <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-[0.24em] text-[#76583c]">Product designer · Morocco</p>
            <h1 className="text-center font-serif text-[54px] font-semibold leading-[0.86] tracking-[-0.045em]">
              Yazid <span className="italic">Talbi</span>
            </h1>
            <p className="mx-auto mt-6 max-w-md text-center text-[16px] leading-relaxed text-[#172033]/80">
              Product and UI/UX designer from Meknes, shaping distinctive digital experiences where complexity disappears behind clarity.
            </p>

            <div className="mt-9 grid grid-cols-2 gap-3">
              {[
                { image: '/projects/artisan/meet/years.png', value: '7+ Years', label: 'Experience' },
                { image: '/projects/artisan/meet/work.png', value: '20+ Projects', label: 'Delivered' },
                { image: '/projects/artisan/meet/uicraft.png', value: 'UI Redesign', label: 'Speciality' },
                { image: '/projects/artisan/meet/available.png', value: 'Open', label: 'For Projects' },
              ].map((item) => (
                <div key={item.value} className="flex min-h-[150px] flex-col items-center justify-center border border-[#76583c]/25 bg-white/30 p-4 text-center">
                  <img src={item.image} alt="" className="mb-2 h-14 w-14 object-contain" />
                  <span className="font-serif text-[20px] font-semibold leading-none">{item.value}</span>
                  <span className="mt-2 text-[9px] font-bold uppercase tracking-[0.17em] text-[#76583c]">{item.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-5 border-y border-[#76583c]/25 py-7 text-[15px] leading-relaxed text-[#172033]/80">
              <p>
                For more than seven years, Yazid has designed products across luxury, consultancy, sports, and high-volume ticketing.
              </p>
              <p>
                His coding experience connects product direction, interaction, prototyping, motion, and implementation—making ambitious ideas practical and precise.
              </p>
              <blockquote className="font-serif text-[22px] italic leading-snug text-[#76583c]" style={{ borderLeft: 'none', padding: 0, margin: 0 }}>
                “Art is the elimination of the unnecessary.”
                <cite className="mt-2 block text-[13px] text-[#172033]/50">— Pablo Picasso</cite>
              </blockquote>
            </div>

            <a
              href="#contact"
              onClick={() => setMobileArtisanVisible(false)}
              className="mt-7 flex min-h-14 items-center justify-between rounded-full bg-[#172033] px-6 text-[12px] font-bold uppercase tracking-[0.14em] text-white"
            >
              Start a project <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        {/* Avatar Scene */}
        <div id="opening-scene-loader-frame" className="absolute inset-0 w-full h-full">
          <div ref={sceneContainerRef} className="absolute inset-0 w-full h-full">
            <div className="absolute inset-0 w-full h-full initial-zoom-animation origin-[60%_50%]">
              {children}
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div
          ref={scrollIndicatorRef}
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 z-20 pointer-events-auto opacity-100 lg:block"
        >
          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(
                new WheelEvent('wheel', {
                  deltaY: 100,
                  cancelable: true,
                }),
              );
            }}
            className="group flex items-center gap-3 rounded-full bg-black px-5 py-3 text-white shadow-[0_10px_30px_rgba(0,0,0,0.28)] transition-transform duration-300 hover:scale-[1.04] active:scale-[0.98]"
            aria-label="Continue to selected projects"
          >
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em]">
              Explore projects
            </span>
            <span
              className="text-sm leading-none transition-transform duration-300 group-hover:translate-y-0.5"
              aria-hidden="true"
            >
              ↓
            </span>
          </button>
        </div>

        {/* Project Content Modal */}
        {useMemo(() => (
          <div
            ref={projectContentRef}
            className="fixed inset-0 z-[600] flex justify-center items-center pointer-events-none invisible"
            style={{ opacity: 0 }}
          >

            <div
              id="project-scroll-modal"
              className={`w-full h-full bg-[#f4f1e1] overflow-y-auto overflow-x-hidden relative shadow-[0_28px_80px_rgba(0,0,0,0.38)] pointer-events-auto transition-all duration-300 ${isMaximized ? 'lg:w-full lg:h-full rounded-none' : 'lg:w-[88vw] lg:h-[88vh] rounded-[2px]'
                }`}
            >
              {/* Top Right Controls - Fixed at top right for 100% precise click targets */}
              <div className="fixed top-6 right-6 sm:top-8 sm:right-8 z-[700] flex justify-end pointer-events-none">
                <div className="flex items-center pointer-events-auto project-modal-reveal">
                  {/* Refined Navigation Chip */}
                  <div className="flex items-center gap-2 md:gap-3 bg-[#0F172A]/90 backdrop-blur-md pl-3.5 pr-1.5 py-1.5 rounded-full border border-white/15 shadow-xl">
                    <span className="tracking-widest font-mono text-[10px] font-semibold text-[#E5DCC5]/80 select-none">
                      {activeProjectIndex !== null && activeProjectIndex !== -1 ? (activeProjectIndex + 1).toString().padStart(2, '0') : 'AR'} / 06
                    </span>

                    {/* Maximize / Restore Toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMaximized((prev) => !prev);
                      }}
                      title={isMaximized ? "Exit focus view" : "Focus view"}
                      className="p-1.5 text-[#E5DCC5] hover:text-white hover:bg-white/20 rounded-full transition-all flex items-center justify-center cursor-pointer pointer-events-auto active:scale-95"
                    >
                      {isMaximized ? (
                        /* Restore Icon */
                        <svg className="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                      ) : (
                        /* Maximize Icon */
                        <svg className="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                        </svg>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        closeProjectView();
                      }}
                      className="px-3.5 py-1.5 bg-[#E5DCC5] text-[#0F172A] hover:bg-white rounded-full transition-all font-sans font-bold text-[10px] tracking-widest uppercase flex items-center gap-1.5 cursor-pointer pointer-events-auto shadow-sm active:scale-95"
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
                    <div className="w-full max-w-7xl mx-auto flex flex-col gap-32 pb-24 px-8 md:px-16 pt-32 project-modal-reveal">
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
                                  return <LazyVideo key={idx} src={src} className="w-[90%] md:w-[85%] mx-auto h-auto rounded-sm border border-[#1a202c]/20" />;
                                }
                                return <img key={idx} src={src} alt={`${proj.name} visual ${idx + 1}`} loading="lazy" decoding="async" className="w-[90%] md:w-[85%] mx-auto h-auto rounded-sm border border-[#1a202c]/20" />;
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : activeProject?.id === 'vf' ? (
                    <VisitFootballCaseStudy />
                  ) : activeProject && (
                    <div className="w-full flex flex-col relative z-10 bg-[#f4f1e1] shadow-[0_20px_80px_rgba(0,0,0,0.6)]">
                      {/* Introduction Block (Ornate Dark Header) */}
                      <div className="w-full bg-[#0F172A] text-white flex flex-col justify-center relative border-b border-[#E5DCC5]/10 overflow-hidden">
                        {/* Background Image with Low Opacity */}
                        {activeProject.images?.[0] && (
                          activeProject.images[0].toLowerCase().endsWith('.mp4') ? (
                            <LazyVideo src={activeProject.images[0]} className="absolute inset-0 w-full h-full object-cover opacity-[0.12] pointer-events-none mix-blend-plus-lighter" />
                          ) : (
                            <img src={activeProject.images[0]} alt="" className="absolute inset-0 w-full h-full object-cover opacity-[0.12] pointer-events-none mix-blend-plus-lighter" />
                          )
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent pointer-events-none"></div>

                        {/* Content Wrapper */}
                        <div className="w-full max-w-5xl mx-auto pt-24 md:pt-32 pb-12 md:pb-16 px-6 md:px-12 flex flex-col justify-end relative z-10">
                          <div className="w-full project-modal-reveal">
                            <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-medium leading-[1.12] tracking-tight mb-3 text-[#F5F2EB]">
                              {activeProject.hoverDesc || activeProject.description.split('.')[0] + '.'}
                            </h1>
                          </div>
                        </div>
                      </div>

                      {/* Metadata Bar */}
                      <div className="w-full bg-[#E5DCC5]/30 border-b border-[#E5DCC5]/60 px-6 md:px-12 py-3.5 flex items-center justify-center text-[#1a202c] project-modal-reveal">
                        <div className="max-w-5xl mx-auto w-full flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
                            <span className="text-[11px] md:text-[12px] tracking-[0.18em] uppercase font-bold text-[#1a202c]/90">
                              {activeProject.name} • {activeProject.shortCategory?.split('·')[0].trim() || 'Project'} • {activeProject.date}
                            </span>
                          </div>
                          <span className="hidden md:inline-block text-[10px] font-mono tracking-widest uppercase text-[#1a202c]/50">
                            Exhibition System / 2025
                          </span>
                        </div>
                      </div>

                      {/* Dynamic Content Blocks */}
                      {activeProject.content && activeProject.content.map((block: any, idx: number) => {
                        if (block.type === 'intro_text') {
                          const firstImage = activeProject.images?.[0];

                          return (
                            <div key={idx} className="w-full bg-transparent project-modal-reveal">
                              {/* 01: Project Overview */}
                              <div className="w-full">
                                <div className="w-full max-w-5xl mx-auto px-6 md:px-12 pt-24 md:pt-32 pb-12 md:pb-16 flex flex-col gap-6 md:gap-8">
                                  <h2 className="text-3xl md:text-4xl lg:text-[40px] font-serif font-bold text-[#0F172A] tracking-tight leading-tight max-w-2xl">
                                    {block.title || 'Project overview'}
                                  </h2>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-16">
                                    {block.text.split('\n\n').map((paragraph: string, i: number) => (
                                      <p key={i} className="font-sans text-[16px] md:text-[18px] leading-[1.4] tracking-tight text-gray-800 text-left">
                                        {paragraph}
                                      </p>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* First Image Showcase (After First Screen Overview) */}
                              {firstImage && (
                                <div className="w-full bg-transparent pt-8 md:pt-12 pb-6 md:pb-10 my-4 md:my-6">
                                  <div className="w-full max-w-[85rem] mx-auto px-4 md:px-8 lg:px-12">
                                    <div className="relative w-full overflow-hidden shadow-sm rounded-sm">
                                      {firstImage.toLowerCase().endsWith('.mp4') ? (
                                        <LazyVideo src={firstImage} className="w-full h-auto block relative z-0" />
                                      ) : (
                                        <img src={firstImage} alt={`${activeProject.name} main showcase visual`} loading="lazy" decoding="async" className="w-full h-auto block relative z-0" />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 02: Role & Scope */}
                              {block.role && (
                                <div className="w-full">
                                  <div className="w-full max-w-5xl mx-auto px-6 md:px-12 py-12 md:py-16 flex flex-col gap-6 md:gap-8">
                                    <h2 className="text-3xl md:text-4xl lg:text-[40px] font-serif font-bold text-[#0F172A] tracking-tight leading-tight max-w-2xl">
                                      Role & scope
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-16">
                                      {block.role.split('\n\n').map((paragraph: string, i: number) => (
                                        <p key={i} className="font-sans text-[16px] md:text-[18px] leading-[1.4] tracking-tight text-gray-800 text-left">
                                          {paragraph}
                                        </p>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 03: The Challenge */}
                              {block.challenge && (
                                <div className="w-full">
                                  <div className="w-full max-w-5xl mx-auto px-6 md:px-12 py-12 md:py-16 flex flex-col gap-6 md:gap-8">
                                    <h2 className="text-3xl md:text-4xl lg:text-[40px] font-serif font-bold text-[#0F172A] tracking-tight leading-tight max-w-2xl">
                                      The challenge
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-16">
                                      {block.challenge.split('\n\n').map((paragraph: string, i: number) => (
                                        <p key={i} className="font-sans text-[16px] md:text-[18px] leading-[1.4] tracking-tight text-gray-800 text-left">
                                          {paragraph}
                                        </p>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 04: Key Impact / Outcome */}
                              {block.outcome && (
                                <div className="w-full">
                                  <div className="w-full max-w-5xl mx-auto px-6 md:px-12 py-12 md:py-16 flex flex-col gap-6 md:gap-8">
                                    <h2 className="text-3xl md:text-4xl lg:text-[40px] font-serif font-bold text-[#0F172A] tracking-tight leading-tight max-w-2xl">
                                      Key impact
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-16">
                                      {block.outcome.split('\n\n').map((paragraph: string, i: number) => (
                                        <p key={i} className="font-sans text-[16px] md:text-[18px] leading-[1.4] tracking-tight text-gray-800 text-left">
                                          {paragraph}
                                        </p>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 05: Capabilities / Services */}
                              {(block.services || activeProject.services) && (
                                <div className="w-full">
                                  <div className="w-full max-w-5xl mx-auto px-6 md:px-12 py-12 md:py-16 flex flex-col gap-6 md:gap-8">
                                    <h2 className="text-3xl md:text-4xl lg:text-[40px] font-serif font-bold text-[#0F172A] tracking-tight leading-tight max-w-2xl">
                                      Capabilities
                                    </h2>
                                    <div className="flex flex-wrap gap-2.5 pt-1">
                                      {(block.services || activeProject.services).split(',').map((service: string, i: number) => (
                                        <span key={i} className="px-4 py-2 bg-transparent rounded-[4px] border border-[#CBD5E1]/60 text-[14px] font-sans font-medium text-[#475569]">
                                          {service.trim()}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        }

                        if (block.type === 'text') {
                          const isDesignThinking = block.title && block.title.toLowerCase().includes('design thinking');
                          return (
                            <div key={idx} className={`w-full ${isDesignThinking ? 'bg-[#F7F4ED]' : 'bg-transparent'}`}>
                              <div className="w-full max-w-5xl mx-auto px-6 md:px-12 py-12 md:py-16 flex flex-col gap-6 md:gap-8">
                                <h2 className="text-3xl md:text-4xl lg:text-[40px] font-serif font-bold text-[#0F172A] tracking-tight leading-tight max-w-2xl">
                                  {block.title}
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 lg:gap-16">
                                  {block.text.split('\n\n').map((paragraph: string, i: number) => (
                                    <p key={i} className="font-sans text-[16px] md:text-[18px] leading-[1.4] tracking-tight text-gray-800 text-left">
                                      {paragraph}
                                    </p>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        }

                        if (block.type === 'quote') {
                          return (
                            <div key={idx} className="w-full bg-transparent py-10 md:py-14">
                              <div className="w-full max-w-5xl mx-auto px-6 md:px-12 flex justify-center">
                                {/* Full Width Quote Speech Bubble with Avatar & Arrow */}
                                <div className="w-full bg-[#EBE7DC] border border-[#E0D8C3] p-6 md:p-8 flex items-center gap-6 md:gap-8 rounded-sm shadow-sm relative">
                                  <div className="relative shrink-0 flex items-center">
                                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-sm overflow-hidden bg-[#555555]">
                                      <img
                                        src={block.avatar || "/assets/read.png"}
                                        alt="Speaker"
                                        className="w-full h-full object-cover object-top"
                                      />
                                    </div>
                                    <div className="absolute left-full top-1/2 -translate-y-1/2 w-0 h-0 border-y-[7px] border-y-transparent border-l-[10px] border-l-[#555555]"></div>
                                  </div>

                                  <div className="flex-1 text-left pl-2">
                                    <p className="text-base md:text-lg lg:text-xl font-serif font-medium text-[#1a202c] leading-relaxed tracking-tight">
                                      « {block.text} »
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        }

                        if (block.type === 'image_grid') {
                          // Filter out the first image if it was already rendered right after the overview screen
                          const displayImages = block.images.length > 1 ? block.images.slice(1) : block.images;
                          if (displayImages.length === 0) return null;

                          return (
                            <div key={idx} className={`w-full ${block.layout === 'bleed' ? 'bg-transparent py-10 md:py-16' : 'bg-[#F7F4ED] py-10 md:py-14 my-8 md:my-12'}`}>
                              <div className={`w-full ${block.layout === 'bleed' ? '' : 'max-w-6xl mx-auto px-4 md:px-8 lg:px-12'}`}>
                                <div className="w-full flex flex-col gap-16 md:gap-24">
                                  {displayImages.map((src: string, i: number) => {
                                    if (!imagesReady) return <div key={i} className="w-full min-h-[500px] bg-[#e5e5e5]" />;
                                    const isVideo = src.toLowerCase().endsWith('.mp4');
                                    return (
                                      <div key={i} className="w-full flex flex-col">
                                        <div className="relative w-full overflow-hidden shadow-sm">
                                          {isVideo ? (
                                            <LazyVideo
                                              src={src}
                                              className="w-full h-auto block relative z-0"
                                            />
                                          ) : (
                                            <img
                                              src={src}
                                              alt={`${activeProject.name} visual ${i + 2}`}
                                              loading="lazy"
                                              decoding="async"
                                              className="w-full h-auto block relative z-0"
                                            />
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        }

                        return null;
                      })}

                      {/* Simple Dark Footer */}
                      <div className="w-full h-[30vh] flex flex-col items-center justify-center bg-[#0F172A] relative overflow-hidden">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            closeProjectView();
                          }}
                          className="relative z-10 px-8 py-3.5 bg-[#E5DCC5] text-[#0F172A] hover:bg-white rounded-full transition-all font-sans font-bold text-[12px] md:text-sm tracking-[0.15em] uppercase shadow-[0_0_40px_rgba(229,220,197,0.15)] hover:shadow-[0_0_60px_rgba(229,220,197,0.3)] hover:scale-105 active:scale-95 flex items-center gap-3 project-modal-reveal"
                        >
                          <span className="w-2 h-2 rounded-full bg-[#0F172A]"></span>
                          Go back to the conquests
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ), [activeProjectIndex, activeProject, imagesReady, isMaximized])}

        {/* Text Layers for Scroll Presentation */}
        <div ref={htmlOverlayRef} className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-center">

          {/* Scroll Sequence Text 0 (Identity Lockup) */}
          <div className="text-0-container absolute inset-0 hidden items-center justify-center z-20 pointer-events-none opacity-100 lg:flex">

            <div className="relative flex flex-col items-center mt-[35vh] md:mt-[42vh]">
              <div className="flex flex-col items-center text-center text-white">

                {/* SVG Logo (Main Component) */}
                <img src="/assets/yzd6.svg" className="scene-identity-logo w-[330px] md:w-[515px] h-auto object-contain" style={{ filter: 'invert(1)' }} alt="Yazid Talbi" />

                {/* Subtitle */}
                <p className="scene-identity-role text-2xl md:text-3xl font-serif italic lowercase -mt-2 md:-mt-3 tracking-wide text-white drop-shadow-sm">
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
            className="relative w-[480px] aspect-video max-w-[90vw] flex flex-col pointer-events-none overflow-hidden bg-[#2f1c14] p-2 lg:origin-top-left"
            style={{ opacity: 0 }}
          >

            {/* Header */}
            <div
              ref={menuHeaderRef}
              className="absolute left-5 top-4 z-20 text-white"
              style={{ opacity: 0, transform: 'translateY(20px)' }}
            >
              <p className="text-[8px] font-sans font-bold uppercase tracking-[0.28em] text-white/70">
                Selected conquests
              </p>
            </div>

            {/* Menu List */}
            <div className="pointer-events-auto h-full w-full">
              <ul
                ref={menuListRef}
                className="grid h-full w-full grid-rows-[1.65fr_1fr] gap-2"
                style={{ opacity: 0, transform: 'translateY(20px)' }}
              >
                <li className="min-h-0">
                  <button
                    type="button"
                    className="group relative flex h-full w-full cursor-pointer flex-col justify-end overflow-hidden p-4 text-left text-white"
                    onClick={() => handlePlayClick(2)}
                    onMouseEnter={() => setHoveredProjectIndex(2)}
                    onMouseLeave={() => setHoveredProjectIndex(null)}
                    aria-label="View the VisitFootball case study"
                  >
                    <img
                      src="/projects/vf/1.jpg"
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/20 transition-colors duration-500 group-hover:from-black/95" />
                    <span className="relative z-10 mb-1 text-[8px] font-sans font-bold uppercase tracking-[0.22em] text-white/75">
                      Product design case study
                    </span>
                    <span className="relative z-10 flex w-full items-end justify-between gap-4">
                      <span className="font-serif text-[28px] font-semibold leading-none tracking-[-0.025em] md:text-[32px]">
                        VisitFootball
                      </span>
                      <span className="mb-0.5 whitespace-nowrap text-[8px] font-sans font-bold uppercase tracking-[0.18em] text-white transition-transform duration-300 group-hover:translate-x-1">
                        View case study&nbsp; →
                      </span>
                    </span>
                  </button>
                </li>

                <li className="grid min-h-0 grid-cols-2 gap-2">
                  <div className="relative flex min-w-0 flex-col justify-end overflow-hidden p-3 text-white">
                    <img
                      src="/projects/afus/2.jpg"
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-55 grayscale-[25%]"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/30" />
                    <span className="relative z-10 mb-1 text-[7px] font-sans font-bold uppercase tracking-[0.18em] text-white/55">
                      Case study coming soon
                    </span>
                    <span className="relative z-10 font-serif text-[20px] font-semibold leading-none text-white/85">
                      AFUS
                    </span>
                  </div>

                  <button
                    type="button"
                    className="group relative flex min-w-0 cursor-pointer flex-col justify-end overflow-hidden bg-[#e6ddcb] p-3 text-left text-[#2f1c14] transition-colors duration-300 hover:bg-[#f1eadc]"
                    onClick={() => handlePlayClick(-1)}
                    onMouseEnter={() => setHoveredProjectIndex(-1)}
                    onMouseLeave={() => setHoveredProjectIndex(null)}
                    aria-label="Browse selected work in the archive"
                  >
                    <span className="absolute right-3 top-3 text-[13px] font-serif transition-transform duration-300 group-hover:translate-x-1">
                      →
                    </span>
                    <span className="mb-1 text-[7px] font-sans font-bold uppercase tracking-[0.18em] text-[#2f1c14]/55">
                      Experiments &amp; selected work
                    </span>
                    <span className="font-serif text-[20px] font-semibold leading-none">
                      The Archive
                    </span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right Side Info & Previews */}
        <div
          ref={artisanIntroRef}
          className="absolute inset-y-0 right-0 w-full lg:w-[45%] pointer-events-none z-30 hidden lg:flex flex-col justify-end items-end text-right lg:pr-[3.5vw] pb-[8vh]"
          style={{ opacity: 0 }}
        >
          <button
            ref={menuDescRef}
            type="button"
            onClick={openArtisanDetail}
            className="artisan-eyebrow pointer-events-auto group inline-flex items-center gap-4 text-white"
            aria-label="Meet the Artisan"
          >
            <span className="h-3.5 w-3.5 shrink-0 rotate-45 bg-current transition-transform duration-300 group-hover:rotate-[135deg]" aria-hidden="true" />
            <span className="-mr-[3.5vw] border-b-2 border-current pb-2 pr-[3.5vw] font-serif text-[clamp(2rem,3.4vw,3.5rem)] font-semibold leading-none tracking-[-0.025em]">
              Meet the Artisan
            </span>
          </button>
        </div>

        {/* Detailed Artisan Profile View (Appears on right side when Learn More is clicked) */}
        <div
          ref={artisanDetailRef}
          className="artisan-profile absolute inset-0 z-40 pointer-events-none hidden lg:flex items-center justify-between pl-[4vw] pr-[clamp(3rem,6vw,7rem)]"
          style={{ opacity: 0 }}
        >
          {/* Vertical inventory tiles positioned to the left of the character */}
          <div className="relative z-20 flex shrink-0 flex-col items-center gap-4 pointer-events-auto">
            <div className="flex w-[110px] flex-col items-center text-center">
              <div className="relative mb-2.5 flex h-[72px] w-[68px] items-center justify-center overflow-hidden border border-[#76583c]/45 bg-[#d8cec0]/55 p-1 shadow-[0_8px_22px_rgba(67,42,24,.12)]">
                <span className="pointer-events-none absolute inset-[4px] border border-white/35" />
                <span className="relative z-10 block h-full w-full bg-gradient-to-br from-[#c9c7c2] via-[#aaa8a3] to-[#85837f]" />
                <img
                  src="/projects/artisan/meet/years.png"
                  alt=""
                  className="pointer-events-none absolute inset-0 z-20 m-auto h-[64px] w-[64px] object-contain"
                  aria-hidden="true"
                />
              </div>
              <span className="font-serif text-[16px] font-semibold leading-none text-[#382a20]">7+ Years</span>
              <span className="mt-1 font-sans text-[9px] font-bold uppercase tracking-[.16em] text-[#76583c]">Experience</span>
            </div>

            <div className="flex w-[110px] flex-col items-center text-center">
              <div className="relative mb-2.5 flex h-[72px] w-[68px] items-center justify-center overflow-hidden border border-[#76583c]/45 bg-[#d8cec0]/55 p-1 shadow-[0_8px_22px_rgba(67,42,24,.12)]">
                <span className="pointer-events-none absolute inset-[4px] border border-white/35" />
                <span className="relative z-10 block h-full w-full bg-gradient-to-br from-[#c9c7c2] via-[#aaa8a3] to-[#85837f]" />
                <img
                  src="/projects/artisan/meet/work.png"
                  alt=""
                  className="pointer-events-none absolute inset-0 z-20 m-auto h-[64px] w-[64px] object-contain"
                  aria-hidden="true"
                />
              </div>
              <span className="font-serif text-[16px] font-semibold leading-none text-[#382a20]">20+ Projects</span>
              <span className="mt-1 font-sans text-[9px] font-bold uppercase tracking-[.16em] text-[#76583c]">Delivered</span>
            </div>

            <div className="flex w-[110px] flex-col items-center text-center">
              <div className="relative mb-2.5 flex h-[72px] w-[68px] items-center justify-center overflow-hidden border border-[#76583c]/45 bg-[#d8cec0]/55 p-1 shadow-[0_8px_22px_rgba(67,42,24,.12)]">
                <span className="pointer-events-none absolute inset-[4px] border border-white/35" />
                <span className="relative z-10 block h-full w-full bg-gradient-to-br from-[#c9c7c2] via-[#aaa8a3] to-[#85837f]" />
                <img
                  src="/projects/artisan/meet/uicraft.png"
                  alt=""
                  className="pointer-events-none absolute inset-0 z-20 m-auto h-[64px] w-[64px] object-contain"
                  aria-hidden="true"
                />
              </div>
              <span className="font-serif text-[16px] font-semibold leading-none text-[#382a20]">UI Redesign</span>
              <span className="mt-1 font-sans text-[9px] font-bold uppercase tracking-[.16em] text-[#76583c]">Speciality</span>
            </div>

            <div className="flex w-[110px] flex-col items-center text-center">
              <div className="relative mb-2.5 flex h-[72px] w-[68px] items-center justify-center overflow-hidden border border-[#76583c]/45 bg-[#d8cec0]/55 p-1 shadow-[0_8px_22px_rgba(67,42,24,.12)]">
                <span className="pointer-events-none absolute inset-[4px] border border-white/35" />
                <span className="relative z-10 block h-full w-full bg-gradient-to-br from-[#c9c7c2] via-[#aaa8a3] to-[#85837f]" />
                <img
                  src="/projects/artisan/meet/available.png"
                  alt=""
                  className="pointer-events-none absolute inset-0 z-20 m-auto h-[64px] w-[64px] object-contain"
                  aria-hidden="true"
                />
              </div>
              <span className="font-serif text-[16px] font-semibold leading-none text-[#382a20]">Open</span>
              <span className="mt-1 font-sans text-[9px] font-bold uppercase tracking-[.16em] text-[#76583c]">For Projects</span>
            </div>
          </div>

          <div
            className="artisan-profile-scroll relative z-10 flex max-h-[86vh] w-full max-w-[620px] flex-col items-center overflow-y-auto px-2 py-5 pr-5 text-center pointer-events-auto"
            data-lenis-prevent
          >
            {/* Back Button */}
            <button
              onClick={closeArtisanDetail}
              className="group mb-5 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.24em] text-[#172033]/75 hover:text-[#172033] transition-colors cursor-pointer"
            >
              <span className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
              <span>Return to the atelier</span>
            </button>

            {/* Single, readable name lockup */}
            <h1 className="mb-3 whitespace-nowrap text-center font-serif text-[clamp(4.5rem,6vw,7rem)] font-semibold leading-[0.86] tracking-[-0.035em] text-[#172033]">
              Yazid <span className="italic font-semibold">Talbi</span>
            </h1>

            {/* Subtitle */}
            <div className="mb-5 flex w-full items-center justify-center gap-4 border-b border-[#76583c]/35 pb-4">
              <div className="h-1.5 w-1.5 rotate-45 bg-[#76583c]"></div>
              <span className="font-serif text-[clamp(1.1rem,1.35vw,1.35rem)] font-medium tracking-[0.015em] text-[#172033]/90">
                Product Designer <span className="px-1.5 text-[#76583c]">•</span> UI/UX Designer
              </span>
            </div>

            <div className="mb-5 max-w-[580px] space-y-3 text-center font-sans text-base font-normal leading-relaxed text-[#111820] md:text-lg">
              <p>
                Yazid Talbi is a product and UI/UX designer from Meknes, Morocco. For more than seven years, he has shaped distinctive digital experiences across luxury, consultancy, sports, and high-volume ticketing, designing products where complexity disappears behind clarity.
              </p>
              <details className="group mx-auto max-w-[560px] border-y border-[#76583c]/25 py-2">
                <summary className="flex cursor-pointer list-none items-center justify-center gap-3 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#76583c]">
                  <span>More about Yazid</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current/40 text-sm leading-none transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <div className="space-y-3 pb-2 pt-3">
                  <p>
                    His practice extends well beyond visual design. Yazid brings extensive coding and development experience to his work, allowing him to connect product direction, interaction design, prototyping, motion, and implementation. He understands how an idea behaves in code and uses that knowledge to make ambitious concepts practical, scalable, and precise.
                  </p>
                  <p>
                    A lifelong passion for video games and art inspires the worlds he creates. Both taught him to value atmosphere, storytelling, systems, and meaningful interaction. He loves thinking outside the box, questioning familiar patterns, and finding unexpected ways to give digital products a distinct identity.
                  </p>
                </div>
              </details>
              <blockquote
                className="mx-auto max-w-[560px] font-serif text-[18px] italic leading-relaxed text-[#76583c]"
                style={{ borderLeft: 'none', padding: 0, margin: '12px auto 0' }}
              >
                “Art is the elimination of the unnecessary.”
                <cite className="mt-1 block font-serif text-[14px] font-normal italic tracking-normal text-[#172033]/60">
                  — Pablo Picasso <span className="mx-1.5 opacity-45">·</span> favorite quote
                </cite>
              </blockquote>
            </div>

          </div>
        </div>
      </div>

      {/* Floating Perspective Control Tool */}
      <div className="fixed bottom-6 right-6 z-[9999] pointer-events-auto hidden lg:flex flex-col items-end gap-2">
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

            <div className="mb-4 rounded-lg border border-emerald-400/30 bg-emerald-400/5 p-3">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                Character position · Meet the Artisan (Screen 3)
              </div>
              {(['x', 'y'] as const).map((axis) => (
                <label key={axis} className="mb-3 block last:mb-0">
                  <span className="mb-1 flex justify-between text-[10px] text-white/60">
                    <span>{axis.toUpperCase()} offset</span>
                    <span className="font-mono text-emerald-300">
                      {artisanCharacterPosition[axis]}px
                    </span>
                  </span>
                  <input
                    type="range"
                    min={axis === 'x' ? -1200 : -500}
                    max={axis === 'x' ? 300 : 500}
                    step="1"
                    value={artisanCharacterPosition[axis]}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setArtisanCharacterPosition((current) => ({
                        ...current,
                        [axis]: value,
                      }));
                    }}
                    className="h-1 w-full cursor-pointer appearance-none rounded bg-white/15 accent-emerald-400"
                  />
                </label>
              ))}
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
                  setArtisanCharacterPosition({ x: -380, y: 0 });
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
                  artisanCharacterPosition: artisanCharacterPosition,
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
                    artisanCharacterPosition: artisanCharacterPosition,
                    characterScale: conquestsCharacterScale,
                    monitorTransform: conquestsMonitorTransform,
                    planTransform: conquestsPlanTransform,
                    titleTransform: conquestsTitleTransform,
                    corners: pixiCorners,
                  }));
                  setPixiSettingsSaved(true);
                  window.setTimeout(() => setPixiSettingsSaved(false), 1800);
                }}
                className={`flex-1 rounded px-3 py-2 text-[11px] font-bold transition-colors ${pixiSettingsSaved
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-black hover:bg-white/85'
                  }`}
              >
                {pixiSettingsSaved ? 'Saved!' : 'Save'}
              </button>
            </div>
          </div>
        )}

        {/* Corner Warp Tool */}
        <CardWarpTool
          cardRef={menuBorderWrapperRef}
          onActiveChange={(active) => { warpActiveRef.current = active; }}
          onSave={(matrix3d) => { savedWarpRef.current = matrix3d; }}
          onClear={() => { savedWarpRef.current = CARD_PERSPECTIVE_TRANSFORM; }}
        />
        {!showPixiCorners && (
          <button
            onClick={() => setShowPixiCorners(true)}
            className="flex items-center gap-2 bg-[#1b3228]/90 border border-[#34d399]/50 text-white rounded-full px-4 py-2 hover:bg-[#1b3228] transition-colors shadow-lg shadow-black/50 text-xs font-semibold"
          >
            <span>👤</span>
            <span>Character & Scene Position</span>
          </button>
        )}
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
