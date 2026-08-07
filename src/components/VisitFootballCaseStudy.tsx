import { useEffect, useRef, useState } from 'react';

const easternDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

type PlaceholderProps = {
  number: number;
  title: string;
  tone?: 'dark' | 'light' | 'blue';
  className?: string;
};

function Placeholder({ number, title, tone = 'light', className = '' }: PlaceholderProps) {
  const tones = {
    dark: 'bg-[#121820] text-white border-white/15',
    light: 'bg-[#f7f6f2] text-[#14181f] border-black/10',
    blue: 'bg-[#e8e3d6] text-[#3d3931] border-black/10',
  };

  return (
    <div className={`relative grid min-h-[320px] place-items-center overflow-hidden border ${tones[tone]} ${className}`}>
      <div className="absolute inset-0 opacity-40" style={{
        backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
        backgroundSize: '42px 42px',
      }} />
      <div className="relative z-10 flex max-w-[70%] flex-col items-center text-center">
        <span className="mb-5 grid h-11 w-11 place-items-center rounded-full border border-current/25 font-sans text-xs">
          {easternDigits(number)}
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] opacity-55">Image placeholder</p>
        <p className="mt-2 text-xl font-medium tracking-tight md:text-2xl">{title}</p>
      </div>
    </div>
  );
}

function ChapterLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-3 font-sans text-sm font-semibold uppercase tracking-normal text-[#111820]">
      <span className="h-2.5 w-2.5 rotate-45 bg-[#111820]" aria-hidden="true" />
      <span className="border-b-2 border-[#111820] pb-1">{children}</span>
    </p>
  );
}

function SectionIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="flex max-w-3xl flex-col items-start">
      <ChapterLabel>{eyebrow}</ChapterLabel>
      <h2 className="mt-5 font-serif text-4xl font-semibold leading-[1.02] tracking-tight text-[#111820] md:text-5xl">{title}</h2>
      {text && <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#111820] md:text-lg">{text}</p>}
    </div>
  );
}

function TwoColumnProse({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-10 grid max-w-5xl gap-6 text-[16px] leading-[1.7] text-[#111820] md:grid-cols-2 md:gap-12 md:text-[18px]">
      {children}
    </div>
  );
}

function Narrative({ children, compact = false }: { children: React.ReactNode; compact?: boolean }) {
  return (
    <div className={`${compact ? 'mt-7 md:mt-8' : 'mt-12 md:mt-16'} max-w-3xl space-y-6 border-l border-[#111820]/20 pl-6 text-[16px] leading-[1.75] text-[#111820] md:pl-8 md:text-[18px]`}>
      {children}
    </div>
  );
}

function QuoteBanner({ children, long = false, full = false, plain = false }: { children: React.ReactNode; long?: boolean; full?: boolean; plain?: boolean }) {
  return (
    <div className={`mt-12 flex w-full items-start gap-5 border border-[#d8d0bc] bg-[#ebe7dc] p-5 shadow-sm md:mt-16 md:gap-8 md:p-8 ${full ? 'max-w-none' : 'max-w-[860px]'}`}>
      <div className="relative shrink-0">
        <div className="h-16 w-16 overflow-hidden bg-[#d98f5e] md:h-20 md:w-20">
          <img loading="lazy" decoding="async" src="/assets/read.webp" alt="Yazid Talbi" className="h-full w-full object-cover object-top" />
        </div>
        <span className="absolute left-full top-1/2 h-0 w-0 -translate-y-1/2 border-y-[7px] border-l-[10px] border-y-transparent border-l-[#d98f5e]" />
      </div>
      <blockquote className={`border-0 p-0 italic tracking-tight text-[#1a202c] ${long ? 'font-sans text-[24px] font-semibold leading-8' : 'font-serif text-[24px] font-semibold leading-8'}`}>
        {long || plain ? children : <>« {children} »</>}
      </blockquote>
    </div>
  );
}

export default function VisitFootballCaseStudy() {
  const [quoteStep, setQuoteStep] = useState(0);
  const [ticketView, setTicketView] = useState<'before' | 'after'>('after');
  const [agentView, setAgentView] = useState(0);
  const [activeSection, setActiveSection] = useState('');
  const [fullscreenImage, setFullscreenImage] = useState<{ number: number; title: string; src?: string } | null>(null);
  const quoteDemoRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const closingCtaRef = useRef<HTMLDivElement>(null);
  const [quoteIsVisible, setQuoteIsVisible] = useState(false);
  const [quoteAutoplay, setQuoteAutoplay] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === quoteDemoRef.current) setQuoteIsVisible(entry.isIntersecting && !document.hidden);
      });
    }, { threshold: 0.35 });

    if (quoteDemoRef.current) observer.observe(quoteDemoRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!quoteIsVisible || !quoteAutoplay) return;
    const timer = window.setInterval(() => setQuoteStep((current) => (current + 1) % 4), 1500);
    return () => window.clearInterval(timer);
  }, [quoteIsVisible, quoteAutoplay]);

  useEffect(() => {
    const sectionIds = ['vf-prologue', 'vf-challenge', 'vf-directions', 'vf-navigation', 'vf-tickets', 'vf-checkout', 'vf-travel', 'vf-operations', 'vf-impact'];
    const sections = sectionIds.map((id) => document.getElementById(id)).filter((section): section is HTMLElement => Boolean(section));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;

    const updateParallaxBanners = () => {
      frame = 0;
      [timelineRef.current, closingCtaRef.current].forEach((banner) => {
        const content = banner?.querySelector<HTMLElement>('[data-parallax-content]');
        if (!banner || !content) return;
        const rect = banner.getBoundingClientRect();
        const viewportCenter = window.innerHeight / 2;
        const bannerCenter = rect.top + rect.height / 2;
        const offset = Math.max(-28, Math.min(28, (viewportCenter - bannerCenter) * 0.045));
        content.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateParallaxBanners);
    };

    updateParallaxBanners();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const desktopFlowImages = [
    '/projects/artisan/vf/A%20checkout%20with%20less%20uncertainty./ORDER%20FLOW%20TICKETS%20-%20STEP%201.jpg',
    '/projects/artisan/vf/A%20checkout%20with%20less%20uncertainty./ORDER%20FLOW%20TICKETS%20-%20STEP%202.jpg',
  ];
  const mobileFlowImages = [
    {
      name: 'Traveller details',
      src: '/projects/artisan/vf/A%20checkout%20with%20less%20uncertainty./ORDER%20FLOW%20TICKETS%20-%20STEP%202%20%20-%20MOBILE.jpg',
    },
    {
      name: 'Payment',
      src: '/projects/artisan/vf/A%20checkout%20with%20less%20uncertainty./ORDER%20FLOW%20TICKETS%20-%20STEP%203%20%20-%20MOBILE%20(1).jpg',
    },
    {
      name: 'Order summary',
      src: '/projects/artisan/vf/A%20checkout%20with%20less%20uncertainty./ORDER%20FLOW%20TICKETS%20-%20STEP%203%20%20-%20MOBILE.jpg',
    },
  ];
  const quoteSteps = ['Match details', 'Flight', 'Hotel', 'Contact information'];
  const quoteImages = [
    '/projects/artisan/vf/quote/MATCH%20DETAILS.webp',
    '/projects/artisan/vf/quote/flight.webp',
    '/projects/artisan/vf/quote/hotel.webp',
    '/projects/artisan/vf/quote/contact%20info.webp',
  ];
  const agentViews = [
    { name: 'Matches', src: '/projects/artisan/vf/strapi%20agent/Group%201109%20(2).png' },
    { name: 'Flight', src: '/projects/artisan/vf/strapi%20agent/Group%201109%20(1).png' },
    { name: 'Accommodation', src: '/projects/artisan/vf/strapi%20agent/Group%201109%20(3).png' },
    { name: 'Extras', src: '/projects/artisan/vf/strapi%20agent/Group%201109%20(4).png' },
  ];

  return (
    <div className="vf-case w-full bg-[#f2f0e9] text-[#111820]">
      {/* 1: Opening */}
      <section className="vf-opening bg-[#f2f0e9] px-6 pb-20 pt-28 md:px-12 md:pb-24 md:pt-36">
        <div className="mx-auto w-full">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(420px,.85fr)] lg:gap-14">
            <div className="max-w-4xl">
              <ChapterLabel>١ / Opening · VisitFootball · ٢٠٢٤</ChapterLabel>
              <h1 className="mt-7 font-serif text-[clamp(4rem,8vw,8rem)] font-medium leading-[.82] tracking-[-.05em]">Match day,<br/>reimagined.</h1>
              <p className="mt-10 max-w-2xl text-xl font-medium leading-snug tracking-tight text-[#111820] md:text-3xl">A new approach to football ticket discovery, travel booking and internal operations.</p>
            </div>
            <div>
              <video
                src="/projects/artisan/vf/video.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Final VisitFootball homepage interface sequence"
                className="block h-auto w-full"
              />
            </div>
          </div>
          <div className="-mx-6 mt-14 grid gap-px border-y border-black/10 bg-black/10 md:-mx-12 md:grid-cols-4">
            {[
              ['Role', 'Product Designer'],
              ['Scope', 'Strategy, UX/UI, systems & handoff'],
              ['Platforms', 'Responsive web & Strapi CMS'],
              ['Delivery', 'Customer and operational workflows'],
            ].map(([label, value]) => (
              <div key={label} className="bg-[#f2f0e9] p-6 first:pl-6 md:p-8 md:first:pl-12">
                <b className="mb-3 block font-serif text-xl font-semibold text-[#111820] md:text-2xl">{label}</b>
                <span className="text-base leading-relaxed text-[#111820] md:text-lg">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2: Prologue */}
      <section id="vf-prologue" className="scroll-mt-24 bg-[#f2f0e9] px-6 pb-24 pt-0 md:px-12 md:pb-36 md:pt-0">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-4xl">
            <ChapterLabel>٢ / The Prologue</ChapterLabel>
            <h2 className="mt-5 font-serif text-5xl font-semibold leading-[.98] tracking-tight text-[#111820] md:text-7xl">Bringing every part of football travel into one connected experience.</h2>
            <p className="mt-8 max-w-3xl text-xl font-semibold leading-relaxed text-[#111820] md:text-2xl">VisitFootball helps supporters find official match tickets, compare seating options, arrange travel and request personalised football packages. The redesigned platform brought these services together in one product language across desktop and mobile.</p>
            <p className="mt-7 max-w-3xl text-base leading-relaxed text-[#111820] md:text-xl">The company’s goal was to reduce the complexity between discovering a match and reaching the stadium. A clearer customer journey saved supporters from navigating disconnected services, while the operational workflow gave the VisitFootball team a more structured way to manage requests and prepare tailored offers.</p>
          </div>
        </div>
      </section>

      <div className="relative border-t border-black/10 bg-[#f2f0e9] xl:pr-80">
        <aside className="absolute inset-y-0 right-0 hidden w-80 border-l border-black/10 bg-[#f2f0e9] xl:block">
          <nav className="sticky top-28 px-9 py-10" aria-label="VisitFootball case study chapters">
            <p className="font-serif text-3xl font-semibold text-[#111820]">The Route</p>
            <div className="mt-7 flex flex-col">
              {[
                ['٢', 'The Prologue', '#vf-prologue'],
                ['٣', 'The Challenge', '#vf-challenge'],
                ['٤', 'The Direction', '#vf-directions'],
                ['٥', 'The System', '#vf-navigation'],
                ['٦', 'The Ticket Selection', '#vf-tickets'],
                ['٧', 'The Booking', '#vf-checkout'],
                ['٨', 'The Travel Experience', '#vf-travel'],
                ['٩', 'The Operations', '#vf-operations'],
                ['١٠', 'The Epilogue', '#vf-impact'],
              ].map(([number, label, href]) => (
                <a key={href} href={href} className={`grid grid-cols-[2.5rem_1fr] gap-2 py-3 text-base leading-snug text-[#111820] transition-all hover:pl-1 hover:opacity-100 ${activeSection === href.slice(1) ? 'font-medium opacity-100' : 'opacity-35'}`}>
                  <span>{number}.</span>
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </nav>
        </aside>

      {/* 3: Challenge, narrative rhythm */}
      <section id="vf-challenge" className="scroll-mt-24 bg-[#f2f0e9] px-6 pb-0 pt-32 md:px-12 md:pb-0 md:pt-44">
        <div className="mx-auto max-w-6xl">
          <SectionIntro eyebrow="٣ / The Challenge" title="A fragmented path to match day." />
          <div className="mt-10 max-w-5xl">
            <div className="grid gap-8 text-base leading-relaxed text-[#111820] md:grid-cols-2 md:gap-14 md:text-lg">
              <p>The previous experience lacked hierarchy, used inconsistent patterns and made the paths between tickets and travel difficult to follow. Before committing to a direction, I studied the legacy product and reviewed P1 Travel and FootballBreak, two direct competitors, comparing how they presented match inventory, travel packages, reassurance and the route from browsing to booking.</p>
              <p>On mobile, dense pages and weak scanning cues made discovery especially demanding. The research confirmed that clarity and trust were essential, but also revealed an opportunity for VisitFootball to feel closer to the emotion of match day without sacrificing practical information. These findings shaped the moodboards, low-fidelity concepts and first product hierarchy.</p>
            </div>
            <div className="mt-12 grid gap-6 border-t border-black/15 pt-8 sm:grid-cols-2">
              <div className="flex items-center gap-5">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#e8e3d6] text-xl font-semibold text-[#111820]">٢</span>
                <p className="text-lg font-semibold text-[#111820]">Direct competitors studied in depth</p>
              </div>
              <div className="flex items-center gap-5">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#e8e3d6] text-xl font-semibold text-[#111820]">٢</span>
                <p className="text-lg font-semibold text-[#111820]">Weeks of early research and exploration</p>
              </div>
            </div>
          </div>
          <QuoteBanner full>
            I stepped back and treated the legacy site as a service map rather than a collection of screens. That shift made the real opportunity clearer: establish predictable paths for people who knew the match they wanted, while still supporting those who needed help planning a broader trip.
          </QuoteBanner>
          <div className="relative mt-16 overflow-hidden md:mt-24">
            <div className="h-[430px] overflow-hidden border border-black/10 md:h-[520px]">
              <img loading="lazy" decoding="async" src="/projects/artisan/vf/Image placeholder Original website.webp" alt="Original VisitFootball homepage" className="h-full w-full object-cover object-top saturate-[.28] sepia-[.32]" />
            </div>
            <button onClick={() => setFullscreenImage({ number: 1, title: 'Original website, complete page', src: '/projects/artisan/vf/Image placeholder Original website.webp' })} className="absolute bottom-5 right-5 rounded-full border border-white/20 bg-black/65 px-4 py-2 text-xs text-white backdrop-blur transition hover:bg-black">View complete page ↗</button>
          </div>
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-[#111820] md:text-lg">The legacy experience gave competing messages and actions almost equal visual weight, making it difficult to understand what mattered first. Patterns shifted between pages, while the restrained visual language did little to communicate the emotion of travelling for a match. Ticket purchasing, travel planning and support also felt like separate journeys rather than parts of one service. On mobile, those problems compounded: dense content, inconsistent cues and long pages made the experience especially difficult to scan.</p>
          <div ref={timelineRef} className="relative z-20 -mx-6 mt-14 w-[calc(100%+3rem)] overflow-hidden bg-[#e8e3d6] px-6 py-14 md:-mx-12 md:mt-20 md:w-[calc(100%+6rem)] md:px-12 md:py-20 xl:w-[calc(100%+26rem)]">
            <div data-parallax-content className="will-change-transform">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-base font-semibold text-[#111820]">Project evolution</p>
                  <h3 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-tight text-[#111820] md:text-5xl">From early direction to an expanding product.</h3>
                </div>
                <div className="shrink-0 sm:text-right">
                  <p className="text-sm font-medium text-[#111820]/60">Total engagement</p>
                  <p className="mt-1 font-serif text-4xl font-semibold text-[#111820]">About ١ year</p>
                </div>
              </div>
              <div className="relative mt-12">
                <div className="absolute left-7 right-7 top-7 hidden h-px bg-black/25 md:block" aria-hidden="true" />
                <div className="grid md:grid-cols-4">
                  {[
                    ['Foundation', 'Data gathering, legacy review, moodboarding and low-fidelity exploration.', '٢ weeks'],
                    ['MVP direction', 'Higher-fidelity designs for the homepage and the first core purchasing journey.', '١ month'],
                    ['Product expansion', 'New pages, VIP travel, personalised quote requests and responsive booking flows.', '٦–٨ months'],
                    ['Iteration and delivery', 'Developer feedback, edge cases, operational workflows and continued refinement.', 'Ongoing'],
                  ].map(([phase, description, duration], index) => (
                    <article key={phase} className="relative border-l border-black/20 pb-10 pl-9 last:pb-0 md:border-0 md:pb-0 md:pl-0 md:pr-8">
                      <div className="absolute -left-[15px] top-0 z-10 grid h-7 w-7 place-items-center rounded-full bg-[#111820] text-xs font-semibold text-white md:relative md:left-auto md:top-auto md:h-14 md:w-14 md:text-base">
                        {easternDigits(index + 1)}
                      </div>
                      <p className="mt-4 text-sm font-semibold text-[#111820]/60 md:mt-6">{duration}</p>
                      <h4 className="mt-2 text-lg font-semibold text-[#111820] md:text-xl">{phase}</h4>
                      <p className="mt-3 max-w-sm text-base leading-relaxed text-[#111820]">{description}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4: Discovery, process plus showcase rhythm */}
      <section id="vf-directions" className="scroll-mt-24 bg-[#f2f0e9] px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionIntro eyebrow="٤ / The Direction" title="Two homepage directions." text="I explored two approaches to balance football emotion with purchasing clarity. One prioritised product discovery and credibility; the other used a campaign-led hero and stronger commercial entry points." />
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            <div>
              <img loading="lazy" decoding="async" src="/projects/artisan/vf/Direction A - discovery-led.webp" alt="VisitFootball homepage direction A, discovery-led" className="block h-auto w-full border border-black/10" />
              <div className="mt-4 flex flex-wrap gap-2">{['Search prominence', 'Trust signals', 'Match density'].map((item) => <span key={item} className="border border-black/10 px-3 py-1.5 text-xs text-[#111820]/60">{item}</span>)}</div>
            </div>
            <div>
              <img loading="lazy" decoding="async" src="/projects/artisan/vf/Direction B - campaign-led.webp" alt="VisitFootball homepage direction B, campaign-led" className="block h-auto w-full border border-black/10" />
              <div className="mt-4 flex flex-wrap gap-2">{['Emotional imagery', 'Commercial entry', 'Mobile hierarchy'].map((item) => <span key={item} className="border border-black/10 px-3 py-1.5 text-xs text-[#111820]/60">{item}</span>)}</div>
            </div>
          </div>
          <Narrative>
            <p>The editorial direction created atmosphere but pushed practical actions too far down the page. The utility-led direction solved that problem, yet felt closer to a ticket marketplace than a premium travel service. The selected design combined emotional context with early access to search, upcoming matches and key actions.</p>
          </Narrative>
          <p className="mt-10 max-w-2xl border-l border-black/20 pl-6 text-base font-medium leading-relaxed text-[#111820] md:text-lg">I prefer interfaces where emotion creates attention, but hierarchy decides what the customer can do with it.</p>

          <div className="mt-16 border-t border-black/10 pt-16">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,.78fr)_minmax(0,1.22fr)] lg:items-end lg:gap-14">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#111820]/50">From direction to delivery</p>
                <h3 className="mt-4 max-w-xl font-serif text-3xl font-semibold leading-tight text-[#111820] md:text-4xl">A prototype that behaved like the product.</h3>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#111820] md:text-lg">I connected the core components in an interactive prototype, including navigation states, responsive variants and search behaviour. This let the team review the experience as a working journey rather than a series of static screens.</p>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#111820] md:text-lg">For developer handoff, reusable component variants were paired with custom colour classes built on the Tailwind scale. The shared naming kept brand colours, interface states and responsive behaviour consistent between Figma and implementation.</p>
                <div className="mt-7 flex flex-wrap gap-2">
                  {['Connected interactions', 'Responsive variants', 'Shared colour classes'].map((item) => (
                    <span key={item} className="border border-black/15 px-3 py-1.5 text-xs font-medium text-[#111820]/65">{item}</span>
                  ))}
                </div>
              </div>
              <figure>
                <div className="overflow-hidden border border-black/10 bg-[#3c3c3c]">
                  <img loading="lazy" decoding="async" src="/projects/artisan/vf/components2.webp" alt="Interactive VisitFootball banner and search component prototype in Figma" className="block h-auto w-full" />
                </div>
                <figcaption className="mt-3 text-sm text-[#111820]/55">Connected component states made the intended interaction visible before development.</figcaption>
              </figure>
            </div>
            <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
              <figure>
                <div className="overflow-hidden border border-black/10 bg-[#3c3c3c]">
                  <img loading="lazy" decoding="async" src="/projects/artisan/vf/components.webp" alt="Responsive VisitFootball navigation and footer component variants in Figma" className="block h-auto w-full" />
                </div>
                <figcaption className="mt-3 text-sm text-[#111820]/55">Navigation and footer variants across desktop and mobile.</figcaption>
              </figure>
              <figure>
                <div className="overflow-hidden border border-black/10 bg-[#3c3c3c]">
                  <img loading="lazy" decoding="async" src="/projects/artisan/vf/designsystem.webp" alt="VisitFootball brand colours and Tailwind-aligned colour classes in Figma" className="block h-auto w-full" />
                </div>
                <figcaption className="mt-3 text-sm text-[#111820]/55">Brand tokens extended with implementation-ready colour classes.</figcaption>
              </figure>
            </div>
          </div>

        </div>
      </section>

      {/* 5: System, compact process rhythm */}
      <section id="vf-navigation" className="scroll-mt-24 border-t border-black/10 bg-[#f2f0e9] px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionIntro eyebrow="٥ / The System" title="Making discover clubs and matches clearer." text="I began with a paper sketch to establish the relationship between competition selection, club navigation and available fixtures before translating the structure into the final interface." />
          <div className="mt-14 grid gap-8 md:grid-cols-2">
            <figure>
              <img loading="lazy" decoding="async" src="/projects/artisan/vf/Paper%20navigation%20sketch.webp" alt="Paper sketch exploring competition, club and match navigation" className="block h-auto w-full border border-black/10" />
              <figcaption className="mt-3 text-base text-[#111820]">Paper navigation sketch</figcaption>
            </figure>
            <figure>
              <img loading="lazy" decoding="async" src="/projects/artisan/vf/Final%20club%20navigation.webp" alt="Final VisitFootball club and match navigation interface" className="block h-auto w-full border border-black/10" />
              <figcaption className="mt-3 text-base text-[#111820]">Final club navigation</figcaption>
            </figure>
          </div>
          <div className="mt-7 grid gap-3 md:grid-cols-3">
            {['Competitions remain globally accessible', 'Clubs are prioritised by relevance', 'Upcoming matches update in context'].map((item, index) => <p key={item} className="border-t border-black/15 pt-4 text-base text-[#111820]"><span className="mr-3 text-[#111820]">{easternDigits(index + 1)}</span>{item}</p>)}
          </div>
          <p className="mt-10 max-w-2xl border-l border-black/20 pl-6 text-base font-medium leading-relaxed text-[#111820] md:text-lg">I use rough sketches to settle relationships before appearance. If the structure does not make sense on paper, visual polish rarely fixes it.</p>
        </div>
      </section>

      {/* 6: Discovery, immersive product rhythm */}
      <section id="vf-tickets" className="scroll-mt-24 border-t border-black/10 bg-[#f2f0e9] px-6 pb-24 pt-32 md:px-12 md:pb-32 md:pt-44">
        <div className="mx-auto max-w-6xl">
          <SectionIntro eyebrow="٦ / The Ticket Selection" title="The road to the stands." text="The central challenge was retaining as much useful information as possible within the available viewport, without reducing the stadium to a decorative illustration or pushing price and ticket detail out of sight." />
          <div className="mt-16 md:mt-24">
            <div className="mb-6 flex flex-wrap gap-3">
              {(['before', 'after'] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => setTicketView(view)}
                  className={`rounded-full border px-6 py-3 text-base font-medium capitalize transition ${ticketView === view ? 'border-[#111820] bg-[#111820] text-white' : 'border-[#111820]/35 text-[#111820]'}`}
                >
                  {view}
                </button>
              ))}
            </div>
            <div className="bg-[#e8e3d6]">
              <div className="flex h-[calc(100svh-12rem)] min-h-[420px] items-center justify-center">
                <img loading="lazy" decoding="async" src={ticketView === 'before' ? '/projects/artisan/vf/ticket%20selection%20experience/before.webp' : '/projects/artisan/vf/ticket%20selection%20experience/after.webp'}
                  alt={ticketView === 'before' ? 'Legacy ticket selection experience' : 'Redesigned ticket selection experience'}
                  className="block h-full w-full object-contain"
                />
              </div>
            </div>
          </div>
          <TwoColumnProse>
            <p>This was a particularly tricky part of the project. The page had to preserve content that supported search visibility and orientation, including breadcrumbs, match naming, venue and competition details, descriptive copy and reassurance, while also exposing the information required to buy. The previous experience contained much of that material, but distributed it vertically. Customers had to move between the stadium, categories, prices and ticket quantity instead of evaluating them as one decision.</p>
            <p>I reorganised the component around the interactive stadium. Selecting an area updated the corresponding category, price and seat information, so the map needed enough space to remain understandable and inviting to click. At the same time, category options, ticket quantity, reassurance and the primary action had to remain visible beside it. Developer reviews helped test long venue names, unavailable areas, changing prices and persistent selections within that viewport.</p>
          </TwoColumnProse>
        </div>
      </section>

      {/* 7: Booking, connected flow rhythm */}
      <section id="vf-checkout" className="scroll-mt-24 border-t border-black/10 bg-[#f2f0e9] px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionIntro eyebrow="٧ / The Booking" title="Checkout with less uncertainty." text="Traveller information, order review and payment became manageable steps. A persistent summary preserved context while support and reassurance remained available throughout the journey." />
          <div className="mt-12 max-w-5xl">
            <h3 className="font-serif text-3xl font-semibold text-[#111820]">Checkout objectives</h3>
            <ul className="mt-7 grid gap-x-10 gap-y-5 border-y border-black/15 py-7 md:grid-cols-2">
              {[
                'Complete checkout in two steps',
                'Support multiple travellers',
                'Keep totals visible',
                'Support personal and company bookings',
                'Clarify warranty benefits',
                'Build trust through support and reviews',
              ].map((objective) => (
                <li key={objective} className="flex items-start gap-3 text-base leading-relaxed text-[#111820] md:text-lg">
                  <span className="mt-2 h-2.5 w-2.5 shrink-0 rotate-45 bg-[#111820]" aria-hidden="true" />
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-12 space-y-14">
            <figure>
              <figcaption className="mb-4 font-serif text-2xl font-semibold text-[#111820]">Traveller details and persistent summary</figcaption>
              <div className="aspect-[16/10] overflow-hidden bg-[#e8e3d6]">
                <img loading="lazy" decoding="async" src={desktopFlowImages[0]} alt="Desktop checkout crop showing traveller details and the persistent order summary" className="block h-auto w-full" />
              </div>
            </figure>
            <figure>
              <figcaption className="mb-4 font-serif text-2xl font-semibold text-[#111820]">Payment methods and order context</figcaption>
              <div className="aspect-[16/10] overflow-hidden bg-[#e8e3d6]">
                <img loading="lazy" decoding="async" src={desktopFlowImages[1]} alt="Desktop checkout crop showing payment methods and the persistent order summary" className="block h-auto w-full" />
              </div>
            </figure>
          </div>
          <TwoColumnProse>
            <p>I reduced checkout to two steps: booking details, then payment. Expandable sections supported multiple travellers without repeating the page, while a company toggle revealed business and VAT fields only when needed. Customers could also compare warranty options before continuing.</p>
            <p>A persistent summary kept the match, seating, travellers, warranty and final price visible. Manager contact details provided direct support, while official-ticket benefits, external reviews and an autoplaying testimonial added reassurance without interrupting the form.</p>
          </TwoColumnProse>
          <div className="mt-16 border-t border-black/10 pt-14">
            <h3 className="font-serif text-3xl font-semibold leading-tight md:text-4xl">The same decisions, adapted for a narrower view.</h3>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#111820] md:text-lg">On mobile, the persistent desktop relationship became a deliberate sequence. Traveller details came first, payment methods expanded only when selected, and the order summary remained available as a distinct confirmation step.</p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {mobileFlowImages.map((screen) => (
                <figure key={screen.name}>
                  <p className="mb-3 text-base font-medium text-[#111820]">{screen.name}</p>
                  <div className="flex h-[680px] items-start justify-center border border-black/10 bg-[#e8e3d6] p-4">
                    <img loading="lazy" decoding="async" src={screen.src}
                      alt={`Mobile checkout: ${screen.name}`}
                      className={`block h-full w-[85%] object-top ${screen.name === 'Payment' ? 'object-contain' : 'object-cover'}`}
                    />
                  </div>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8: Personalised travel, showcase plus progressive form */}
      <section id="vf-travel" className="scroll-mt-24 border-t border-black/10 bg-[#f2f0e9] px-6 py-24 md:px-12 md:py-32">
        <div className="mx-auto max-w-6xl">
          <SectionIntro eyebrow="٨ / The Travel Experience" title="One product language for tickets, travel and hospitality." text="VisitFootball also needed to support higher-value journeys for supporters who wanted hospitality, exclusive access and personalised travel services, not only an immediate ticket purchase." />
          <div className="mt-14">
            <div className="max-w-4xl">
              <p className="mb-3 text-base font-medium text-[#111820]">Establishing the structure</p>
              <div className="overflow-hidden border border-black/10 bg-[#f7f6f2]">
                <img loading="lazy" decoding="async" src="/projects/artisan/vf/VIP/low%20fidelity.webp" alt="Low-fidelity desktop exploration for VIP football packages" className="block h-auto w-full grayscale" />
              </div>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#111820] md:text-lg">The low-fidelity pass established how hospitality, travel services and package detail could coexist before visual hierarchy and football imagery were introduced.</p>
            </div>

            <div className="mt-14">
              <p className="mb-3 text-base font-medium text-[#111820]">Final responsive experience</p>
              <div className="relative hidden min-h-[720px] overflow-hidden border border-black/10 bg-[#e8e3d6] p-8 md:block">
                <div className="absolute bottom-8 left-8 top-8 w-[79%] overflow-hidden border border-black/10 bg-white">
                  <img loading="lazy" decoding="async" src="/projects/artisan/vf/VIP/desktop.webp" alt="Final desktop VIP football packages experience" className="h-full w-full object-cover object-top" />
                </div>
                <div className="absolute bottom-0 right-[4%] top-24 w-[24%] overflow-hidden border border-black/10 bg-white shadow-[0_30px_65px_rgba(0,0,0,.25)]">
                  <img loading="lazy" decoding="async" src="/projects/artisan/vf/VIP/mobile.webp" alt="Final mobile VIP football packages experience" className="h-full w-full object-cover object-top" />
                </div>
                <button onClick={() => setFullscreenImage({ number: 6, title: 'VIP packages, final desktop', src: '/projects/artisan/vf/VIP/desktop.webp' })} className="absolute bottom-12 left-12 rounded-full bg-[#111820] px-4 py-2 text-xs text-white">View desktop ↗</button>
                <button onClick={() => setFullscreenImage({ number: 7, title: 'VIP packages, final mobile', src: '/projects/artisan/vf/VIP/mobile.webp' })} className="absolute bottom-5 right-[5%] rounded-full bg-[#111820] px-4 py-2 text-xs text-white">View mobile ↗</button>
              </div>
              <div className="space-y-5 md:hidden">
                <div className="relative h-[430px] overflow-hidden border border-black/10 bg-white">
                  <img loading="lazy" decoding="async" src="/projects/artisan/vf/VIP/desktop.webp" alt="Final desktop VIP football packages experience" className="h-full w-full object-cover object-top" />
                  <button onClick={() => setFullscreenImage({ number: 6, title: 'VIP packages, final desktop', src: '/projects/artisan/vf/VIP/desktop.webp' })} className="absolute bottom-4 right-4 rounded-full bg-[#111820] px-4 py-2 text-xs text-white">View desktop ↗</button>
                </div>
                <div className="relative mx-auto h-[560px] w-[72%] overflow-hidden border border-black/10 bg-white">
                  <img loading="lazy" decoding="async" src="/projects/artisan/vf/VIP/mobile.webp" alt="Final mobile VIP football packages experience" className="h-full w-full object-cover object-top" />
                  <button onClick={() => setFullscreenImage({ number: 7, title: 'VIP packages, final mobile', src: '/projects/artisan/vf/VIP/mobile.webp' })} className="absolute bottom-4 right-4 rounded-full bg-[#111820] px-4 py-2 text-xs text-white">View mobile ↗</button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-20 border-t border-black/10 pt-16">
            <div>
              <div>
                <h3 className="font-serif text-3xl font-semibold leading-tight md:text-4xl">A guided path for complex requests.</h3>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#111820] md:text-lg">The first version placed every travel field on one page. It was flexible for the business, but demanded too much context too early. Progressive fields kept the initial interface simple and revealed options only when they became relevant.</p>
              </div>
              <p className="mt-8 max-w-2xl border-l border-black/20 pl-6 text-base font-medium leading-relaxed text-[#111820] md:text-lg">I favour progressive disclosure when a service is flexible: customers should discover complexity through relevant choices, not confront all of it at once.</p>
              <div ref={quoteDemoRef} className="mt-10">
                <div className="grid gap-2 sm:grid-cols-4">{quoteSteps.map((step, index) => <button key={step} onClick={() => { setQuoteStep(index); setQuoteAutoplay(false); }} className={`min-h-[104px] border px-4 py-4 text-left text-base font-medium leading-snug transition ${quoteStep === index ? 'border-[#111820] bg-[#111820] text-white' : 'border-black/30 text-[#111820]'}`}><span className="mb-4 block text-lg">{easternDigits(index + 1)}</span>{step}</button>)}</div>
                <div className="mt-3 flex min-h-[440px] items-start justify-center border border-black/10 bg-[#e8e3d6] p-5 md:min-h-[560px] md:p-8">
                  <img loading="lazy" decoding="async" src={quoteImages[quoteStep]}
                    alt={`Quote request flow: ${quoteSteps[quoteStep]}`}
                    className="block h-auto max-h-[680px] max-w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9: Operations */}
      <section id="vf-operations" className="scroll-mt-24 border-t border-black/10 bg-[#f2f0e9] px-6 pb-24 pt-32 md:px-12 md:pb-32 md:pt-44">
        <div className="mx-auto max-w-6xl">
          <SectionIntro eyebrow="٩ / The Operations" title="Making the whole product maintainable." text="This internal experience was designed for the agents who received personalised travel requests. From one operational workspace, they could claim a request, review the customer and traveller information, then prepare the quote that would be sent back to the customer." />
          <div className="mt-7">
            <span className="inline-flex rounded-full border border-[#111820]/30 px-4 py-2 text-sm font-medium text-[#111820]">Strapi UI design system</span>
          </div>
          <div className="mt-14 overflow-hidden border border-black/10 bg-[#f7f6f2] p-4 md:p-8">
            <img loading="lazy" decoding="async" src="/projects/artisan/vf/strapi1.webp" alt="Strapi quote requests overview" className="block h-auto w-full" />
          </div>
          <Narrative>
            <p>Each request became a working case for an agent. The overview showed its status, ownership, selected matches and number of travellers. Inside the request, the agent could use the customer’s original choices as a starting point, then construct an offer across four parts: matches, flights, accommodation and optional extras. This kept the customer request and the commercial response connected instead of forcing the team to rebuild the context across separate tools.</p>
          </Narrative>
          <div className="mt-10 grid gap-3 md:grid-cols-3">
            {[
              ['١', 'Discover requests'],
              ['٢', 'Understand the customer'],
              ['٣', 'Construct and send the quote'],
            ].map(([number, step], index) => (
              <div key={step} className="relative flex min-h-24 items-center gap-4 border border-black/15 bg-[#e8e3d6] px-5 py-5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#111820] text-sm font-semibold text-white">{number}</span>
                <span className="text-base font-semibold leading-snug text-[#111820] md:text-lg">{step}</span>
                {index < 2 && <span className="absolute -right-2.5 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rotate-45 border-r border-t border-black/20 bg-[#e8e3d6] md:block" aria-hidden="true" />}
              </div>
            ))}
          </div>
          <div className="mt-8 space-y-14">
            <div>
              <p className="mb-5 font-serif text-xl font-semibold text-[#111820]">Agent quote preparation</p>
              <div className="mb-6 flex flex-wrap gap-3">
                  {agentViews.map((view, index) => (
                    <button
                      key={view.name}
                      onClick={() => setAgentView(index)}
                      className={`rounded-full border px-5 py-3 text-base font-medium transition ${agentView === index ? 'border-[#111820] bg-[#111820] text-white' : 'border-[#111820]/35 text-[#111820]'}`}
                    >
                      {view.name}
                    </button>
                  ))}
              </div>
              <div className="flex min-h-[360px] items-start justify-center border border-black/10 bg-[#f7f6f2] p-4 md:min-h-[520px] md:p-8">
                  <img loading="lazy" decoding="async" src={agentViews[agentView].src}
                    alt={`Strapi agent ${agentViews[agentView].name.toLowerCase()} quote component`}
                    className="block h-auto max-h-[760px] max-w-full object-contain md:max-h-[900px]"
                  />
              </div>
            </div>
          </div>
          <Narrative>
            <p>A bespoke dashboard offered more visual freedom, but also introduced another interface language and component set to maintain. Strapi was chosen for faster development and shipping, so I worked with developers to separate what its existing system could already support from the custom quote-building behaviour VisitFootball genuinely needed. Extending familiar patterns around request assignment and offer preparation gave agents a clear route from incoming request to a quote ready to send, while keeping implementation maintainable. The client was satisfied with that balance.</p>
          </Narrative>
        </div>
      </section>

      {/* 10: Impact */}
      <section id="vf-impact" className="scroll-mt-24 border-t border-black/10 bg-[#f2f0e9] px-6 pb-0 pt-24 md:px-12 md:pb-0 md:pt-32">
        <div className="mx-auto max-w-6xl">
          <ChapterLabel>١٠ / The Epilogue</ChapterLabel>
          <QuoteBanner full plain>
            <span className="block">“The redesign connected discovery, purchasing and internal operations into one continuous product. Rather than treating marketing, ticketing, checkout and fulfilment as separate experiences, each decision was designed to support the next.</span>
            <span className="mt-4 block">Supporters gained a clearer route from finding a match to completing or requesting a trip, while CityTravel Group B.V. gained a more structured way to turn that intent into tickets, travel packages and quotes its agents could fulfil.”</span>
          </QuoteBanner>
        </div>
          <div ref={closingCtaRef} className="relative z-30 -mx-6 mt-20 w-[calc(100%+3rem)] overflow-hidden md:-mx-12 md:w-[calc(100%+6rem)] xl:w-[calc(100%+26rem)]">
            <div className="vf-contact-strip relative z-30 h-8 w-full bg-[#f5f0e5] md:h-10 lg:h-12" />
            <div className="relative flex min-h-[70vh] flex-col overflow-hidden bg-[#f5f0e5] font-sans md:flex-row">
                <div className="relative z-20 flex w-full flex-col items-start justify-center px-6 py-16 md:w-[55%] md:px-10 md:py-20 lg:px-14 lg:py-24 xl:px-16">
                  <div className="relative flex w-full max-w-lg flex-col">
                  <h3 className="mb-12 font-serif text-[70px] font-medium leading-[0.9] tracking-tighter text-[#1A1A1A] md:text-[90px] lg:text-[115px] xl:text-[130px]">
                    United<br />we thrive
                  </h3>
                  <form className="flex flex-col gap-10" action="https://formspree.io/f/xykroplw" method="POST">
                    <div className="relative w-full">
                      <input type="email" name="email" className="w-full rounded-none border-0 border-b-2 border-black bg-transparent px-0 py-3 pr-8 text-base font-medium text-black placeholder-black transition-colors focus:border-black focus:outline-none md:text-lg" placeholder="Your Email" required />
                      <svg className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-black" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </div>
                    <div className="relative w-full">
                      <textarea name="message" rows={3} className="w-full resize-none rounded-none border-0 border-b-2 border-black bg-transparent px-0 py-3 text-base font-medium text-black placeholder-black transition-colors focus:border-black focus:outline-none md:text-lg" placeholder="Tell me about your project..." required />
                    </div>
                    <div className="mt-4 flex flex-col items-start gap-4">
                      <button type="submit" className="block rounded-full bg-[#1A1A1A] px-12 py-4 text-sm font-medium text-white transition-colors hover:bg-black">Send Message</button>
                    </div>
                  </form>
                  </div>
                </div>
                <div data-parallax-content className="pointer-events-none absolute -bottom-7 -top-7 right-0 z-10 flex w-full items-end justify-end overflow-hidden will-change-transform md:w-[65%]">
                  <img loading="lazy" decoding="async" src="/assets/bird-hd.webp" alt="Pigeon Carrier" className="h-auto w-full max-w-[645px] translate-x-[5%] object-cover object-right-bottom xl:max-w-[815px]" />
                </div>
            </div>
          </div>
       </section>

      </div>

      {fullscreenImage && (
        <div className="fixed inset-0 z-[1000] bg-[#0b1017]/95 p-4 backdrop-blur-md md:p-10" role="dialog" aria-modal="true">
          <button onClick={() => setFullscreenImage(null)} className="absolute right-6 top-6 z-10 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#111820]">Close ×</button>
          <div className="h-full overflow-y-auto pt-16">
            {fullscreenImage.src ? (
              <img loading="lazy" decoding="async" src={fullscreenImage.src} alt={fullscreenImage.title} className="mx-auto block h-auto w-full max-w-6xl" />
            ) : (
              <Placeholder number={fullscreenImage.number} title={fullscreenImage.title} tone="light" className="mx-auto min-h-[1200px] max-w-6xl" />
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes vfFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        @keyframes vfArrow { 0%,100% { transform: translateX(0) } 50% { transform: translateX(8px) } }
        @keyframes vfContactStrip { from { background-position-x: 0 } to { background-position-x: 400px } }
        .vf-contact-strip { background-image: url('/assets/strip.webp'); background-repeat: repeat-x; background-size: auto 100%; background-position: 0 center; animation: vfContactStrip 18s linear infinite; }
        .vf-case input[type="range"] { appearance: none; -webkit-appearance: none; }
        @media (prefers-reduced-motion: reduce) { .vf-case * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; } }
      `}</style>
    </div>
  );
}
