import { useEffect, useRef, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const wrap = 'mx-auto w-full max-w-[1440px] px-5 md:px-8';
const arabicNumerals = (value: string) => value.replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

function Row({ title, children, italic = false }: { title: string; children: ReactNode; italic?: boolean }) {
  return <div className="grid gap-6 md:grid-cols-[30%_1fr] md:gap-12"><h2 className={italic ? 'font-serif text-2xl italic text-[#21152d] md:sticky md:top-8 md:self-start' : 'text-lg font-semibold tracking-tight text-[#21152d]'}>{title}</h2><div className="max-w-[960px] text-[15px] leading-[1.7] text-[#30263a] md:text-base">{children}</div></div>;
}

function Picture({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <div className={`overflow-hidden bg-[#f1ecf7] ${className}`}><img loading="lazy" decoding="async" src={src} alt={alt} className="h-full w-full object-cover" /></div>;
}

function MissingVisual({ title, detail, className = '' }: { title: string; detail: string; className?: string }) {
  return <div className={`flex min-h-[280px] flex-col justify-between border border-dashed border-[#8d8099]/45 bg-[#f4f2f6] p-6 ${className}`}><div><span className="text-xs font-semibold uppercase tracking-[.16em] text-[#7948aa]">Image to replace</span><h3 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h3></div><p className="text-sm text-[#746b7c]">{detail}</p></div>;
}

function EvidenceAccordion({ title, children }: { title: string; children: ReactNode }) {
  return <details className="group border-b border-[#241b2c]/10 py-4"><summary className="-mx-4 flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-5 font-semibold transition-colors duration-300 marker:hidden hover:bg-[#f4f2f6]"><span>{title}</span><span className="font-normal group-open:hidden">+</span><span className="hidden font-normal group-open:block">−</span></summary><div className="space-y-6 pb-6 pt-8">{children}</div></details>;
}

function TechnologyLogo({ name }: { name: string }) {
  if (name === 'Tailwind CSS') return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true"><path fill="#06B6D4" d="M12 6c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.9.2 1.5.9 2.2 1.6 1 1.1 2.1 2.4 4.6 2.4 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.9-.2-1.5-.9-2.2-1.6C15.6 7.3 14.5 6 12 6Zm-6 6c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.9.2 1.5.9 2.2 1.6 1 1.1 2.1 2.4 4.6 2.4 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.9-.2-1.5-.9-2.2-1.6C9.6 13.3 8.5 12 6 12Z" /></svg>;
  if (name === 'Next.js') return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#000"/><path d="M8 7.5v9M8 7.5l9 11M15.5 7.5v6.7" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if (name === 'Figma') return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true"><path fill="#F24E1E" d="M7 2h5v5H7a2.5 2.5 0 0 1 0-5Z"/><path fill="#FF7262" d="M12 2h2.5a2.5 2.5 0 0 1 0 5H12V2Z"/><path fill="#A259FF" d="M7 7h5v5H7a2.5 2.5 0 0 1 0-5Z"/><circle cx="14.5" cy="9.5" r="2.5" fill="#1ABCFE"/><path fill="#0ACF83" d="M7 12h5v2.5A2.5 2.5 0 1 1 7 12Z"/></svg>;
  return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true"><path fill="#3ECF8E" d="M13.2 2.8c.5-.8 1.8-.4 1.7.6l-.6 7.1h6.1c.9 0 1.3 1.1.7 1.7L10.8 22c-.7.7-1.8.1-1.6-.8l1.3-7.7H3.7c-.9 0-1.3-1.1-.7-1.7L13.2 2.8Z"/><path fill="#249361" d="m10.5 13.5 4-3h5.9c.9 0 1.3 1.1.7 1.7L10.8 22c-.7.7-1.8.1-1.6-.8l1.3-7.7Z"/></svg>;
}

const afusPalettes = [
  { title: 'Brand colours', colours: [['Plum', '#C495E5'], ['Old lace', '#FFF5E6'], ['Aubergine', '#2A0A1E'], ['Midnight blue', '#1C0F2B']] },
  { title: 'Secondary colours', colours: [['Black', '#000000'], ['Linen', '#E8E5DC'], ['Sienna', '#7C5F4C'], ['Coral', '#E8583F'], ['White', '#FFFFFF'], ['Slate gray', '#6D698A'], ['Dark slate gray', '#164C4B']] },
];

function AfusColourPalette() {
  return <div className="mt-8 space-y-10">{afusPalettes.map(group => <section key={group.title}><h4 className="text-sm font-semibold uppercase tracking-[.12em] text-[#21152d]">{group.title}</h4><div className={`mt-5 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 ${group.title === 'Brand colours' ? 'lg:grid-cols-[repeat(4,minmax(0,88px))]' : 'lg:grid-cols-[repeat(7,minmax(0,88px))]'}`}>{group.colours.map(([name, hex]) => <div key={`${group.title}-${hex}`} className="min-w-0"><div className="h-12 w-12 rounded-full border border-black/10 shadow-[inset_0_0_0_1px_rgba(255,255,255,.12)]" style={{ backgroundColor: hex }} aria-label={`${name}, ${hex}`} /><div className="mt-3 text-sm font-semibold leading-tight text-[#21152d]">{name}</div><code className="mt-1 block bg-transparent p-0 text-xs uppercase tracking-[.06em] text-[#746b7c]">{hex}</code></div>)}</div></section>)}</div>;
}

function VisualIdentityStory() {
  return <div className="mt-12 space-y-20"><section><h3 className="text-3xl font-semibold tracking-tight text-[#21152d] md:text-4xl">Inspired by my walks</h3><div className="mt-6 max-w-3xl space-y-5 text-[#746b7c]"><p>While walking through my city, I often notice colours, textures and little details that are easy to overlook. Patterned rugs in local markets, a painted balcony, or the soft tones of a neighbourhood facade.</p><p>I like capturing these everyday scenes and finding inspiration in the familiar. They helped shape the warm, expressive visual identity of AFUS, connecting the digital experience to the place I call home.</p></div><div className="mt-10 grid gap-8 md:grid-cols-2"><figure><Picture src="/projects/afus/tapis.jpg" alt="Patterned Moroccan rugs in a local market" className="aspect-[3/4] w-full" /><figcaption className="mt-5"><p className="text-[#746b7c]">Local textiles, rich patterns and handcrafted details.</p></figcaption></figure><figure><Picture src="/projects/afus/balcony.jpg" alt="Colourful balcony and neighbourhood architecture in Morocco" className="aspect-[3/4] w-full" /><figcaption className="mt-5"><p className="text-[#746b7c]">Unexpected palettes found in familiar streets and buildings.</p></figcaption></figure></div></section><section><span className="text-xs font-semibold uppercase tracking-[.18em] text-[#7948aa]">Colour palette</span><h3 className="mt-4 text-3xl font-semibold tracking-tight text-[#21152d]">A warm, expressive system.</h3><AfusColourPalette /></section><section><p className="max-w-3xl text-[#746b7c]">The final system translates those everyday influences into a contemporary identity for the marketplace, without claiming a literal extraction from any single photograph.</p></section></div>;
}

function ProcessItem({ number, title, children, tags, image, alt, placeholders = [], visualContent }: { number: string; title: string; children: ReactNode; tags: string[]; image?: string; alt?: string; placeholders?: { title: string; detail: string }[]; visualContent?: ReactNode }) {
  return <details className="group border-b border-[#241b2c]/10 py-4"><summary className="-mx-4 flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-semibold transition-colors duration-300 marker:hidden hover:bg-[#f4f1f6]"><span>{arabicNumerals(String(Number(number)))} <span className="mx-1 inline-block align-middle text-[0.55em]">⬩</span> {title}</span><span className="text-lg font-normal group-open:hidden">+</span><span className="hidden text-lg font-normal group-open:block">−</span></summary><div className="pt-8"><p>{children}</p><div className="mt-6 flex flex-wrap items-center gap-2"><span className="mr-1 text-xs text-[#8a8191]">Deliverables</span>{tags.map(tag => <span key={tag} className="inline-flex items-center gap-2 rounded-full bg-[#f2eff5] px-4 py-3 text-xs font-medium text-[#372749]"><Check size={16} strokeWidth={2.5} className="shrink-0 text-[#7948aa]" aria-hidden="true" />{tag}</span>)}</div>{image && <Picture src={image} alt={alt || title} className="mt-7 aspect-[1.7]" />}{visualContent}{placeholders.length > 0 && <div className="mt-7 grid gap-6 md:grid-cols-2">{placeholders.map(placeholder => <MissingVisual key={placeholder.title} title={placeholder.title} detail={placeholder.detail} className="min-h-[360px] w-full" />)}</div>}</div></details>;
}

export default function AfusCaseStudy() {
  const caseStudyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = caseStudyRef.current;
    if (!root) return;
    const modal = root.closest('#project-scroll-modal') as HTMLElement | null;
    const lenis = new Lenis({
      ...(modal ? { wrapper: modal, content: root } : {}),
      smoothWheel: true,
      duration: 1.15,
      wheelMultiplier: 0.9,
    });
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  return (
    <div ref={caseStudyRef} className="afus-case w-full bg-white font-sans text-[#21152d]">
      <section className="relative min-h-[760px] overflow-hidden bg-[#fbf5eb] text-[#241027] md:min-h-[900px]" aria-labelledby="afus-hero-title">
        <div className="relative z-30 flex min-w-0 items-center gap-4 overflow-hidden px-5 pt-6 text-[9px] font-semibold uppercase tracking-[.22em] md:gap-6 md:px-10 md:pt-8 md:text-xs md:tracking-[.28em]">
          <span className="shrink-0">Yazid Talbi</span>
          <span className="h-px flex-1 bg-[#241027]/45" aria-hidden="true" />
          <span className="hidden shrink-0 sm:inline">Selected work / 2026</span>
          <span className="shrink-0 sm:hidden">2026</span>
        </div>

        <div className="relative mx-auto min-h-[700px] w-full max-w-[1600px] md:min-h-[830px]">
          <h1 id="afus-hero-title" className="afus-hero-wordmark pointer-events-none absolute -bottom-[.05em] left-1/2 z-0 -translate-x-1/2 whitespace-nowrap !text-[8.5rem] font-normal leading-[.72] tracking-[-.055em] text-[#230b27] md:!text-[clamp(13rem,35vw,34rem)]">Afus</h1>

          <div className="absolute left-1/2 top-0 z-20 h-[470px] w-[min(72vw,360px)] -translate-x-1/2 md:h-[650px] md:w-[min(34vw,520px)]" aria-hidden="true">
            <span className="absolute -top-28 left-[12%] h-48 w-2 origin-bottom rotate-[39deg] bg-[#9d6b0b] shadow-[inset_1px_0_0_#f2c84f] md:-top-36 md:h-60" />
            <span className="absolute -top-28 right-[12%] h-48 w-2 origin-bottom -rotate-[39deg] bg-[#9d6b0b] shadow-[inset_-1px_0_0_#f2c84f] md:-top-36 md:h-60" />
            <div className="absolute left-1/2 top-7 z-20 h-5 w-[calc(100%+70px)] -translate-x-1/2 rounded-full border border-[#6c4307] bg-gradient-to-b from-[#f2c850] via-[#ad740f] to-[#6d4206] shadow-lg md:top-9 md:h-6 md:w-[calc(100%+110px)]">
              <span className="absolute -left-4 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full border border-[#6c4307] bg-[#b77b11] shadow-[inset_0_0_0_5px_#dca92d] md:-left-5 md:h-11 md:w-11" />
              <span className="absolute -right-4 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full border border-[#6c4307] bg-[#b77b11] shadow-[inset_0_0_0_5px_#dca92d] md:-right-5 md:h-11 md:w-11" />
            </div>
            <div className="absolute inset-x-5 bottom-0 top-11 bg-[#c99313] shadow-[0_20px_35px_rgba(67,37,4,.18),inset_18px_0_30px_rgba(255,220,90,.12),inset_-18px_0_30px_rgba(88,47,0,.12)] [clip-path:polygon(0_0,100%_0,100%_78%,50%_100%,0_78%)] md:inset-x-7 md:top-14">
              <div className="absolute inset-3 border border-dashed border-[#f5d670]/75 [clip-path:polygon(0_0,100%_0,100%_77%,50%_100%,0_77%)]" />
              <img src="/projects/menu/new/afus-renaissance-transparent.webp" alt="" className="absolute left-1/2 top-[43%] w-[85%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_12px_12px_rgba(50,26,0,.25)]" />
            </div>
          </div>

          <div className="relative z-10 grid min-w-0 grid-cols-2 gap-4 px-5 pt-[485px] md:gap-8 md:px-[8vw] md:pt-[300px]">
            <p className="min-w-0 max-w-[290px] !text-[.9rem] font-medium leading-[1.25] tracking-[-.025em] md:!text-[clamp(1rem,1.65vw,1.75rem)]">Giving Moroccan makers a digital home for their craft.</p>
            <p className="ml-auto min-w-0 max-w-[330px] !text-[.9rem] font-medium leading-[1.25] tracking-[-.025em] md:!text-[clamp(1rem,1.65vw,1.75rem)]">A marketplace connecting independent artisans with modern customers.</p>
          </div>
        </div>
      </section>

      <section className="bg-[#c79eee] px-5 pb-12 pt-12 md:px-8 md:pb-20 md:pt-20" aria-label="Afus product and campaign reel">
        <div className="mx-auto max-w-[1440px] overflow-hidden bg-[#c79eee]"><video src="/afusvideo.mp4" autoPlay muted loop playsInline preload="metadata" className="block h-auto w-full" /></div>
      </section>

      <div className={`${wrap} py-20 md:py-28`}>
        <section className="mb-16 grid gap-8 md:mb-20 md:grid-cols-[30%_1fr] md:gap-12"><h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#21152d] md:text-5xl">Context &amp; Challenge</h2><p className="max-w-2xl text-2xl leading-snug tracking-tight text-[#30263a]">Why Afus needed to exist: independent Moroccan makers had talent and stories to share, and they needed a digital home built around how they work.</p></section>
        <div className="grid gap-8 md:grid-cols-[30%_1fr_180px] md:gap-12">
          <h2 className="font-serif text-2xl italic text-[#21152d] md:sticky md:top-8 md:self-start">About the project</h2>
          <div className="text-[15px] leading-[1.7] md:text-base"><p className="font-semibold">Afus gives Morocco’s independent artisans a place to open a shop, present their work and reach customers without first building a social media audience.</p><p className="mt-6">After delivering products for clients around the world, I wanted to build something for home. Afus, “hand” in Tamazight, brings discovery, storytelling and practical seller tools together in a marketplace shaped around Moroccan craft.</p></div>
          <div className="space-y-5 text-xs"><div><p className="mb-2 text-[#99919f]">Industry</p><span className="inline-block rounded-full bg-[#f2eff5] px-3 py-2">Marketplace</span></div><div><p className="mb-2 text-[#99919f]">Services</p><div className="flex flex-col items-start gap-2">{['Strategy', 'Branding', 'UX / UI', 'Growth'].map(x => <span key={x} className="rounded-full bg-[#f2eff5] px-3 py-2">{x}</span>)}</div></div></div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3 md:mt-20 md:grid-cols-4 md:gap-5">
          {[['٨٠٪', 'Visitors used mobile'], ['+٦٠٪', 'Registrations after introducing an educational modal'], ['٢ months', 'Discovery before the first product direction']].map(([value, label]) => <div key={value} className="flex min-h-[230px] flex-col justify-between bg-[#f4f2f6] p-5 md:min-h-[300px] md:p-6"><span className="text-3xl font-semibold tracking-tight md:text-4xl">{value}</span><span className="text-xs leading-relaxed text-[#746b7c]">{label}</span></div>)}
          <div className="relative flex min-h-[230px] flex-col justify-between overflow-hidden border border-[#241b2c]/15 bg-white p-5 md:min-h-[300px] md:p-6"><img src="/assets/bird-hd.webp" alt="Carrier pigeon illustration" className="pointer-events-none absolute bottom-[-2%] right-[-24%] h-[76%] w-[90%] object-contain object-right-bottom" /><h3 className="relative z-10 w-[82%] text-[18px] font-semibold leading-tight text-[#1F1A16] md:text-xl"><span className="block">Discuss</span><span className="block w-[68%]">your product</span><span className="block w-[48%]">with me</span></h3><a href="/#contact" className="relative z-10 w-fit rounded-full bg-[#D49D1D] px-5 py-3 text-sm font-semibold uppercase tracking-[.06em] text-[#1F1A16] transition-colors duration-300 hover:bg-[#e4b43a]">Book a call</a></div>
        </div>

        <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-[.8fr_1.8fr] md:gap-6"><Picture src="/projects/afus/djellaba.jpg" alt="Moroccan djellaba representing the craft and cultural context behind Afus" className="aspect-square" /><Picture src="/projects/afus/3.webp" alt="Afus marketplace experience" className="aspect-[1.45]" /></div>

        <div className="mt-20 md:mt-28"><Row title="Challenge"><p>Moroccan makers were selling across social feeds, classifieds, messages and personal recommendations. Each artisan had to build visibility alone, while buyers had few consistent ways to discover the people and stories behind handmade work.</p><p className="mt-5">The challenge was to build trust on both sides of a new marketplace: give artisans a compelling reason to join and make their work easy for customers to find and understand.</p></Row></div>
        <Picture src="/projects/afus/challange.png" alt="Afus challenge" className="mt-12 aspect-[1.65] md:mt-16" />

        <section className="hidden"><div><div className="hidden"><span className="text-xs font-semibold uppercase tracking-[.18em] text-[#7948aa]">The turning point</span><h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-[#21152d] md:text-5xl">The Experience</h2></div><div className="max-w-[960px]"><p className="max-w-2xl text-2xl leading-snug tracking-tight text-[#30263a]">One marketplace, shaped around two audiences and three product principles.</p><div className="mt-12 grid gap-px bg-[#241b2c]/10 md:grid-cols-2"><article className="bg-[#f4f2f6] p-7 md:p-9"><span className="text-xs font-semibold uppercase tracking-[.16em] text-[#7948aa]">For buyers</span><h3 className="mt-5 text-2xl font-semibold">Discover with confidence</h3><p className="mt-4 text-[#746b7c]">Explore Moroccan craft through categories, cities, collections and the people who make each object.</p></article><article className="bg-[#f4f2f6] p-7 md:p-9"><span className="text-xs font-semibold uppercase tracking-[.16em] text-[#7948aa]">For artisans</span><h3 className="mt-5 text-2xl font-semibold">Sell with identity</h3><p className="mt-4 text-[#746b7c]">Open a recognisable shop, tell the story behind the work and reach customers without first building a social following.</p></article></div><div className="mt-12">{[
          ['١', 'Discover', 'Create several natural paths into the catalogue through categories, cities, collections and maker profiles.'],
          ['٢', 'Connect', 'Keep the artisan visible throughout the journey so every object remains connected to its maker, story and place of origin.'],
          ['٣', 'Trust', 'Reduce hesitation with clear product information, visible identities, delivery expectations and familiar payment cues.'],
        ].map(([number, title, text]) => <article key={number} className="grid gap-4 border-b border-[#241b2c]/10 py-7 last:border-0 md:grid-cols-[3rem_1fr]"><span className="text-2xl font-semibold text-[#7948aa]">{number}</span><div><h3 className="text-xl font-semibold">{title}</h3><p className="mt-3 text-[#746b7c]">{text}</p></div></article>)}</div></div></div></section>

        <section className="mt-20 md:mt-28"><div className="grid gap-8 md:grid-cols-[30%_1fr] md:gap-12"><h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#21152d] md:text-5xl">Design Solutions</h2><p className="max-w-2xl text-2xl leading-snug tracking-tight text-[#30263a]">How the strategy became a brand, marketplace and responsive product for real buyers and sellers.</p></div></section>

        <div className="mt-16 md:mt-24"><Row title="Branding" italic><p>Afus needed to feel contemporary and distinctive while remaining connected to the materials, people and traditions behind the work.</p><div className="mt-8"><ProcessItem number="01" title="Research and positioning" tags={['Market research', 'Seller conversations', 'Positioning']} image="/projects/positioning.png" alt="Afus research and positioning">I studied existing marketplace habits and spoke with prospective sellers. Avito, Facebook Marketplace and Instagram offered familiar ways to reach buyers while placing presentation, trust and growth entirely in each artisan’s hands.</ProcessItem><ProcessItem number="02" title="Visual identity" tags={['Colour & typography', 'Brand system']} visualContent={<VisualIdentityStory />}>The identity grew from details I kept noticing in everyday Morocco: familiar colours, tactile materials and expressive combinations that feel both ordinary and distinctive.</ProcessItem></div></Row></div>

        <Picture src="/projects/afus/mockup1.png" alt="The AFUS marketplace experience" className="mt-12 aspect-[112/75] w-full !bg-transparent [&_img]:object-contain md:mt-16" />

        <div className="mt-20 md:mt-28"><Row title="Product experience"><p className="mb-8">The product system brings discovery, maker identity, purchase confidence and responsive behaviour into one experience.</p>
          <EvidenceAccordion title="Marketplace design"><p>The marketplace puts the work first, combining rich photography and maker stories with familiar commerce patterns, clear prices and practical trust cues.</p><div className="mt-8 border-y border-[#241b2c]/15">{[
            ['١', 'Discovery and research', 'I mapped how people discover handmade products and where existing experiences create uncertainty.'],
            ['٢', 'Marketplace experience', 'Categories, craft techniques and maker identity work together to help customers discover products.'],
            ['٣', 'Seller onboarding', 'Sellers start with an image of their work, then add product details before completing their account and shop.'],
          ].map(([number, title, text]) => <article key={number} className="grid gap-4 border-b border-[#241b2c]/15 py-6 last:border-0 md:grid-cols-[3rem_1fr]"><span className="text-2xl font-semibold text-[#7948aa]">{number}</span><div><h3 className="text-xl font-semibold">{title}</h3><p className="mt-3">{text}</p></div></article>)}</div></EvidenceAccordion>
          <EvidenceAccordion title="Exploring the catalogue"><p>Familiar categories provide the first layer of discovery. City-led browsing gives the marketplace a distinctly Moroccan sense of place.</p><div className="grid aspect-[16/9] w-full grid-cols-2 items-center justify-items-center gap-4 bg-[#e9f0f8] p-6 sm:gap-6 sm:p-10 md:gap-8 md:p-14"><a href="https://afus.ma/fr/listing/47/brasero-marocain-mejmer-terre-cuite-fait-main" target="_blank" rel="noreferrer" className="block w-full max-w-[300px] bg-white p-3 text-[#21152d] shadow-sm sm:p-4"><div className="afus-product-frame relative aspect-square overflow-hidden bg-neutral-100"><img alt="Brasero marocain mejmer en terre cuite fait main" loading="lazy" decoding="async" src="/projects/afus/brasero-product.avif" className="absolute inset-0 h-full w-full object-cover" /></div><div className="mt-3 space-y-2"><div className="truncate text-base font-semibold leading-tight tracking-tight text-neutral-900">Handmade Moroccan Brasero</div><div className="h-2 w-3/5 rounded-full bg-neutral-200" aria-hidden="true" /><div className="text-base font-bold text-black">99 MAD</div></div></a><a href="https://afus.ma/fr/listing/100/handwoven-moroccan-berber-wool-rug-150-80-cm" target="_blank" rel="noreferrer" className="block w-full max-w-[300px] bg-white p-3 text-[#21152d] shadow-sm sm:p-4"><div className="afus-product-frame relative aspect-square overflow-hidden bg-neutral-100"><img alt="Handwoven Moroccan Berber Wool Rug – 150×80 cm" loading="lazy" decoding="async" src="/projects/afus/berber-rug-product.png" className="absolute inset-0 h-full w-full object-cover" /></div><div className="mt-3 space-y-2"><div className="truncate text-base font-semibold leading-tight tracking-tight text-neutral-900">Handwoven Berber Wool Rug</div><div className="h-2 w-3/5 rounded-full bg-neutral-200" aria-hidden="true" /><div className="text-base font-bold text-black">650 MAD</div></div></a></div><Picture src="/projects/afus/cities.png" alt="Afus city-led catalogue browsing" className="aspect-[1672/941] w-full !bg-transparent [&_img]:object-contain" /></EvidenceAccordion>
          <EvidenceAccordion title="Making the maker visible"><p>The storefront is part of the product. Each shop becomes a recognisable destination rather than a faceless list of products.</p><div className="flex flex-wrap gap-2">{['Maker profile', 'Product catalogue', 'Reviews', 'FAQ', 'Cash on delivery'].map(item => <span key={item} className="rounded-full bg-[#f2eff5] px-4 py-3 text-sm font-medium">{item}</span>)}</div><Picture src="/projects/seller-dashboard.png" alt="Afus seller dashboard" className="w-full !bg-transparent [&_img]:h-auto [&_img]:object-contain" /></EvidenceAccordion>
          <EvidenceAccordion title="Responsive product"><p>The public experience adapts across screen sizes, keeping product discovery and key marketplace actions clear on mobile.</p><Picture src="/projects/afus/mobile.png" alt="Afus responsive mobile product experience" className="aspect-[656/369] w-full !bg-transparent [&_img]:object-contain" /></EvidenceAccordion>
          <EvidenceAccordion title="Language as access"><p className="text-2xl leading-snug tracking-tight text-[#30263a]">Afus was designed as Morocco’s first native marketplace to support Tifinagh, alongside Arabic, French and English.</p><p className="mt-6 text-[#746b7c]">Multilingual support was more than translation. It made the product more inclusive for artisans and buyers, strengthened the platform’s cultural foundation and ensured Amazigh identity had a first-class place within the interface.</p><div className="mt-10 grid gap-12 md:grid-cols-[1.25fr_.75fr] md:gap-16"><div><strong className="block font-sans text-6xl font-normal leading-none text-[#704292] md:text-8xl">ⴰⴼⵓⵙ</strong><p className="mt-6 max-w-md text-[#746b7c]">The name Afus means “hand” in Tamazight: the hand that makes, carries knowledge and connects generations.</p></div><div className="space-y-4 text-2xl text-[#21152d]"><div>ⵜⵉⴼⵉⵏⴰⵖ</div><div>العربية</div><div>Français</div><div>English</div></div></div></EvidenceAccordion>
        </Row></div>

        <Picture src="/projects/afus/social.png" alt="Afus social media campaign and content system" className="mt-12 aspect-[112/75] [&_img]:object-contain md:mt-16" />

        <div className="mt-20 md:mt-28"><Row title="Social media strategy"><div className="grid gap-8 md:grid-cols-2 md:gap-14"><p className="text-[#30263a]">Instagram gave Afus a public space to educate buyers, recruit artisans and make the marketplace feel active. Product education explained how the service works, while clear calls to action helped makers understand how to participate.</p><p className="text-[#30263a]">Maker stories, materials and creative processes brought a human voice to the brand. Campaign posts, carousels and short videos formed a flexible publishing system that stayed recognisable while adapting to launches, education and community growth.</p></div><a href="https://www.instagram.com/afus_ma/" target="_blank" rel="noreferrer" className="mt-8 inline-flex rounded-full border border-[#241b2c]/20 px-5 py-3 font-semibold transition-colors duration-300 hover:bg-[#f4f2f6]">Visit @afus_ma ↗</a><div className="mt-12 bg-[#280a29] p-6 sm:p-10 md:p-14"><Picture src="/projects/afus/social2.png" alt="Afus social media content and campaign system" className="aspect-[1110/1417] w-full !bg-transparent [&_img]:object-contain" /></div></Row></div>

        <section className="hidden"><div className="grid gap-8 md:grid-cols-[30%_1fr] md:gap-12"><h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#21152d] md:text-5xl">Discovery &amp; Insights</h2><p className="max-w-2xl text-2xl leading-snug tracking-tight text-[#30263a]">What artisans and buyers needed before a marketplace like Afus could earn their attention and trust.</p></div><div className="mt-14 md:ml-[calc(30%+3rem)] md:mt-20"><div className="max-w-[960px]">{[
          ['١', 'Discovery was fragmented', 'Buyers moved between social feeds, classifieds, messages and personal recommendations. This made handmade work difficult to explore consistently and with intent.'],
          ['٢', 'Makers carried the whole burden', 'Every artisan had to build an audience, explain their process, establish trust and manage enquiries alone. The platform needed to create shared visibility without erasing individual identity.'],
          ['٣', 'Trust had to be designed in', 'A new marketplace needed to earn confidence. Maker stories, clear product information, delivery expectations and familiar payment cues answered uncertainty throughout the journey.'],
        ].map(([number, label, text]) => <details key={label} className="group border-b border-[#241b2c]/10 py-4"><summary className="-mx-4 flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-semibold transition-colors duration-300 marker:hidden hover:bg-[#f4f1f6]"><span>{number} <span className="mx-1 inline-block align-middle text-[0.55em]">⬩</span> {label}</span><span className="text-lg font-normal group-open:hidden">+</span><span className="hidden text-lg font-normal group-open:block">−</span></summary><p className="max-w-3xl pb-6 pt-4 text-base font-normal leading-[1.7] text-[#746b7c]">{text}</p></details>)}</div></div></section>

        <Picture src="/projects/product-experience.png" alt="Afus product experience" className="mt-16 aspect-[1.7] w-full !bg-transparent [&_img]:object-contain md:mt-24" />

        <section className="mt-20 md:mt-28"><div className="grid gap-8 md:grid-cols-[30%_1fr] md:gap-12"><h2 className="text-4xl font-semibold leading-tight tracking-tight text-[#21152d] md:text-5xl">Results &amp; Reflections</h2><p className="max-w-2xl text-2xl leading-snug tracking-tight text-[#30263a]">What the work achieved, what real behaviour revealed and how those lessons shaped the product that followed.</p></div></section>

        <div className="mt-20 md:mt-28"><Row title="Launch & growth" italic><article><p className="text-2xl leading-snug tracking-tight text-[#30263a]">The launch attracted attention. Helping visitors understand the marketplace became the next challenge.</p><p className="mt-7">As more artisans arrived, direct messages repeated the same question: “How does this work?” Afus already had an About page and an active social presence, yet those explanations lived away from the marketplace. People came to browse products and rarely interrupted that journey to learn the wider story.</p><p className="mt-6">Analytics showed where people stopped, while Hotjar heatmaps, messages and early user conversations explained why. Visitors were interested and needed more context before they could see the value of the model. The conventional marketplace structure expected that understanding too early in the journey.</p><Picture src="/projects/afus/modal.png" alt="Afus educational modal" className="mt-10 aspect-[1887/1216] w-full !bg-transparent [&_img]:object-contain" /><p className="mt-8">I introduced an immersive educational modal directly on the landing experience. It brought the purpose of Afus, social proof and the path for joining into the same context as the catalogue. Its depth gave the product enough space to explain a new marketplace model clearly.</p><p className="mt-6">Within the first hours of releasing it, registrations increased by <strong className="font-semibold text-[#7948aa]">٦٠٪</strong>. The result reinforced a broader product lesson: quantitative signals locate a break in the journey, while qualitative evidence reveals what people need to continue.</p><a href="https://www.linkedin.com/feed/update/urn:li:activity:7478740867374206976/" target="_blank" rel="noreferrer" className="mt-8 inline-flex rounded-full border border-[#241b2c]/20 px-5 py-3 font-semibold transition-colors duration-300 hover:bg-[#f4f2f6]">Read the launch reflection ↗</a></article></Row></div>

        <div className="mt-20 md:mt-28"><Row title="Outcomes"><ul className="space-y-5">{['Marketplace and identity built around Moroccan makers and their work.', 'Mobile-first seller journey starts with the product and builds momentum toward opening a shop.', 'Contextual introduction increased registrations by ٦٠٪ in its first hours.', 'Growing artisan community supports a continuous loop of feedback, learning and improvement.'].map(item => <li key={item} className="flex gap-4"><span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#7948aa] text-white"><Check size={18} strokeWidth={3} aria-hidden="true" /></span><span>{item}</span></li>)}</ul></Row></div>
        <div className="mt-20 md:mt-28"><Row title="Reflection"><p>Afus expanded my understanding of product ownership. I worked across research, design, frontend optimisation, campaign planning, support and customer feedback, taking responsibility for the journey from the first hypothesis to adoption.</p><div className="mt-10">
          <details className="group border-b border-[#241b2c]/10 py-4"><summary className="-mx-4 flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-semibold transition-colors duration-300 marker:hidden hover:bg-[#f4f1f6]"><span>My role</span><span className="group-open:hidden">+</span><span className="hidden group-open:block">−</span></summary><div className="flex flex-wrap gap-3 pt-8">{['Founder', 'Product design', 'Research', 'Brand & growth'].map(role => <span key={role} className="rounded-full bg-[#f2eff5] px-5 py-3 text-base font-medium">{role}</span>)}</div></details>
          <details className="group border-b border-[#241b2c]/10 py-4"><summary className="-mx-4 flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-semibold transition-colors duration-300 marker:hidden hover:bg-[#f4f1f6]"><span>Technologies</span><span className="group-open:hidden">+</span><span className="hidden group-open:block">−</span></summary><div className="flex flex-wrap gap-3 pt-8">{['Tailwind CSS', 'Next.js', 'Figma', 'Supabase'].map(technology => <span key={technology} className="inline-flex items-center gap-3 rounded-full bg-[#f2eff5] px-5 py-3 text-base font-medium"><TechnologyLogo name={technology} />{technology}</span>)}</div></details>
        </div></Row></div>
      </div>

      <section className="border-t border-black/10 bg-white px-6 pb-0 md:px-12">
        <div className="-mx-6 bg-[#eef3f9] px-6 py-20 md:-mx-12 md:px-12 md:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="flex w-full items-start gap-5 p-5 md:gap-8 md:p-8">
              <div className="relative shrink-0">
                <div className="h-16 w-16 overflow-hidden bg-[#d98f5e] md:h-20 md:w-20"><img loading="lazy" decoding="async" src="/assets/read.webp" alt="Yazid Talbi" className="h-full w-full object-cover object-top" /></div>
                <span className="absolute left-full top-1/2 h-0 w-0 -translate-y-1/2 border-y-[7px] border-l-[10px] border-y-transparent border-l-[#d98f5e]" />
              </div>
              <blockquote className="border-0 p-0 font-serif text-[24px] font-semibold not-italic leading-8 tracking-tight text-[#1a202c]">
                <span className="block">“Building Afus expanded the way I think about product ownership. I carried the work from research and positioning through identity, product design, frontend decisions, launch, support and iteration.</span>
                <span className="mt-4 block">Working directly with artisans and watching how people used the marketplace taught me to treat every message, hesitation and behaviour as part of the design process. Afus became my way of building for home and creating a digital space where Moroccan craft can be discovered with the care it deserves.”</span>
              </blockquote>
            </div>
          </div>
        </div>

        <div id="afus-contact" className="relative z-30 -mx-6 w-[calc(100%+3rem)] overflow-hidden md:-mx-12 md:w-[calc(100%+6rem)]">
          <div className="afus-contact-strip relative z-30 h-8 w-full bg-[#f5f0e5] md:h-10 lg:h-12" />
          <div className="relative min-h-[70vh] overflow-hidden bg-[#f5f0e5] font-sans">
            <div className="relative z-20 mx-auto flex min-h-[70vh] w-full max-w-6xl flex-col px-6 md:flex-row md:px-0">
              <div className="flex w-full flex-col items-start justify-center py-16 md:w-[55%] md:py-20 lg:py-24">
                <div className="relative flex w-full max-w-lg flex-col">
                  <h3 className="mb-12 font-serif text-[70px] font-medium leading-[0.9] tracking-tighter text-[#1A1A1A] md:text-[90px] lg:text-[115px] xl:text-[130px]">United<br />we thrive</h3>
                  <form className="flex flex-col gap-10" action="https://formspree.io/f/xykroplw" method="POST">
                    <div className="relative w-full">
                      <input type="email" name="email" className="w-full rounded-none border-0 border-b-2 border-black bg-transparent px-0 py-3 pr-8 text-base font-medium text-black placeholder-black focus:border-black focus:outline-none md:text-lg" placeholder="Your Email" required />
                      <svg className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-black" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                    </div>
                    <div className="relative w-full"><textarea name="message" rows={3} className="w-full resize-none rounded-none border-0 border-b-2 border-black bg-transparent px-0 py-3 text-base font-medium text-black placeholder-black focus:border-black focus:outline-none md:text-lg" placeholder="Tell me about your project..." required /></div>
                    <div className="mt-4 flex flex-col items-start gap-4"><button type="submit" className="block rounded-full bg-[#1A1A1A] px-12 py-4 text-sm font-medium text-white transition-colors hover:bg-black">Send Message</button></div>
                  </form>
                </div>
              </div>
            </div>
            <div className="pointer-events-none absolute -bottom-7 -top-7 right-0 z-10 flex w-full items-end justify-end overflow-hidden md:w-[65%]"><img loading="lazy" decoding="async" src="/assets/bird-hd.webp" alt="Carrier pigeon" className="h-auto w-full max-w-[645px] translate-x-[5%] object-cover object-right-bottom xl:max-w-[815px]" /></div>
          </div>
        </div>
      </section>
      <style>{`
        @font-face { font-family: 'Perfect Challenge'; src: url('/Perfect%20Challenge%20Font/Perfect%20Challenge%20Web-TTF/PerfectChallenge-Regular.woff2') format('woff2'); font-style: normal; font-weight: 400; font-display: swap; }
        .afus-hero-wordmark { font-family: 'Perfect Challenge', serif; }
        .afus-case p, .afus-case li { font-size: clamp(1.05rem, 1.5vw, 1.5rem); line-height: 1.5; }
        .afus-case summary { font-size: clamp(1.05rem, 1.5vw, 1.5rem); }
        .afus-case h2 { font-size: clamp(1.4rem, 2.1vw, 1.875rem); }
        .afus-case h1 { font-size: clamp(2.7rem, 5.4vw, 5.5rem); }
        .afus-case span.text-xs, .afus-case div.text-xs, .afus-case a { font-size: clamp(.875rem, 1.05vw, 1.125rem); }
        .afus-case .max-w-\\[220px\\], .afus-case .max-w-\\[160px\\] { max-width: none; }
        .afus-case details { overflow-wrap: anywhere; }
        @keyframes afusContactStrip { from { background-position-x: 0; } to { background-position-x: 400px; } }
        .afus-contact-strip { background-image: url('/assets/strip.webp'); background-repeat: repeat-x; background-size: auto 100%; background-position: 0 center; animation: afusContactStrip 18s linear infinite; }
        .afus-product-frame {
          clip-path: polygon(14px 0, calc(100% - 14px) 0, calc(100% - 14px) 4px, calc(100% - 10px) 10px, calc(100% - 4px) 14px, 100% 14px, 100% calc(100% - 14px), calc(100% - 4px) calc(100% - 14px), calc(100% - 10px) calc(100% - 10px), calc(100% - 14px) calc(100% - 4px), calc(100% - 14px) 100%, 14px 100%, 14px calc(100% - 4px), 10px calc(100% - 10px), 4px calc(100% - 14px), 0 calc(100% - 14px), 0 14px, 4px 14px, 10px 10px, 14px 4px);
        }
      `}</style>
    </div>
  );
}
