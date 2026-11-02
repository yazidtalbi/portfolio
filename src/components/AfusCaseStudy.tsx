import { useEffect, useRef, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const wrap = 'mx-auto w-full max-w-[1440px] px-5 md:px-8';
const arabicNumerals = (value: string) => value.replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

function Row({ title, children, italic = false }: { title: string; children: ReactNode; italic?: boolean }) {
  return <div className="grid gap-6 md:grid-cols-[30%_1fr] md:gap-12"><h2 className={italic ? 'font-serif text-2xl italic text-[#21152d]' : 'text-lg font-semibold tracking-tight text-[#21152d]'}>{title}</h2><div className="max-w-[960px] text-[15px] leading-[1.7] text-[#30263a] md:text-base">{children}</div></div>;
}

function Picture({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <div className={`overflow-hidden bg-[#f1ecf7] ${className}`}><img loading="lazy" decoding="async" src={src} alt={alt} className="h-full w-full object-cover" /></div>;
}

function TechnologyLogo({ name }: { name: string }) {
  if (name === 'Tailwind CSS') return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true"><path fill="#06B6D4" d="M12 6c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.9.2 1.5.9 2.2 1.6 1 1.1 2.1 2.4 4.6 2.4 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.9-.2-1.5-.9-2.2-1.6C15.6 7.3 14.5 6 12 6Zm-6 6c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.9.2 1.5.9 2.2 1.6 1 1.1 2.1 2.4 4.6 2.4 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.9-.2-1.5-.9-2.2-1.6C9.6 13.3 8.5 12 6 12Z" /></svg>;
  if (name === 'Next.js') return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#000"/><path d="M8 7.5v9M8 7.5l9 11M15.5 7.5v6.7" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if (name === 'Figma') return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true"><path fill="#F24E1E" d="M7 2h5v5H7a2.5 2.5 0 0 1 0-5Z"/><path fill="#FF7262" d="M12 2h2.5a2.5 2.5 0 0 1 0 5H12V2Z"/><path fill="#A259FF" d="M7 7h5v5H7a2.5 2.5 0 0 1 0-5Z"/><circle cx="14.5" cy="9.5" r="2.5" fill="#1ABCFE"/><path fill="#0ACF83" d="M7 12h5v2.5A2.5 2.5 0 1 1 7 12Z"/></svg>;
  return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true"><path fill="#3ECF8E" d="M13.2 2.8c.5-.8 1.8-.4 1.7.6l-.6 7.1h6.1c.9 0 1.3 1.1.7 1.7L10.8 22c-.7.7-1.8.1-1.6-.8l1.3-7.7H3.7c-.9 0-1.3-1.1-.7-1.7L13.2 2.8Z"/><path fill="#249361" d="m10.5 13.5 4-3h5.9c.9 0 1.3 1.1.7 1.7L10.8 22c-.7.7-1.8.1-1.6-.8l1.3-7.7Z"/></svg>;
}

function ProcessItem({ number, title, children, tags, image, alt }: { number: string; title: string; children: ReactNode; tags: string[]; image?: string; alt?: string }) {
  return <details className="group border-b border-[#241b2c]/10 py-4"><summary className="-mx-4 flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-semibold transition-colors duration-300 marker:hidden hover:bg-[#f4f1f6]"><span>{arabicNumerals(String(Number(number)))} — {title}</span><span className="text-lg font-normal group-open:hidden">+</span><span className="hidden text-lg font-normal group-open:block">−</span></summary><div className="pt-8"><p>{children}</p><div className="mt-6 flex flex-wrap items-center gap-2"><span className="mr-1 text-xs text-[#8a8191]">Deliverables</span>{tags.map(tag => <span key={tag} className="inline-flex items-center gap-2 rounded-full bg-[#f2eff5] px-4 py-3 text-xs font-medium text-[#372749]"><Check size={16} strokeWidth={2.5} className="shrink-0 text-[#7948aa]" aria-hidden="true" />{tag}</span>)}</div>{image && <Picture src={image} alt={alt || title} className="mt-7 aspect-[1.7]" />}</div></details>;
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
      <section className="bg-[#170d26] text-white">
        <div className={`${wrap} pb-16 pt-28 md:pb-20 md:pt-36`}>
          <div className="mb-7 flex items-center gap-3 text-sm font-medium"><span className="grid h-9 w-9 place-items-center bg-[#a66cce] text-xl font-bold">✳</span> Afus</div>
          <div className="grid items-end gap-8 md:grid-cols-[1fr_220px] md:gap-16">
            <h1 className="max-w-[800px] text-[clamp(2.7rem,5.4vw,5.5rem)] font-semibold leading-[1.02] tracking-[-.055em]">Giving Moroccan makers a digital home for their craft</h1>
            <p className="max-w-[220px] text-sm leading-relaxed text-white/60">A marketplace, brand and growth engine connecting independent artisans with modern customers.</p>
          </div>
        </div>
      </section>

      <section className="bg-[#c79eee] px-5 pb-12 pt-12 md:px-8 md:pb-20 md:pt-20" aria-label="Afus product and campaign reel">
        <div className="mx-auto max-w-[1440px] overflow-hidden bg-[#c79eee]"><video src="/afusvideo.mp4" autoPlay muted loop playsInline preload="metadata" className="block h-auto w-full" /></div>
      </section>

      <div className={`${wrap} py-20 md:py-28`}>
        <div className="grid gap-8 md:grid-cols-[30%_1fr_180px] md:gap-12">
          <h2 className="text-lg font-semibold tracking-tight">About the project</h2>
          <div className="text-[15px] leading-[1.7] md:text-base"><p className="font-semibold">Afus gives Morocco’s independent artisans a place to open a shop, present their work and reach customers without first building a social media audience.</p><p className="mt-6">After delivering products for clients around the world, I wanted to build something for home. Afus—“hand” in Tamazight—brings discovery, storytelling and practical seller tools together in a marketplace shaped around Moroccan craft.</p></div>
          <div className="space-y-5 text-xs"><div><p className="mb-2 text-[#99919f]">Industry</p><span className="inline-block rounded-full bg-[#f2eff5] px-3 py-2">Marketplace</span></div><div><p className="mb-2 text-[#99919f]">Services</p><div className="flex flex-wrap gap-2">{['Strategy', 'Branding', 'UX / UI', 'Growth'].map(x => <span key={x} className="rounded-full bg-[#f2eff5] px-3 py-2">{x}</span>)}</div></div></div>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3 md:mt-20 md:grid-cols-4 md:gap-5">
          {[['٨٠٪', 'of visitors used mobile'], ['+٦٠٪', 'registrations after introducing an educational modal'], ['١ month', 'of discovery before the first product direction'], ['Founder', 'Product design, brand & growth']].map(([value, label]) => <div key={value} className="flex min-h-[175px] flex-col justify-between bg-[#f4f2f6] p-5 md:min-h-[210px] md:p-6"><span className="font-serif text-3xl italic tracking-tight md:text-4xl">{value}</span><span className="max-w-[160px] text-xs leading-relaxed text-[#746b7c]">{label}</span></div>)}
        </div>

        <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-[.8fr_1.8fr] md:gap-6"><Picture src="/projects/afus/2.webp" alt="Afus campaign artwork" className="aspect-square" /><Picture src="/projects/afus/3.webp" alt="Afus marketplace experience" className="aspect-[1.45]" /></div>

        <div className="mt-20 md:mt-28"><Row title="Challenge"><p>Moroccan makers were selling across social feeds, classifieds, messages and personal recommendations. Each artisan had to build visibility alone, while buyers had few consistent ways to discover the people and stories behind handmade work.</p><p className="mt-5">The challenge was to build trust on both sides of a new marketplace: give artisans a compelling reason to join and make their work easy for customers to find and understand.</p></Row></div>
        <Picture src="/projects/afus/challange.png" alt="Afus challenge" className="mt-12 aspect-[1.65] md:mt-16" />

        <div className="mt-20 md:mt-28"><Row title="My process"><p>I approached Afus as a complete product journey, from early research and positioning to the marketplace, seller experience, launch and continuous improvement. Each decision balanced cultural character with the clarity and trust a new digital service needs.</p></Row></div>

        <div className="mt-16 md:mt-24"><Row title="Branding" italic><p>Afus needed to feel contemporary and distinctive while remaining connected to the materials, people and traditions behind the work.</p><div className="mt-8"><ProcessItem number="01" title="Research and positioning" tags={['Market research', 'Seller conversations', 'Positioning']} image="/projects/afus/2.webp" alt="Afus campaign and brand direction">I studied existing marketplace habits and spoke with prospective sellers. Avito, Facebook Marketplace and Instagram offered familiar ways to reach buyers, but left artisans to manage presentation, trust and growth on their own.</ProcessItem><ProcessItem number="02" title="Visual identity" tags={['Colour & typography', 'Brand system']} image="/projects/conquests/afus-xerox.webp" alt="Afus visual identity">Purple gives the brand its creative energy and distinction. Rounded forms and details inspired by Moroccan visual culture bring warmth to a clear, modern product identity.</ProcessItem></div></Row></div>

        <div className="mt-20 grid gap-4 md:grid-cols-2 md:gap-6"><div className="flex min-h-[300px] flex-col justify-between bg-[#704292] p-8 text-white md:min-h-[390px]"><span className="text-sm font-semibold">AFUS / IDENTITY</span><p className="max-w-sm text-4xl font-semibold leading-tight tracking-tight md:text-5xl">Made for the hands that make.</p><span className="text-sm text-white/70">Moroccan craft, brought closer.</span></div><Picture src="/projects/afus/2.webp" alt="Afus campaign artwork" className="min-h-[300px]" /></div>

        <div className="mt-20 md:mt-28"><Row title="Marketplace design" italic><p>The marketplace puts the work first, combining rich photography and maker stories with familiar commerce patterns, clear prices and practical trust cues.</p><div className="mt-8"><ProcessItem number="01" title="Discovery and research" tags={['Competitive audit', 'Product strategy']}>I mapped how people discover handmade products and where existing experiences create uncertainty. The first landing page tested the proposition and gathered interest before the product took shape.</ProcessItem><ProcessItem number="02" title="Marketplace experience" tags={['Discovery', 'Product pages', 'Mobile UX']} image="/projects/afus/3.webp" alt="Afus marketplace design">Categories, craft techniques and maker identity work together to help customers discover products. Early usage also revealed a bias toward knitting, so the content system grew to represent more forms of Moroccan craft.</ProcessItem><ProcessItem number="03" title="Seller onboarding" tags={['Seller journey', 'Dashboard', 'Product creation']} image="/projects/afus/4.webp" alt="Afus seller experience">With most visitors on mobile, I shortened the path to participation. Sellers start by uploading an image of their work, then add product details before creating an account and completing their shop.</ProcessItem></div></Row></div>

        <Picture src="/projects/afus/3.webp" alt="Afus marketplace interface" className="mt-16 aspect-[1.65] md:mt-24" />

        <div className="mt-20 md:mt-28"><Row title="Launch & growth" italic><p>A marketplace needs belief on both sides. I combined product delivery with education, community conversations and campaigns to help artisans understand the opportunity and build momentum.</p><div className="mt-8"><ProcessItem number="01" title="Campaign and community" tags={['Social content', 'Campaigns', 'Artisan outreach']} image="/projects/afus/2.webp" alt="Afus launch campaign">Posts, videos and direct conversations introduced the platform, answered questions and helped recruit makers. The feedback became a direct input into the product.</ProcessItem><ProcessItem number="02" title="Learning from real use" tags={['Analytics', 'User feedback', 'Iteration']}>Heatmaps, analytics, bug reports and messages revealed a recurring question: “How does this work?” I introduced an immersive educational modal that explained the purpose and steps in context.</ProcessItem></div></Row></div>

        <div className="mt-16 overflow-hidden bg-[#170d26] p-6 md:mt-24 md:p-14"><video src="/afusvideo.mp4" autoPlay muted loop playsInline preload="metadata" aria-label="Afus product reel" className="mx-auto block w-full max-w-4xl" /></div>

        <div className="mt-20 md:mt-28"><Row title="Results"><ul className="space-y-4">{['A marketplace and identity built around Moroccan makers and their work.', 'A mobile-first seller journey that starts with the product and builds momentum toward opening a shop.', 'A contextual introduction that increased registrations by ٦٠٪ in its first hours.', 'A growing artisan community and a continuous loop of feedback, learning and improvement.'].map(item => <li key={item} className="flex gap-3"><span className="mt-1 text-[#7948aa]">●</span><span>{item}</span></li>)}</ul></Row></div>
        <div className="mt-20 md:mt-28"><Row title="My approach"><p>Afus expanded my understanding of product ownership. I worked across research, design, frontend optimisation, campaign planning, support and customer feedback—taking responsibility for the journey from the first hypothesis to adoption.</p><div className="mt-10">
          <details className="group border-b border-[#241b2c]/10 py-4"><summary className="-mx-4 flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-semibold transition-colors duration-300 marker:hidden hover:bg-[#f4f1f6]"><span>My role</span><span className="group-open:hidden">+</span><span className="hidden group-open:block">−</span></summary><div className="flex flex-wrap gap-3 pt-8">{['Founder', 'Product design', 'Research', 'Brand & growth'].map(role => <span key={role} className="rounded-full bg-[#f2eff5] px-5 py-3 text-base font-medium">{role}</span>)}</div></details>
          <details className="group border-b border-[#241b2c]/10 py-4"><summary className="-mx-4 flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-semibold transition-colors duration-300 marker:hidden hover:bg-[#f4f1f6]"><span>Technologies</span><span className="group-open:hidden">+</span><span className="hidden group-open:block">−</span></summary><div className="flex flex-wrap gap-3 pt-8">{['Tailwind CSS', 'Next.js', 'Figma', 'Supabase'].map(technology => <span key={technology} className="inline-flex items-center gap-3 rounded-full bg-[#f2eff5] px-5 py-3 text-base font-medium"><TechnologyLogo name={technology} />{technology}</span>)}</div></details>
        </div></Row></div>
      </div>

      <section className="bg-[#170d26] px-6 py-24 text-center text-white md:py-32"><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#c39bdf]">Afus · Moroccan craft</p><h2 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-tight tracking-[-.04em] md:text-6xl">Every craft deserves a stage.</h2><p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-white/60">A digital home for the people, stories and skills behind handmade work.</p><a href="https://afus.ma" target="_blank" rel="noreferrer" className="mt-8 inline-flex bg-[#b782dc] px-7 py-3 text-sm font-semibold text-[#170d26] transition hover:bg-white">Visit afus.ma ↗</a></section>
      <style>{`
        .afus-case p, .afus-case li { font-size: clamp(1.05rem, 1.5vw, 1.5rem); line-height: 1.5; }
        .afus-case summary { font-size: clamp(1.05rem, 1.5vw, 1.5rem); }
        .afus-case h2 { font-size: clamp(1.4rem, 2.1vw, 1.875rem); }
        .afus-case h1 { font-size: clamp(2.7rem, 5.4vw, 5.5rem); }
        .afus-case span.text-xs, .afus-case div.text-xs, .afus-case a { font-size: clamp(.875rem, 1.05vw, 1.125rem); }
        .afus-case .max-w-\\[220px\\], .afus-case .max-w-\\[160px\\] { max-width: none; }
        .afus-case details { overflow-wrap: anywhere; }
      `}</style>
    </div>
  );
}
