import projects from './projects.json';

type ProjectImage = { src: string; caption: string };

export type ServiceWorkProject = {
  id: string;
  title: string;
  type: string;
  summary: string;
  href: string;
  images: ProjectImage[];
  before?: ProjectImage;
};

const archiveStudies = [
  {
    id: 'allied',
    title: 'Allied Home',
    slug: 'allied-home',
    type: 'Home textiles · Web design',
    summary: 'A digital identity that brings the feel of the fabrics into the website and gives sustainability and certifications a place of their own.',
    context: 'Allied Home develops fabrics and fills for the home textiles industry. The website needed to convey how the materials feel while giving readers access to technical and sustainability information.',
    decisions: [
      ['Lead with the material', 'The homepage design opens with close-up photography and an editorial headline. That puts the texture of the product first and gives the brand a warmer introduction.'],
      ['Make specific claims easy to inspect', 'Dedicated layouts for sustainability and certifications give readers somewhere to go when they want supporting detail. The certification design uses distinct entries so readers can scan the categories before opening more information.'],
    ],
    outcome: 'The design pairs an image-led brand introduction with structured pages for sustainability and credentials. Those pages give prospective partners both a sense of the brand and a way to explore its materials and standards.',
    captions: [
      'Homepage concept featuring material photography and editorial typography.',
      'Certifications layout with industry recognition and expandable entries.',
      'Sustainability page with a dedicated introduction and supporting content.',
    ],
    dimensions: [[2571, 1600], [2571, 1600], [2550, 1682]],
    service: 'website-redesign',
  },
  {
    id: 'casablanca',
    title: 'Le Casablanca Hotel',
    slug: 'le-casablanca-hotel',
    type: 'Hospitality · Web and booking UX',
    summary: 'An immersive dining experience that takes guests from exploring venues to requesting a reservation.',
    context: 'The hotel’s dining venues each have their own atmosphere. The design needed to help guests get a feel for the space and make it easy to continue toward a reservation.',
    decisions: [
      ['Let guests explore the venue', 'Large-scale venue photography and an immersive virtual tour establish a sense of place. The venue page keeps the restaurant identity and navigation visible over the imagery.'],
      ['Walk guests through the reservation', 'The reservation designs give date and time choices a dedicated interface. An illustrated table layout shows the relationship between the seating options.'],
    ],
    outcome: 'The project connects venue discovery, virtual exploration and dining reservations in one experience. The interface gives each task its own space and carries the same visual identity through to booking.',
    captions: [
      'An immersive view of a dining venue with restaurant navigation overlaid.',
      'Reservation interface with time choices and an illustrated floor plan.',
      'Interface explorations for the dining and reservation experience.',
    ],
    dimensions: [[2375, 1486], [2388, 1486], [2400, 1600]],
    service: 'website-redesign',
  },
];

export const caseStudies = archiveStudies.map((study) => {
  const project = projects.find(({ id }) => id === study.id)!;
  return {
    ...study,
    href: `/case-studies/${study.slug}/`,
    date: project.date,
    scope: project.services,
    images: project.images.slice(0, study.captions.length).map((src, index) => ({
      src,
      caption: study.captions[index],
      width: study.dimensions[index][0],
      height: study.dimensions[index][1],
    })),
  };
});

export const serviceWork: ServiceWorkProject[] = [
  {
    id: 'vf',
    title: 'VisitFootball',
    type: 'Sports travel · Platform redesign',
    summary: 'A clearer path from finding a match to choosing seats, booking travel or requesting a personalised quote.',
    href: '/vf',
    images: [{ src: '/projects/vf/1.webp', caption: 'VisitFootball homepage with match search and upcoming fixtures.' }],
    before: {
      src: '/projects/artisan/vf/Image%20placeholder%20Original%20website.webp',
      caption: 'Original VisitFootball homepage with a stadium search banner and popular matches.',
    },
  },
  {
    id: 'afus',
    title: 'Afus',
    type: 'Marketplace · Founder-led product',
    summary: 'A marketplace designed to help Moroccan artisans get discovered and give buyers a way to find their work.',
    href: '/afus',
    images: [{ src: '/projects/afus/2.webp', caption: 'Afus marketplace homepage featuring Moroccan handmade goods.' }],
  },
  ...caseStudies,
];

type Testimonial = {
  quote: string;
  name: string;
  /** Role, company and country, e.g. "Founder, Company name, Netherlands". */
  attribution: string;
};

export const approvedTestimonials: Testimonial[] = [];

// Client testimonials for the /poster outreach page, each approved by the client (confirmed 20 December 2026).
// Only add a quote here once the client has approved its exact wording.
export const posterTestimonials: Testimonial[] = [
  {
    quote: 'What sets Yazid apart is his ability to understand a business beyond its initial brief. He asks the right questions, identifies problems we hadn’t considered, and translates complex ideas into a clear, compelling digital experience. His strategic thinking was just as valuable as his design skills.',
    name: 'Zine M.',
    attribution: 'Eleveight',
  },
  {
    quote: 'We came in with a rough idea, and Yazid turned it into something that exceeded our expectations. His creativity, attention to detail, and clear communication made the entire process effortless.',
    name: 'Charles A.',
    attribution: 'Total Power',
  },
  {
    quote: 'Yazid has a remarkable ability to make complex experiences feel simple and intuitive. He doesn’t settle for obvious solutions and consistently brings fresh ideas to the table. What I particularly appreciated was his ability to explain the reasoning behind his decisions and remain receptive to feedback without losing sight of the bigger picture.',
    name: 'Paul E.',
    attribution: 'VisitFootball',
  },
  {
    quote: 'Working with Yazid felt like having a genuine product partner rather than an external designer. He’s proactive, communicates exceptionally well, and often anticipates problems before they arise. His ability to combine original thinking with practical solutions made him an invaluable part of our product development.',
    name: 'Mohammed E.',
    attribution: 'Respar.link',
  },
];

// Local preview copy for /services until it has approved testimonials of its own.
export const draftTestimonials: Testimonial[] = posterTestimonials;
