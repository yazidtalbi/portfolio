type TechnologyMark = {
  name: string;
  monochrome?: string;
  keepBrandColor?: boolean;
  confirmationPending?: boolean;
};

const marks = {
  figma: { name: 'Figma', monochrome: 'figma-mono.svg' },
  photoshop: { name: 'Photoshop' },
  illustrator: { name: 'Illustrator' },
  figjam: { name: 'FigJam', keepBrandColor: true, confirmationPending: true },
  astro: { name: 'Astro', keepBrandColor: true },
  nextjs: { name: 'Next.js', keepBrandColor: true },
  react: { name: 'React' },
  tailwind: { name: 'Tailwind CSS' },
  gsap: { name: 'GSAP' },
  lighthouse: { name: 'Lighthouse' },
  devtools: {
    name: 'Chrome DevTools',
    confirmationPending: true,
  },
  strapi: { name: 'Strapi', keepBrandColor: true },
  supabase: { name: 'Supabase', keepBrandColor: true },
} satisfies Record<string, TechnologyMark>;

export type TechnologyId = keyof typeof marks;
export const technologyMarks: Record<TechnologyId, TechnologyMark> = marks;

export const serviceToolkits: Record<string, TechnologyId[]> = {
  'website-redesign': ['figma', 'photoshop', 'illustrator', 'figjam'],
  'website-design-build': ['astro', 'nextjs', 'react', 'tailwind', 'figma', 'gsap'],
  'ux-audit': ['figma', 'lighthouse', 'devtools'],
};

export const projectTechnologies: Record<string, TechnologyId[]> = {
  vf: ['strapi'],
  afus: ['figma', 'nextjs', 'tailwind', 'supabase'],
};
