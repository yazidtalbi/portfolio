/**
 * Campaign links for /poster. Each key is the end of the URL, each value the version to show.
 * `h: { featured: 'casablanca' }` makes /poster/h/ open with Le Casablanca Hotel.
 *
 * Keep the codes short and meaningless to a reader: a word like /hotels in an email tells
 * people they were sorted into a category. Analytics lists each code as its own page,
 * so you can see which version was opened without anything showing on the page.
 *
 *   /poster/t  travel       VisitFootball
 *   /poster/h  hotels       Le Casablanca Hotel
 *   /poster/m  marketplace  Afus
 *   /poster/f  fabrics      Allied Home
 *   /poster/p  US commercial and industrial businesses   Total Power
 *
 * Project ids: vf (VisitFootball), casablanca, afus, allied (Allied Home), tpg (Total Power).
 * Several links can feature the same project. Use lowercase letters.
 *
 * `audience` swaps the page's wording for that group (see `audienceCopy` in poster.astro).
 * A campaign whose featured project is still a draft (see studio-work.ts) only exists in
 * local preview: its link isn't built for the live site until the project is ready.
 */
export type PosterAudience = 'industrial';

export type PosterCampaign = {
  featured: string;
  audience?: PosterAudience;
};

export const posterCampaigns: Record<string, PosterCampaign> = {
  t: { featured: 'vf' },
  h: { featured: 'casablanca' },
  m: { featured: 'afus' },
  f: { featured: 'allied' },
  p: { featured: 'tpg', audience: 'industrial' },
};

/** The project featured on /poster/ itself. */
export const defaultFeaturedProject = 'vf';
