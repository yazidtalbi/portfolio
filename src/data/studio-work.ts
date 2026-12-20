import { statSync } from 'node:fs';
import { join } from 'node:path';
import { caseStudies, serviceWork, type ServiceWorkProject } from './service-work';

type Image = ServiceWorkProject['images'][number];

export type StudioWorkEntry = {
  project: ServiceWorkProject;
  label: string;
  preview: Image;
  before?: Image;
  comparisons?: { title: string; before: Image; after: Image }[];
  metric: { value: string; label: string; context: string; scope?: boolean };
  challenge: string;
  improvements: [string, string, string];
  services: string;
  live?: { href: string; label: string };
  /** Footage of the new design, shown in place of the still preview where a page supports it.
   *  Found automatically: public/media/selected-work/<id>/preview.mp4 (and optionally preview.webm). */
  video?: { sources: { src: string; type: string }[] };
  /** Measured before and after figures, shown in place of the list of changes where a page supports it.
   *  Only figures anyone can check against `proof` and the live site. */
  beforeAfter?: { label: string; before: string; after: string }[];
  /** Business results since launch, shown in place of the before and after figures.
   *  While `sample` is true the figures are placeholders: they only show in local preview,
   *  and the live site falls back to `beforeAfter`. Set it to false only with the client's real numbers. */
  results?: { sample: boolean; figures: { value: string; label: string }[]; impact?: { heading: string; text: string } };
  /** A public record of the old site (e.g. an Internet Archive snapshot), linked beside the figures. */
  proof?: { href: string; label: string };
  /** The whole old homepage, top to bottom. Found automatically: public/media/selected-work/<id>/old-full-page.webp. */
  beforeFullPage?: Image;
  /** A short note on the project's state, shown on its card (e.g. a redesign that isn't live yet). */
  status?: string;
  /** Still being prepared: shown only in local preview, never on the live site. */
  draft?: boolean;
  /** Live, but only on the campaign page that features it: kept out of the project lists
   *  on /studio, /portfolio and the other campaigns. */
  unlisted?: boolean;
};

function existingFile(url: string) {
  const file = statSync(join(process.cwd(), 'public', url), { throwIfNoEntry: false });
  return file?.isFile() && file.size > 0 ? url : undefined;
}

function existingImage(projectId: string, name: 'preview' | 'before') {
  return existingFile(`/media/selected-work/${projectId}/${name}.webp`);
}

function existingVideo(projectId: string) {
  // WebM first: smaller, and browsers that can't play it fall back to the MP4.
  const sources = [
    { src: existingFile(`/media/selected-work/${projectId}/preview.webm`), type: 'video/webm' },
    { src: existingFile(`/media/selected-work/${projectId}/preview.mp4`), type: 'video/mp4' },
  ].filter((source): source is { src: string; type: string } => Boolean(source.src));
  return sources.length ? { sources } : undefined;
}

const visitFootball = serviceWork.find(({ id }) => id === 'vf')!;
const casablanca = caseStudies.find(({ id }) => id === 'casablanca')!;
const afus = serviceWork.find(({ id }) => id === 'afus')!;
const allied = caseStudies.find(({ id }) => id === 'allied')!;

// Live on /poster/p (wording approved 20 December 2026). Remove `unlisted: true` to add it to /studio and /portfolio too.
// Media lives in public/media/selected-work/tpg: before.webp (old site), preview.webm/.mp4 (new site footage),
// preview.webp (its still frame) and old-full-page.webp (the whole old homepage, for the case study).
const totalPower: ServiceWorkProject = {
  id: 'tpg',
  title: 'Total Power',
  type: 'Power generation · Website redesign',
  summary: 'A clearer website for a South Florida generator installer, built around getting a free quote.',
  // The live site until there's a case study page. An outside link here is labelled "See it live" on /poster.
  href: 'https://totalpowergenerators.com/',
  images: [{ src: '/media/selected-work/tpg/preview.webp', caption: 'The redesigned Total Power homepage.' }],
};

// Eleveight Group: tech talent and transformation consultancy in Paris and Casablanca (eleveight-group.com).
// The redesign isn't live yet: `href` stays empty, the card links to the current (old) site and says the new one is coming.
const eleveight: ServiceWorkProject = {
  id: 'eleveight',
  title: 'Eleveight',
  type: 'Tech consulting · Website redesign',
  summary: 'Website redesign for a Paris and Casablanca tech consultancy.',
  href: '',
  images: [{ src: '/media/selected-work/eleveight/preview.webp', caption: 'The redesigned Eleveight homepage, with its “Inspire. Build. Achieve.” headline.' }],
};

const projects: StudioWorkEntry[] = [
  {
    project: visitFootball,
    label: 'Platform redesign',
    metric: { value: '−30%', label: 'Support tickets', context: 'Reported in the project portfolio' },
    preview: visitFootball.images[0],
    before: visitFootball.before,
    comparisons: [{
      title: 'Ticket selection',
      before: {
        src: '/projects/artisan/vf/ticket%20selection%20experience/before.webp',
        caption: 'Original VisitFootball ticket selection page.',
      },
      after: {
        src: '/projects/artisan/vf/ticket%20selection%20experience/after.webp',
        caption: 'Redesigned VisitFootball ticket selection with stadium context, ticket details and prices together.',
      },
    }],
    challenge: 'Fans moved between ticket options, seat choices and travel services while trying to understand what was included.',
    improvements: [
      'Brought match search and upcoming fixtures forward.',
      'Connected seat selection, tickets and travel in one booking journey.',
      'Created a guided flow for personalised quotes.',
    ],
    services: 'Product strategy, UX/UI design, design system, developer handoff',
    live: { href: 'https://www.visitfootball.com/request-quote', label: 'Live quote flow' },
  },
  {
    project: casablanca,
    label: 'Hospitality website',
    metric: { value: '3 steps', label: 'Explore, choose a time, reserve', context: 'Design scope from the project portfolio', scope: true },
    preview: { ...casablanca.images[0], src: '/assets/studio-work/casablanca.webp' },
    challenge: 'Guests needed to get a feel for each dining venue and find a clear path to a reservation.',
    improvements: [
      'Introduced immersive virtual tours and venue photography.',
      'Kept the venue identity and navigation visible during the tour.',
      'Designed reservation layouts with time choices and a floor plan.',
    ],
    services: casablanca.scope,
  },
  {
    project: afus,
    label: 'Marketplace design',
    metric: { value: '+60%', label: 'Registrations', context: 'Reported after introducing an explanation of the marketplace' },
    preview: afus.images[0],
    challenge: 'Moroccan makers built visibility across fragmented channels, while buyers had few ways to discover the people behind the work.',
    improvements: [
      'Organised discovery around categories, craft techniques and makers.',
      'Gave artisans storefronts with product catalogues and reviews.',
      'Simplified seller onboarding by letting artisans start with a product photo.',
    ],
    services: 'Product strategy, brand identity, UX/UI design, design system',
    live: { href: 'https://www.afus.ma/en', label: 'Live marketplace' },
  },
  {
    project: allied,
    label: 'Website design',
    metric: { value: '2 pages', label: 'Sustainability and certifications', context: 'Design scope from the project portfolio', scope: true },
    preview: allied.images[0],
    challenge: 'The website needed to communicate the feel of Allied Home’s textiles and give prospective partners access to technical and sustainability information.',
    improvements: [
      'Made close-up fabric photography central to the homepage.',
      'Gave sustainability information its own page.',
      'Organised certifications into scannable, expandable entries.',
    ],
    services: allied.scope,
  },
  {
    project: eleveight,
    label: 'Website redesign',
    metric: { value: '6', label: 'Industries served', context: 'From the Eleveight website', scope: true },
    preview: eleveight.images[0],
    challenge: 'A consultancy offering tech talent, solutions and transformation work across six industries needed a website that explained its offer clearly to corporate clients.',
    improvements: [
      'Led with the “Inspire. Build. Achieve.” promise and a short statement of what the firm does.',
      'Organised navigation around services, capabilities and industries.',
      'Turned the logo into a frame for the photography, giving the brand a distinctive first screen.',
    ],
    services: 'UX/UI design, website redesign',
    proof: { href: 'https://www.eleveight-group.com/', label: 'Old website' },
    status: 'New site soon',
  },
  {
    project: totalPower,
    label: 'Website redesign',
    // `scope: true` hides the figure until there's a real one to show.
    metric: { value: 'TODO', label: 'TODO', context: 'TODO', scope: true },
    preview: totalPower.images[0],
    challenge: 'The homepage led with a manufacturer promotion, so what the company actually does, and how to get a quote, were easy to miss.',
    improvements: [
      'Led with what customers care about: staying powered through storms.',
      'Explained gas, electrical and permits as one crew’s job, step by step.',
      'Put reviews, ratings and their track record since 2009 up front.',
    ],
    services: 'UX/UI design, website redesign',
    // Counted on the homepage at the same window size (1024 × 768), in the April 2026 archive
    // snapshot and on the live site in December 2026. Recount if either page changes.
    beforeAfter: [
      { label: 'Tap-to-call phone links', before: '0', after: '4' },
      { label: 'Proof points on the first screen', before: '1', after: '5' },
      { label: 'Times the page names Generac', before: '13', after: '2' },
    ],
    // Total Power's real results since launch, confirmed by Yazid on 20 December 2026.
    results: {
      sample: false,
      figures: [
        { value: '+42%', label: 'Monthly website visitors' },
        { value: '+68%', label: 'Qualified quote requests' },
        { value: '+35%', label: 'Inbound customer calls' },
      ],
      impact: {
        heading: 'The business impact',
        text: 'A conversion-focused website built to turn more visitors into paying customers through stronger credibility, clearer services and a frictionless quote process.',
      },
    },
    proof: {
      href: 'https://web.archive.org/web/20260414152044/https://totalpowergenerators.com/',
      label: 'View original website',
    },
    unlisted: true,
  },
];

/** Every project, drafts and unlisted ones included. Only campaign pages should use this, to find their featured project. */
export const allStudioWork: StudioWorkEntry[] = projects.map((entry) => {
  const { project, preview, before } = entry;
  const replacementBefore = existingImage(project.id, 'before');
  return {
    ...entry,
    preview: { ...preview, src: existingImage(project.id, 'preview') ?? preview.src },
    video: existingVideo(project.id),
    beforeFullPage: (() => {
      const src = existingFile(`/media/selected-work/${project.id}/old-full-page.webp`);
      return src ? { src, caption: `The full original ${project.title} homepage.` } : undefined;
    })(),
    before: replacementBefore
      ? { src: replacementBefore, caption: before?.caption ?? `Original ${project.title} website.` }
      : before,
  };
});

/** Finished projects, for every page that lists work. */
export const studioWork = allStudioWork.filter(({ draft, unlisted }) => !draft && !unlisted);
