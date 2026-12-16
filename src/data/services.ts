export const services = [
  {
    slug: 'website-redesign',
    name: 'Website & mobile app redesign',
    cardTitle: ['Product', 'Redesign'],
    title: 'Website & Mobile App Redesign Services',
    headline: 'Make your website or app easier to use.',
    description: 'Website and mobile app redesign for established businesses that need clearer navigation and simpler booking, checkout, onboarding or inquiry flows.',
    fit: 'Your existing website or mobile app has become harder to navigate as your business has grown.',
    benefit: 'Make your website or mobile app easier for customers to navigate and use.',
    proposedPrice: 'From $1,500',
    duration: '2–4 weeks',
    timingNote: 'for priority pages or one app workflow',
    deliverables: [
      'Review of your existing website or app and its priority customer tasks',
      'A revised sitemap or app flow with a clear path to the main action',
      'Designs for agreed website pages or mobile app screens and an interactive prototype',
      'Developer handoff with website SEO notes or mobile app interaction states',
    ],
    process: [
      ['Find what gets in the way', 'Review the existing site or app, available analytics and common customer questions. Agree on the pages or tasks to improve first.'],
      ['Restructure the experience', 'Map navigation and key journeys, then use wireframes to agree what customers need to see and in what order.'],
      ['Design and hand off', 'Design the agreed pages or screens, prototype key interactions and document decisions for implementation.'],
    ],
    faq: [
      ['Can we keep our current brand or platform?', 'Yes. We agree early on what should carry forward and what your platform can support. Mention in your brief if you also need implementation.'],
      ['What happens to pages that already rank in search?', 'I identify priority URLs during the review. If they need to change, the handoff includes redirect recommendations for your developer.'],
      ['Can we start with one mobile app workflow?', 'Yes. We can focus on a flow such as onboarding, search or checkout, then hand over the designs and interaction states to your app developer.'],
    ],
    projectIds: ['vf', 'afus'],
  },
  {
    slug: 'website-design-build',
    name: 'Website design & development',
    cardTitle: ['Web Design &', 'Development'],
    title: 'Small Business Website Design & Development',
    headline: 'Launch a site that helps customers choose you.',
    description: 'Website design and development for small businesses that need a new site to explain their services, show their work and receive inquiries.',
    fit: 'You need a first website or a compact new site, with one person taking it from page structure through implementation.',
    benefit: 'Launch a website that explains your services and makes it easy to inquire.',
    proposedPrice: 'From $2,000',
    duration: '2–4 weeks',
    timingNote: 'with content ready',
    deliverables: [
      'A page plan organised around your services and your customers’ questions',
      'Responsive design and implementation on an agreed platform',
      'Contact or inquiry setup, page titles and descriptions, and launch checks',
      'A handoff covering how to update the pages',
    ],
    process: [
      ['Agree what the site needs', 'Decide on the core pages, the action visitors should take and the content you have ready.'],
      ['Design and build', 'Review the visual direction before it goes into production, then build and check the pages across screen sizes.'],
      ['Prepare for launch', 'Test the inquiry path, review the page metadata and walk you through how to update the site.'],
    ],
    faq: [
      ['What affects the estimate?', 'Page count, content readiness and integrations affect cost and timing. We agree on scope, including hosting or platform costs, before work starts.'],
      ['Will I be able to update the site?', 'We choose a setup that fits who will maintain it. The handoff covers how to manage the pages and content included in the project.'],
    ],
    projectIds: ['allied', 'casablanca'],
  },
  {
    slug: 'ux-audit',
    name: 'Website UX audit',
    cardTitle: ['UX/UI', 'Audit'],
    title: 'Website UX Audit for Booking, Checkout & Inquiry',
    headline: 'Find where customers get stuck.',
    description: 'A focused website UX audit for businesses that need to identify friction in an inquiry, checkout or booking journey and prioritise fixes.',
    fit: 'People reach your website but struggle to find the right information or complete a key action.',
    benefit: 'Find where customers get stuck and get a prioritised list of fixes.',
    proposedPrice: 'From $350',
    duration: '1–2 weeks',
    deliverables: [
      'Walkthrough of one priority journey on mobile and desktop',
      'Annotated findings on navigation, messaging, trust and interaction',
      'A prioritised list of fixes, with examples where they clarify the recommendation',
      'A review session to walk through what to tackle first',
    ],
    process: [
      ['Choose one journey', 'Agree on what customers are trying to do and where the business needs better answers. Use analytics or customer feedback when available.'],
      ['Review each step', 'Walk through the journey on mobile and desktop. Flag unclear choices, missing information and points where users may hesitate or drop off.'],
      ['Prioritise the fixes', 'Group findings by likely impact and implementation effort so your team has a practical order of work.'],
    ],
    faq: [
      ['Do I need analytics before starting?', 'No. Analytics can help confirm patterns. Without them, the audit identifies observable friction and questions worth validating.'],
      ['Can my team make the fixes itself?', 'Yes. You get annotated findings and a ranked list of changes to share with your team. Design or implementation can be scoped separately.'],
    ],
    projectIds: ['vf', 'casablanca'],
  },
];

export const servicePath = (slug: string) => `/services/${slug}/`;
export const inquiryPath = (slug: string) => `/inquire/?service=${slug}`;
export const pricingApproved = import.meta.env.PUBLIC_SERVICE_PRICING_APPROVED === 'true';
export const showServicePricing = import.meta.env.DEV || pricingApproved;
