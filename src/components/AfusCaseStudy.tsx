import { useEffect, useState } from 'react';

const easternDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

function ChapterLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-3 text-sm font-semibold uppercase text-[#251c20]">
      <span className="h-2.5 w-2.5 rotate-45 bg-[#6f3f8f]" aria-hidden="true" />
      <span className="border-b-2 border-[#251c20] pb-1">{children}</span>
    </p>
  );
}

function SectionIntro({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-4xl">
      <ChapterLabel>{eyebrow}</ChapterLabel>
      <h2 className="mt-5 font-serif text-4xl font-semibold leading-[1.02] tracking-tight md:text-6xl">{title}</h2>
      {text && <p className="mt-7 max-w-3xl text-lg leading-relaxed md:text-xl">{text}</p>}
    </div>
  );
}

function MediaSlot({ number, title, note, image, tall = false }: { number: number; title: string; note?: string; image?: string; tall?: boolean }) {
  return (
    <figure>
      <div className={`relative grid overflow-hidden border border-[#251c20]/10 bg-[#eadfd8] ${tall ? 'min-h-[600px]' : 'min-h-[360px]'}`}>
        {image ? (
          <img src={image} alt={title} className="h-full w-full object-cover" />
        ) : (
          <>
            <div className="absolute inset-0 opacity-[.08]" style={{ backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px),linear-gradient(90deg,currentColor 1px,transparent 1px)', backgroundSize: '44px 44px' }} />
            <div className="relative m-auto max-w-md px-8 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-current/25 text-sm">{easternDigits(number)}</span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[.22em] opacity-50">Media prepared for later</p>
              <p className="mt-3 font-serif text-2xl font-semibold">{title}</p>
            </div>
          </>
        )}
      </div>
      {note && <figcaption className="mt-3 text-sm leading-relaxed opacity-60">{note}</figcaption>}
    </figure>
  );
}

function QuoteBanner({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-12 flex w-full items-start gap-5 border border-[#d7c9d9] bg-[#eee5f0] p-5 shadow-sm md:mt-16 md:gap-8 md:p-8">
      <div className="relative shrink-0">
        <div className="h-16 w-16 overflow-hidden bg-[#6f3f8f] md:h-20 md:w-20">
          <img src="/assets/read.png" alt="Yazid Talbi" className="h-full w-full object-cover object-top" />
        </div>
        <span className="absolute left-full top-1/2 h-0 w-0 -translate-y-1/2 border-y-[7px] border-l-[10px] border-y-transparent border-l-[#6f3f8f]" />
      </div>
      <blockquote className="border-0 p-0 font-serif text-[24px] font-semibold italic leading-8 tracking-tight text-[#251c20]">
        « {children} »
      </blockquote>
    </div>
  );
}

const chapters = [
  ['٢', 'The Context', 'afus-context'],
  ['٣', 'The Market', 'afus-market'],
  ['٤', 'The Foundation', 'afus-foundation'],
  ['٥', 'The Marketplace', 'afus-marketplace'],
  ['٦', 'The Seller System', 'afus-dashboard'],
  ['٧', 'The Identity', 'afus-identity'],
  ['٨', 'The Launch', 'afus-launch'],
  ['٩', 'The Learning Loop', 'afus-learning'],
  ['١٠', 'The Epilogue', 'afus-impact'],
];

export default function AfusCaseStudy() {
  const [activeSection, setActiveSection] = useState('afus-context');

  useEffect(() => {
    const sections = chapters.map((chapter) => document.getElementById(chapter[2])).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && setActiveSection(entry.target.id));
    }, { rootMargin: '-15% 0px -70% 0px' });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="afus-case w-full bg-[#f7f0e9] text-[#251c20]">
      <section className="afus-opening px-6 pb-20 pt-28 md:px-12 md:pb-24 md:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_.92fr]">
          <div className="max-w-4xl">
            <ChapterLabel>١ / Opening · Afus · ٢٠٢٦</ChapterLabel>
            <h1 className="mt-7 font-serif text-[clamp(4rem,9vw,8.5rem)] font-medium leading-[.8] tracking-[-.055em]">Moroccan marketplace<br />for makers.</h1>
            <p className="mt-10 max-w-2xl text-xl font-medium leading-snug md:text-3xl">A marketplace, brand and growth engine that gives Morocco’s independent artisans one place to be discovered.</p>
          </div>
          <video src="/afusvideo.mp4" autoPlay muted loop playsInline preload="metadata" aria-label="Afus product and campaign reel" className="block h-auto w-full bg-[#eadfd8]" />
        </div>
        <div className="-mx-6 mt-14 grid gap-px border-y border-black/10 bg-black/10 md:-mx-12 md:grid-cols-4">
          {[
            ['Role', 'Founder & Product Designer'],
            ['Scope', 'Research, UX/UI, brand & growth'],
            ['Platforms', 'Responsive marketplace & dashboard'],
            ['Ownership', 'From idea to adoption'],
          ].map(([label, value]) => (
            <div key={label} className="bg-[#f7f0e9] p-6 md:p-8">
              <b className="mb-3 block font-serif text-2xl">{label}</b>
              <span className="text-base leading-relaxed">{value}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="afus-context" className="scroll-mt-24 px-6 pb-28 md:px-12 md:pb-36">
        <div className="max-w-5xl">
          <ChapterLabel>٢ / The Context</ChapterLabel>
          <h2 className="mt-5 font-serif text-5xl font-semibold leading-[.98] tracking-tight md:text-7xl">For the first time, I designed for home.</h2>
          <p className="mt-8 max-w-3xl text-xl font-semibold leading-relaxed md:text-2xl">After I delivered products for clients across Europe, the United States, the Gulf and India, Afus raised a different question: what would create a digital home for Moroccan craft?</p>
          <div className="mt-8 grid max-w-5xl gap-8 text-lg leading-relaxed md:grid-cols-2 md:gap-14">
            <p>Morocco has extraordinary makers across knitting, pottery, wood, leather, jewellery, weaving and more. Their work is abundant. Discovery remains fragmented across social feeds, classifieds, messages and personal recommendations. Each artisan has to build visibility alone.</p>
            <p>Afus, “hand” in Tamazight, provides shared infrastructure: a place where makers can open a shop, present their work professionally, manage orders and grow without the prerequisite of an established social audience.</p>
          </div>
          <div className="mt-14 w-full"><MediaSlot number={1} title="Moroccan craft and artisan landscape" note="Add a full-width image or video that introduces the makers, materials and cultural context behind Afus." /></div>
        </div>
      </section>

      <div className="relative border-t border-black/10 xl:pr-80">
        <aside className="absolute inset-y-0 right-0 hidden w-80 border-l border-black/10 bg-[#f7f0e9] xl:block">
          <nav className="sticky top-28 px-9 py-10" aria-label="Afus case study chapters">
            <p className="font-serif text-3xl font-semibold">The Journey</p>
            <div className="mt-7 flex flex-col">
              {chapters.map(([number, label, id]) => (
                <a key={id} href={`#${id}`} className={`grid grid-cols-[2.5rem_1fr] gap-2 py-3 text-base transition-all hover:pl-1 ${activeSection === id ? 'font-medium opacity-100' : 'opacity-35'}`}>
                  <span>{number}.</span><span>{label}</span>
                </a>
              ))}
            </div>
          </nav>
        </aside>

        <section id="afus-market" className="scroll-mt-24 px-6 py-28 md:px-12 md:py-40">
          <div className="mx-auto max-w-6xl">
            <SectionIntro eyebrow="٣ / The Market" title="Existing habits defined the competitive landscape." text="Avito, Facebook Marketplace and Instagram shaped the audience’s expectations for product discovery, trust and direct seller contact." />
            <div className="mt-14 grid gap-px bg-black/10 md:grid-cols-3">
              {[
                ['Avito', '/logos/avito.svg', 'High traffic and strong familiarity support fast discovery. Its broad, transactional structure leaves little space for the story and value of handmade work.'],
                ['Facebook Marketplace', '/logos/facebook-marketplace.svg', 'Social familiarity makes the service accessible. Presentation, trust signals and seller tools vary widely between listings.'],
                ['Instagram', '/logos/instagram.svg', 'Established makers gain strong reach through visual content. New artisans face the added demands of audience development, frequent publishing and DM-based sales.'],
              ].map(([name, logo, text], index) => <article key={name} className="bg-[#eadfd8] p-8"><div className="flex h-14 items-center justify-between"><img src={logo} alt={`${name} logo`} className={`${name === 'Avito' ? 'h-11 w-auto' : 'h-14 w-14'}`} /><span className="text-sm opacity-45">{easternDigits(index + 1)}</span></div><h3 className="mt-8 font-serif text-3xl font-semibold">{name}</h3><p className="mt-4 text-base leading-relaxed">{text}</p></article>)}
            </div>
            <QuoteBanner>The opportunity centred on credible participation: clear value, accessible tools and a level of effort that respected the artisan’s time.</QuoteBanner>
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              <MediaSlot number={1} title="Competitive interface audit" note="Add annotated Avito, Marketplace and Instagram comparison." />
              <MediaSlot number={2} title="Trust and behaviour map" note="Add interview notes, assumptions and early user patterns." />
            </div>
          </div>
        </section>

        <section id="afus-foundation" className="scroll-mt-24 border-t border-black/10 px-6 py-28 md:px-12 md:py-36">
          <div className="mx-auto max-w-6xl">
            <SectionIntro eyebrow="٤ / The Foundation" title="Validate the reason before building the system." text="The first product was a focused landing page designed to explain the proposition, gather sign-ups and measure whether artisans and buyers wanted a dedicated platform." />
            <div className="mt-14 bg-[#eadfd8] px-7 py-10 md:px-10 md:py-12">
              <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[.16em] opacity-55">Discovery timeline</p>
                  <h3 className="mt-3 max-w-2xl font-serif text-4xl font-semibold leading-tight md:text-5xl">One month before the first product direction.</h3>
                </div>
                <p className="shrink-0 font-serif text-4xl font-semibold text-[#6f3f8f]">١ month</p>
              </div>
              <div className="mt-10 grid gap-3 md:grid-cols-3">
                {[
                  ['١', 'Moodboards & inspiration', 'I mapped visual references, craft culture and the balance between modernity and tradition.'],
                  ['٢', 'Data & market evidence', 'I analysed marketplace behaviour, audience habits and the gaps between discovery and purchase.'],
                  ['٣', 'Seller conversations', 'I spoke with active artisans and prospective sellers of handmade crafts.'],
                ].map(([number, title, text], index) => (
                  <article key={title} className="relative border border-black/10 bg-[#f7f0e9] p-6">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#251c20] text-sm text-white">{number}</span>
                    <h4 className="mt-7 font-serif text-2xl font-semibold">{title}</h4>
                    <p className="mt-3 leading-relaxed">{text}</p>
                    {index < 2 && <span className="absolute -right-5 top-1/2 z-10 hidden -translate-y-1/2 text-3xl text-[#6f3f8f] md:block" aria-hidden="true">→</span>}
                  </article>
                ))}
              </div>
            </div>
            <div className="mt-14 grid gap-8 md:grid-cols-[.8fr_1.2fr]">
              <div>
                <h3 className="font-serif text-3xl font-semibold">The earliest questions</h3>
                <ul className="mt-7 space-y-5 text-lg leading-relaxed">
                  {['Would artisans understand the value immediately?', 'Could the platform earn trust before it had inventory?', 'Which audience should be recruited first?', 'What message turns curiosity into registration?'].map((item) => <li key={item} className="flex gap-4 border-t border-black/15 pt-4"><span className="text-[#6f3f8f]">◆</span>{item}</li>)}
                </ul>
              </div>
              <MediaSlot number={3} title="Pre-launch landing page" image="/projects/afus/2.jpg" note="Existing Afus campaign artwork; replace with a full landing-page capture when ready." />
            </div>
            <p className="mt-10 max-w-3xl text-lg leading-relaxed">This phase established a durable product principle: explain the benefit before requesting effort. Registration served as one milestone toward a visible shop, a published first product and a credible path to buyers.</p>
            <QuoteBanner>Product ownership requires a clear reason to exist and a solution capable of delivering on that promise.</QuoteBanner>
          </div>
        </section>

        <section id="afus-marketplace" className="scroll-mt-24 border-t border-black/10 px-6 py-28 md:px-12 md:py-36">
          <div className="mx-auto max-w-6xl">
            <SectionIntro eyebrow="٥ / The Marketplace" title="A storefront broad enough for every craft." text="The marketplace uses an editorial presentation to elevate handmade objects and familiar commerce patterns to support an audience accustomed to Moroccan classifieds and social platforms." />
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              <MediaSlot number={4} title="Marketplace home and category discovery" image="/projects/afus/3.jpg" />
              <MediaSlot number={5} title="Product detail and maker story" image="/projects/afus/4.jpg" />
            </div>
            <div className="mt-12 grid gap-8 text-lg leading-relaxed md:grid-cols-2 md:gap-14">
              <p>Product discovery balanced categories, craft techniques and maker identity. Photography held the central role. Clear pricing, location and fulfilment information reduced the uncertainty common to purchases through DMs.</p>
              <p>The initial product expression gave knitting too much prominence. Post-launch usage exposed that bias. I expanded the content and category system to give pottery, woodwork and other forms of savoir-faire a stronger place in the first impression.</p>
            </div>
            <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {['Mobile-first discovery', 'Maker-led storytelling', 'Clear trust cues', 'Inclusive craft taxonomy'].map((item, index) => <div key={item} className="border border-black/15 p-6"><span className="text-sm opacity-40">{easternDigits(index + 1)}</span><p className="mt-7 font-semibold">{item}</p></div>)}
            </div>
          </div>
        </section>

        <section id="afus-dashboard" className="relative z-20 w-full scroll-mt-24 border-y border-black/10 bg-[#f7f0e9] px-6 py-28 md:px-12 md:py-36 xl:w-[calc(100%+20rem)]">
          <div className="mx-auto max-w-6xl">
            <SectionIntro eyebrow="٦ / The Seller System" title="Start with the object, then build the shop around it." text="Analytics showed that 80% of users navigated on mobile. Tests revealed that shop creation at the start demanded commitment before the flow established momentum." />
            <div className="mt-10 grid gap-8 text-lg leading-relaxed md:grid-cols-2 md:gap-14">
              <p>The stronger onboarding flow began with the handmade object. A product image created immediate progress and encouraged prospective sellers to complete the product details.</p>
              <p>I moved account and shop creation to the final steps, after the seller had invested in the product presentation. This sequence reduced the psychological weight of opening a shop and made it the natural completion of the flow.</p>
            </div>
            <div className="mt-14 grid gap-3 md:grid-cols-4">
              {[
                ['١', 'Upload an image', 'Begin with the work the artisan is proud to show.'],
                ['٢', 'Create the product', 'Add its story, price, inventory and variations.'],
                ['٣', 'Create an account', 'Save the progress with a short account step.'],
                ['٤', 'Open the shop', 'Complete identity, location and shop details last.'],
              ].map(([n, title, text], index) => <article key={title} className="relative bg-[#eadfd8] p-6"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#251c20] text-sm text-white">{n}</span><h3 className="mt-8 font-serif text-2xl font-semibold">{title}</h3><p className="mt-3 leading-relaxed">{text}</p>{index < 3 && <><span className="absolute -bottom-7 left-1/2 z-10 -translate-x-1/2 text-3xl font-medium text-[#6f3f8f] md:hidden" aria-hidden="true">↓</span><span className="absolute -right-5 top-1/2 z-10 hidden -translate-y-1/2 text-3xl font-medium text-[#6f3f8f] md:block" aria-hidden="true">→</span></>}</article>)}
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              <MediaSlot number={6} title="Seller dashboard overview" tall />
              <MediaSlot number={7} title="Product creation and variations" tall />
              <MediaSlot number={8} title="Order tracking and management" tall />
            </div>
            <QuoteBanner>Variations formed part of the core product logic. Every size, colour and finish received a clear combination of price, availability and inventory.</QuoteBanner>
          </div>
        </section>

        <section id="afus-identity" className="scroll-mt-24 border-t border-black/10 px-6 py-28 md:px-12 md:py-36">
          <div className="mx-auto max-w-6xl">
            <SectionIntro eyebrow="٧ / The Identity" title="Modern commerce, shaped by cultural memory." text="Purple and warm beige introduced creativity, distinction and contemporary energy. Rounded, Arabic-influenced borders added a subtle traditional rhythm while preserving a contemporary product identity." />
            <div className="mt-14 grid gap-6 md:grid-cols-[1.2fr_.8fr]">
              <MediaSlot number={9} title="Afus visual language" image="/projects/afus/2.jpg" />
              <div className="grid gap-6">
                <div className="grid min-h-44 place-items-end bg-[#6f3f8f] p-6 text-white"><span className="w-full text-sm">Afus Purple · Creativity & distinction</span></div>
                <div className="grid min-h-44 place-items-end rounded-[4rem_4rem_0_0] bg-[#eadfd8] p-6"><span className="w-full text-sm">Warm Beige · Material & tactility</span></div>
              </div>
            </div>
            <p className="mt-10 max-w-3xl text-lg leading-relaxed">The identity extended beyond the interface. I designed Afus’s Instagram posts, campaign assets and videos as one system for product education, artisan recruitment and social storytelling.</p>
          </div>
        </section>

        <section id="afus-launch" className="scroll-mt-24 border-t border-black/10 px-6 py-28 md:px-12 md:py-36">
          <div className="mx-auto max-w-6xl">
            <SectionIntro eyebrow="٨ / The Launch" title="A marketplace needs belief on both sides." text="The classic chicken-and-egg problem informed each product decision. Buyers need variety; artisans need evidence of buyer demand. The launch combined product delivery, education and consistent community development." />
            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {[
                ['Content', 'A week of posts prepared in advance to sustain a consistent rhythm.'],
                ['Campaigns', 'Videos and paid acquisition tested messages that could recruit new artisans.'],
                ['Community', 'Instagram conversations made questions, hesitation and excitement visible.'],
              ].map(([title, text], index) => <article key={title} className="border-t-4 border-[#6f3f8f] bg-[#eadfd8] p-8"><span className="text-sm opacity-45">{easternDigits(index + 1)}</span><h3 className="mt-8 font-serif text-3xl font-semibold">{title}</h3><p className="mt-4 leading-relaxed">{text}</p></article>)}
            </div>
            <div className="mt-14"><MediaSlot number={10} title="Launch campaign and Instagram system" note="Add carousel posts, campaign videos and acquisition creative here." /></div>
          </div>
        </section>

        <section id="afus-learning" className="scroll-mt-24 border-t border-black/10 px-6 py-28 md:px-12 md:py-36">
          <div className="mx-auto max-w-6xl">
            <SectionIntro eyebrow="٩ / The Learning Loop" title="Launch established the learning loop." text="Hotjar heatmaps, Vercel analytics, bug reports, direct messages and early-user conversations formed one continuous research system." />
            <div className="mt-14 grid gap-px bg-black/10 md:grid-cols-3">
              {[
                ['٨٠٪', 'of visitors used mobile. This evidence established the need for radically short seller onboarding.'],
                ['+٦٠٪', 'registrations in the first hours after a new educational modal was introduced.'],
                ['١ loop', 'observe behaviour, find the story behind the number, change the experience, measure again.'],
              ].map(([metric, text]) => <article key={metric} className="bg-[#eadfd8] p-8"><p className="font-serif text-5xl font-semibold text-[#6f3f8f]">{metric}</p><p className="mt-6 text-lg leading-relaxed">{text}</p></article>)}
            </div>
            <div className="mt-14 grid gap-8 md:grid-cols-2 md:gap-14">
              <div><h3 className="font-serif text-3xl font-semibold">The context gap</h3><p className="mt-5 text-lg leading-relaxed">The About page and active social presence still produced the same question in DMs: “How does this work?” Conventional marketplace architecture separated products from explanation, and users stayed within the product feed.</p></div>
              <div><h3 className="font-serif text-3xl font-semibold">The contextual answer</h3><p className="mt-5 text-lg leading-relaxed">I introduced a long, immersive modal on arrival. It combined social proof, purpose and guidance within the landing experience. This deliberate pattern addressed the platform’s specific education and liquidity challenge.</p></div>
            </div>
            <div className="mt-14"><MediaSlot number={11} title="Immersive education modal and analytics" note="Add modal screens, Hotjar heatmaps and the registration comparison." /></div>
            <QuoteBanner>Data supplies the evidence. Product judgement reveals the user story within it and turns that evidence into growth.</QuoteBanner>
          </div>
        </section>

        <section id="afus-impact" className="scroll-mt-24 border-t border-black/10 px-6 pb-0 pt-28 md:px-12 md:pt-36">
          <div className="mx-auto max-w-6xl">
            <ChapterLabel>١٠ / The Epilogue</ChapterLabel>
            <h2 className="mt-6 max-w-5xl font-serif text-5xl font-semibold leading-[.98] md:text-7xl">Whatever the product needs, until it succeeds.</h2>
            <div className="mt-12 grid gap-8 text-lg leading-relaxed md:grid-cols-2 md:gap-14">
              <p>Afus expanded my understanding of product development. I defined the proposition and delivered the solution through cold outreach, frontend optimisation, database migrations, campaign planning, support and customer feedback.</p>
              <p>The beta exceeded expectations and attracted a community of artisans, many of them women. Real usage validated the premise: Moroccan makers value shared infrastructure, and a disciplined learning loop can serve them with increasing precision.</p>
            </div>
            <QuoteBanner>I took responsibility for the entire journey, from the first product hypothesis to adoption, and applied every discipline the product required.</QuoteBanner>
          </div>
          <div className="-mx-6 mt-24 bg-[#6f3f8f] px-6 py-24 text-white md:-mx-12 md:px-12 md:py-32 xl:w-[calc(100%+26rem)]">
            <p className="max-w-5xl font-serif text-[clamp(3.5rem,8vw,8rem)] font-medium leading-[.84] tracking-[-.04em]">Every craft<br />deserves a stage.</p>
            <a href="https://afus.ma" target="_blank" rel="noreferrer" className="mt-12 inline-flex rounded-full bg-[#251c20] px-8 py-4 font-semibold text-white">Visit afus.ma ↗</a>
          </div>
          <a href="/#exhibition-section" className="-mx-6 flex items-center justify-between bg-[#251c20] px-6 py-6 text-white md:-mx-12 md:px-12 xl:w-[calc(100%+26rem)]"><span>Return to the Conquests</span><span>←</span></a>
        </section>
      </div>
    </div>
  );
}
