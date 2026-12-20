/**
 * Records how people use /poster in Vercel Web Analytics, per version of the page.
 * Nothing here changes what the page shows.
 *
 * Every event carries two values (the most Vercel accepts on the Pro plan):
 *   variant  the link code (t, h, m, f, or "default"), plus "+loom" for ?ref=loom links
 *   target   what was clicked or reached
 *
 * Events:
 *   Booking button   a button or link that leads to the booking section
 *   Link             any other link (case study, live site, email, main portfolio…)
 *   Scroll depth     25, 50, 75 and 100 (% of the page), each once per visit
 *   Call booked      Calendly confirms a booking made in the embedded calendar
 *   Video opened     the intro video
 *   Video review requested  the "get it by video" form was sent
 *
 * Custom events need a Vercel Pro or Enterprise plan. On other plans the calls are ignored.
 */

type EventData = { variant: string; target: string };

const variant = document.body.dataset.variant ?? 'default';
const ref = new URLSearchParams(location.search).get('ref');
const label = ref === 'loom' ? `${variant}+loom` : variant;

function track(name: string, target: string) {
  const data: EventData = { variant: label, target: target.slice(0, 80) };
  window.va?.('event', { name, data });
}

function describe(link: HTMLAnchorElement) {
  const text = (link.getAttribute('aria-label') || link.textContent || '').replace(/\s+/g, ' ').trim();
  const where = link.closest<HTMLElement>('[data-track-area]')?.dataset.trackArea;
  return where ? `${where}: ${text}` : text;
}

document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest?.('a');
  if (!(link instanceof HTMLAnchorElement)) return;
  const href = link.getAttribute('href') ?? '';
  if (href === '#book') track('Booking button', describe(link));
  else track('Link', href.startsWith('#') ? describe(link) : `${describe(link)} (${href})`);
});

// Scroll depth: each mark is recorded the first time it is reached.
const marks = [25, 50, 75, 100];
const reached = new Set<number>();
const checkDepth = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable <= 0 ? 100 : (window.scrollY / scrollable) * 100;
  for (const mark of marks) {
    if (percent >= mark - 1 && !reached.has(mark)) {
      reached.add(mark);
      track('Scroll depth', String(mark));
    }
  }
  if (reached.size === marks.length) window.removeEventListener('scroll', onScroll);
};
let queued = false;
const onScroll = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    checkDepth();
  });
};
window.addEventListener('scroll', onScroll, { passive: true });

// Calendly tells the page when someone finishes booking in the embedded calendar.
window.addEventListener('message', (event) => {
  if (event.origin !== 'https://calendly.com') return;
  if (event.data?.event === 'calendly.event_scheduled') track('Call booked', 'Calendly');
});

document.querySelector('.video-preview')?.addEventListener('click', () => track('Video opened', 'Intro video'));
// Recorded when the form is sent; inquiry-form.ts shows whether it went through.
document.querySelector('#video-review form, form#video-review')?.addEventListener('submit', () => track('Video review requested', 'Form'));

declare global {
  interface Window {
    va?: (event: 'event', properties: { name: string; data: EventData }) => void;
  }
}

export {};
