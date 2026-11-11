import { useEffect, useRef } from 'react';
import '../styles/case-study-hero.css';

type Props = { project: 'afus' | 'vf'; name: string; year: string; leftCopy: string; rightCopy: string };

export default function CaseStudyHero({ project, name, leftCopy, rightCopy }: Props) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    // Embedded case studies scroll inside the monitor; direct previews use
    // the document. Measure against the appropriate viewport in both places.
    const scroller = hero.closest<HTMLElement>('#project-scroll-modal');
    const scrollTarget = scroller ?? window;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      const viewportTop = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0;
      const distance = reducedMotion.matches ? 0 : Math.max(0, Math.min(rect.height, viewportTop - rect.top));
      hero.style.setProperty('--case-hero-scroll', `${distance}px`);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    scrollTarget.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reducedMotion.addEventListener('change', schedule);
    update();
    return () => {
      window.cancelAnimationFrame(frame);
      scrollTarget.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reducedMotion.removeEventListener('change', schedule);
    };
  }, []);

  const flagColor = project === 'vf' ? '#0052cc' : '#c69401';
  const flagBorder = project === 'vf' ? '#003ba8' : '#8c6200';
  return (
<section ref={heroRef} className="relative min-h-[760px] overflow-hidden bg-[#fbf5eb] text-[#241027] md:min-h-[900px]" aria-labelledby={`${project}-hero-title`}>
        <div className="relative mx-auto min-h-[700px] w-full max-w-[1600px] md:min-h-[830px]">
          <h1 id={`${project}-hero-title`} className={`case-hero-wordmark ${project === 'vf' ? 'case-hero-wordmark--vf' : ''} pointer-events-none absolute -bottom-[.05em] left-1/2 z-0 -translate-x-1/2 whitespace-nowrap font-normal leading-[.72] tracking-[-.055em] text-[#230b27]`}>{name}</h1>

          <div className="case-hero-flag absolute left-1/2 top-0 z-20 h-[470px] w-[210px] -translate-x-1/2 md:h-[650px] md:w-[290px]" aria-hidden="true">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 210 470" fill="none">
              <path d="M1 1H209V429L105 469L1 429Z" fill={flagColor} stroke={flagBorder} strokeWidth="2" />
              <path d="M7 7H203V426.5L105 459.5L7 426.5Z" stroke="#b59043" strokeOpacity=".45" />
            </svg>
            <span className={`absolute inset-x-2 top-[11%] text-center font-serif font-semibold leading-none tracking-tight text-white ${project === 'vf' ? 'text-[30px] md:text-[42px]' : 'text-[38px] md:text-[52px]'}`}>{name}</span>
            <img src={`/projects/menu/new/${project === 'vf' ? 'visitfootball' : 'afus'}-renaissance-transparent.webp`} alt="" className="absolute left-1/2 top-[49%] max-h-[58%] w-[97.5%] -translate-x-1/2 -translate-y-1/2 object-contain" />
          </div>

          <div className="case-hero-copy relative z-10 grid min-w-0 grid-cols-2 gap-4 px-5 pt-[485px] md:gap-8 md:px-[8vw] md:pt-[300px]">
            <p className="min-w-0 max-w-[290px] !text-[.9rem] font-medium leading-[1.25] tracking-[-.025em] md:!text-[clamp(1rem,1.65vw,1.75rem)]">{leftCopy}</p>
            <p className="ml-auto min-w-0 max-w-[330px] !text-[.9rem] font-medium leading-[1.25] tracking-[-.025em] md:!text-[clamp(1rem,1.65vw,1.75rem)]">{rightCopy}</p>
          </div>
        </div>
      </section>
  );
}
