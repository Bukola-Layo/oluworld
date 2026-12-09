import type {
  Category,
  PortableTextBlock,
  ProjectSummary,
  Service,
  SiteSettings,
  Testimonial,
} from "@/lib/sanity/types";

function paragraph(text: string, index: number): PortableTextBlock {
  return {
    _type: "block",
    _key: `paragraph-${index}`,
    style: "normal",
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: `span-${index}`,
        text,
        marks: [],
      },
    ],
  };
}

export const SITE_SETTINGS: SiteSettings = {
  siteName: "Oluworld Photography",
  tagline: "Stories told in light, made to be felt.",
  enquiryCta: {
    label: "Start an enquiry",
    href: "/contact",
  },
};

export const siteContent = {
  hero: {
    headline: "Stories told in light, made to be felt.",
    supportingText:
      "Editorial photography for weddings, engagements, portraits, and the moments in between.",
    ctas: [
      { label: "Explore the portfolio", href: "/portfolio", visible: true },
      { label: "Start an enquiry", href: "/contact", visible: true },
    ],
  },
  featured: {
    title: "Selected work",
    description:
      "A quiet look at the people, places, and moments that make each story its own.",
  },
  about: {
    heading: "A considered eye, a calm presence.",
    body: "Oluworld Photography creates images that feel honest and unhurried. The work is rooted in connection: the glance between two people, the way a room holds light, the small details that make a day unmistakably yours.\n\nEvery session is approached with care, from the first conversation to the final image. The result is a collection of photographs that feels less like a posed set and more like a memory you can return to.",
  },
  services: {
    heading: "Ways we can work together",
    body: "Each project begins with a conversation about what matters most to you. From there, the experience is shaped around your story, your pace, and the kind of images you want to live with.",
    items: [
      {
        title: "Wedding",
        slug: "wedding",
        summary:
          "A thoughtful record of the day as it unfolds, from quiet beginnings to the last dance.",
      },
      {
        title: "Engagement",
        slug: "engagement",
        summary:
          "Relaxed sessions that capture the connection at the heart of your story.",
      },
      {
        title: "Fashion",
        slug: "fashion",
        summary:
          "Editorial imagery with a strong sense of mood, movement, and intention.",
      },
      {
        title: "Corporate Portraits",
        slug: "corporate-portraits",
        summary:
          "Approachable, polished portraits that feel like the people behind the work.",
      },
      {
        title: "Photoshoot Sessions",
        slug: "photoshoot-sessions",
        summary:
          "Personal sessions designed around the version of yourself you want to remember.",
      },
    ] satisfies Service[],
  },
  finalCta: {
    heading: "Let's make something worth remembering.",
    label: "Start an enquiry",
    href: "/contact",
  },
  portfolio: {
    title: "Portfolio",
    description:
      "Selected projects across weddings, engagements, editorial work, portraits, and personal sessions.",
  },
  testimonials: [
    {
      quote:
        "The images feel like us. Nothing was forced, and somehow every important moment was there.",
      clientName: "Client",
    },
    {
      quote:
        "The whole experience was calm and considered. We trusted the process from the first conversation.",
      clientName: "Client",
    },
    {
      quote:
        "The final gallery was more than we hoped for. These are photographs we will keep returning to.",
      clientName: "Client",
    },
  ] satisfies Testimonial[],
  categories: [
    {
      title: "Wedding",
      slug: "wedding",
      description: "The full story of a day, told with warmth and restraint.",
    },
    {
      title: "Engagement",
      slug: "engagement",
      description: "Unhurried portraits of two people becoming a story.",
    },
    {
      title: "Fashion",
      slug: "fashion",
      description: "Editorial images shaped by mood, movement, and detail.",
    },
    {
      title: "Corporate Portraits",
      slug: "corporate-portraits",
      description: "Portraits with presence, made for the people behind the work.",
    },
    {
      title: "Photoshoot Sessions",
      slug: "photoshoot-sessions",
      description: "Personal sessions centred on how you want to be remembered.",
    },
  ] satisfies Category[],
  projects: [
    {
      title: "A Season of Light",
      slug: "a-season-of-light",
      category: { title: "Wedding", slug: "wedding" },
      summary:
        "An intimate wedding story shaped by soft morning light and the people who made the day feel like home.",
      story: [
        paragraph(
          "The day began quietly, with small gestures and the kind of anticipation that settles in before everything else begins. We moved with the rhythm of the celebration rather than against it, giving each moment room to breathe.",
          0,
        ),
        paragraph(
          "What remains is a gallery that feels close and complete: the details, the in-between moments, and the connections that made the day unmistakably theirs.",
          1,
        ),
      ],
    },
    {
      title: "Before the Vows",
      slug: "before-the-vows",
      category: { title: "Engagement", slug: "engagement" },
      summary:
        "A relaxed engagement session focused on closeness, movement, and natural light.",
      story: [
        paragraph(
          "We chose locations that felt familiar and left space for the session to unfold naturally. The best images came from the pauses between poses: a shared look, a hand held a little longer, a laugh that could not be staged.",
          0,
        ),
      ],
    },
    {
      title: "Form & Feeling",
      slug: "form-and-feeling",
      category: { title: "Fashion", slug: "fashion" },
      summary:
        "An editorial study in shape, texture, and the quiet drama of a single colour story.",
      story: [
        paragraph(
          "This series was built around restraint. Simple settings, deliberate movement, and a limited palette allowed the clothing and the model to carry the frame.",
          0,
        ),
      ],
    },
    {
      title: "The People Behind the Work",
      slug: "the-people-behind-the-work",
      category: { title: "Corporate Portraits", slug: "corporate-portraits" },
      summary:
        "Portraits that balance polish with approachability for a creative studio team.",
      story: [
        paragraph(
          "The brief was simple: portraits that feel like the people themselves, not a corporate exercise. We kept the setup minimal and let personality lead each frame.",
          0,
        ),
      ],
    },
    {
      title: "A Day Entirely Yours",
      slug: "a-day-entirely-yours",
      category: { title: "Photoshoot Sessions", slug: "photoshoot-sessions" },
      summary:
        "A personal session designed around confidence, ease, and a sense of play.",
      story: [
        paragraph(
          "The session started with conversation and slowly gave way to movement. By the end, the camera had become secondary to the experience, and the photographs reflect that freedom.",
          0,
        ),
      ],
    },
    {
      title: "Golden Hour, Held Still",
      slug: "golden-hour-held-still",
      category: { title: "Wedding", slug: "wedding" },
      summary:
        "An evening celebration documented through warm light and fleeting details.",
      story: [
        paragraph(
          "As the light softened, the day took on a slower pace. We followed it from the ceremony through the final hour, keeping the frames open and the edits restrained.",
          0,
        ),
      ],
    },
  ] satisfies Array<ProjectSummary & { story: PortableTextBlock[] }>,
};

export const PLACEHOLDER_GALLERY_COUNT = 8;
