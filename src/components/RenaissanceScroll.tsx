import { useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import './renaissance-scroll.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type RenaissanceScrollProps = {
  /** Folder inside /public. Keep the trailing slash optional. */
  assetBase?: string;
  /** Total scroll distance occupied by the animation. */
  scrollVh?: number;
  /** Fill the viewport or preserve the complete 4:3 composition. */
  fit?: 'cover' | 'contain';
  className?: string;
  ariaLabel?: string;
};

const joinPath = (base: string, file: string) =>
  `${base.replace(/\/$/, '')}/${file}`;

export default function RenaissanceScroll({
  assetBase = '/renaissance',
  scrollVh = 320,
  fit = 'cover',
  className = '',
  ariaLabel = 'A Renaissance-inspired product designer sketches an interface.',
}: RenaissanceScrollProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const handRef = useRef<HTMLDivElement>(null);
  const eyelidRef = useRef<HTMLImageElement>(null);
  const lineRef = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const scene = sceneRef.current;
      const head = headRef.current;
      const hand = handRef.current;
      const eyelid = eyelidRef.current;
      const line = lineRef.current;

      if (!section || !scene || !head || !hand || !eyelid || !line) return;

      const media = gsap.matchMedia();

      media.add(
        {
          animated: '(prefers-reduced-motion: no-preference)',
          reduced: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { animated } = context.conditions as { animated: boolean };

          gsap.set(head, {
            transformOrigin: '50% 50%',
            force3D: true,
          });
          gsap.set(hand, {
            transformOrigin: '87% 66%',
            force3D: true,
          });
          gsap.set(scene, {
            transformOrigin: '50% 50%',
            force3D: true,
          });
          gsap.set(eyelid, { autoAlpha: 0 });

          const lineLength = line.getTotalLength();
          gsap.set(line, {
            strokeDasharray: lineLength,
            strokeDashoffset: lineLength,
          });

          if (!animated) {
            gsap.set([scene, head, hand], { clearProps: 'transform' });
            gsap.set(line, { strokeDashoffset: lineLength });
            return;
          }

          const timeline = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          });

          // Phase 0: Expand from the bottom center placeholder bounds to full screen
          const sticky = section.querySelector('.renaissance-scroll__sticky');

          gsap.set(sticky, {
            width: '650px',
            height: '280px',
            top: 'calc(100vh - 280px)',
            margin: '0 auto'
          });

          timeline.to(sticky, {
            width: '100vw',
            height: '100vh',
            top: '0px',
            duration: 0.18,
            ease: "power2.inOut"
          }, 0);

          // Slow virtual-camera push. The body stays anchored while the isolated
          // head and hand perform restrained puppet-like movement.
          timeline.to(
            scene,
            {
              scale: 1.055,
              xPercent: -0.35,
              yPercent: 0.2,
              duration: 1,
            },
            0,
          );

          // First pencil stroke.
          timeline
            .to(
              hand,
              {
                rotation: -1.25,
                x: -5,
                y: 3,
                duration: 0.16,
              },
              0.18,
            )
            .to(
              line,
              {
                strokeDashoffset: lineLength * 0.45,
                duration: 0.16,
              },
              0.18,
            )
            .to(
              hand,
              {
                rotation: 0.7,
                x: 3,
                y: -2,
                duration: 0.16,
              },
              0.34,
            )
            .to(
              line,
              {
                strokeDashoffset: 0,
                duration: 0.16,
              },
              0.34,
            );

          // A restrained thinking motion. The small range avoids exposing the
          // cleanup strip beneath the portrait layer.
          timeline
            .to(
              head,
              {
                rotation: 1.15,
                x: 2,
                y: -1,
                duration: 0.22,
              },
              0.36,
            )
            .to(
              head,
              {
                rotation: -0.35,
                x: 0,
                y: 1,
                duration: 0.2,
              },
              0.62,
            )
            .to(
              head,
              {
                rotation: 0.25,
                x: 1,
                y: 0,
                duration: 0.18,
              },
              0.82,
            );

          // One blink tied to scroll. Opacity swapping works better than scaling
          // because this eye is shown from a narrow side profile.
          timeline
            .to(eyelid, { autoAlpha: 1, duration: 0.018 }, 0.49)
            .to(eyelid, { autoAlpha: 0, duration: 0.026 }, 0.525);

          // Second smaller sketching gesture and return to rest.
          timeline
            .to(
              hand,
              {
                rotation: -0.75,
                x: -3,
                y: 2,
                duration: 0.14,
              },
              0.58,
            )
            .to(
              hand,
              {
                rotation: 0.35,
                x: 1,
                y: -1,
                duration: 0.14,
              },
              0.72,
            )
            .to(
              hand,
              {
                rotation: 0,
                x: 0,
                y: 0,
                duration: 0.18,
              },
              0.86,
            );

          // Refresh after decoded images settle, especially when this component
          // is rendered below web fonts or other late-loading content.
          const images = Array.from(section.querySelectorAll('img'));
          Promise.all(
            images.map((image) =>
              image.complete
                ? Promise.resolve()
                : new Promise<void>((resolve) => {
                  image.addEventListener('load', () => resolve(), { once: true });
                  image.addEventListener('error', () => resolve(), { once: true });
                }),
            ),
          ).then(() => ScrollTrigger.refresh());
        },
      );

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  const style = {
    '--renaissance-scroll-height': `${scrollVh}svh`,
    '--renaissance-object-fit': fit,
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      className={`renaissance-scroll ${className}`.trim()}
      style={style}
      aria-label={ariaLabel}
    >
      <div className="renaissance-scroll__sticky">
        <div className="renaissance-scroll__ambient" aria-hidden="true">
          <img loading="lazy" decoding="async" src={joinPath(assetBase, 'scene-original.webp')}
            width={1448}
            height={1086}
            alt=""
          />
        </div>

        <div ref={sceneRef} className="renaissance-scroll__scene">
          <img
            className="renaissance-scroll__layer renaissance-scroll__background"
            src={joinPath(assetBase, 'background.webp')}
            width={1448}
            height={1086}
            alt={ariaLabel}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />

          <div ref={headRef} className="renaissance-scroll__moving-layer" aria-hidden="true">
            <img loading="lazy" decoding="async" className="renaissance-scroll__layer"
              src={joinPath(assetBase, 'head.png')}
              width={1448}
              height={1086}
              alt=""
              decoding="async"
            />
            <img loading="lazy" decoding="async" ref={eyelidRef}
              className="renaissance-scroll__layer renaissance-scroll__eyelid"
              src={joinPath(assetBase, 'eye-closed.png')}
              width={1448}
              height={1086}
              alt=""
              decoding="async"
            />
          </div>

          <svg
            className="renaissance-scroll__drawing"
            viewBox="0 0 1448 1086"
            preserveAspectRatio={fit === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet'}
            aria-hidden="true"
          >
            <path
              ref={lineRef}
              d="M 1150 624 C 1162 613, 1176 605, 1188 592 C 1200 579, 1210 566, 1221 553"
            />
          </svg>

          <div ref={handRef} className="renaissance-scroll__moving-layer" aria-hidden="true">
            <img loading="lazy" decoding="async" className="renaissance-scroll__layer"
              src={joinPath(assetBase, 'hand.png')}
              width={1448}
              height={1086}
              alt=""
              decoding="async"
            />
          </div>

          <div className="renaissance-scroll__finish" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
