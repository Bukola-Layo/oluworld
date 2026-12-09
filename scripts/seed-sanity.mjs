/**
 * Seed script for Oluworld Photography Sanity CMS.
 *
 * Usage:
 *   1. Add SANITY_API_TOKEN="<your-editor-token>" to .env.local
 *   2. (Optional) Place images in ./seed-assets/ matching the filenames below
 *   3. Run: node scripts/seed-sanity.mjs
 *
 * Replace all [City] placeholders and contact details before publishing.
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "next-sanity";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^"|"$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvLocal();

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;
const city = process.env.SEED_CITY || "[City]";
const contactEmail = process.env.SEED_CONTACT_EMAIL || "hello@oluworldphotography.com";

if (!projectId || projectId === "placeholder") {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local");
  process.exit(1);
}

if (!token) {
  console.error(
    "Missing SANITY_API_TOKEN in .env.local.\n" +
      "Create an Editor/Write token in sanity.io/manage -> Project -> API -> Tokens, " +
      "add SANITY_API_TOKEN=... to .env.local, and re-run this script.",
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2025-02-19",
  token,
  useCdn: false,
});

function block(text, key, style = "normal") {
  return {
    _type: "block",
    _key: key,
    style,
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: `${key}-span`,
        text,
        marks: [],
      },
    ],
  };
}

function headingBlock(text, key) {
  return block(text, key, "h2");
}

async function uploadImageIfExists(filename, alt) {
  const filePath = path.resolve(process.cwd(), "seed-assets", filename);
  if (!fs.existsSync(filePath)) return undefined;

  const asset = await client.assets.upload("image", fs.createReadStream(filePath), {
    filename,
  });

  return {
    _type: "image",
    asset: {
      _type: "reference",
      _ref: asset._id,
    },
    alt,
  };
}

function replaceCity(text) {
  return text.replaceAll("[City]", city);
}

async function seed() {
  console.log(`Seeding Sanity project ${projectId} (${dataset})...`);

  const [
    heroDesktopImage,
    aboutPortraitImage,
    weddingCover,
    engagementCover,
    fashionCover,
    corporateCover,
    sessionsCover,
  ] = await Promise.all([
    uploadImageIfExists("hero-desktop.jpg", `Oluworld Photography hero image in ${city}`),
    uploadImageIfExists("about-portrait.jpg", "Portrait of the Oluworld Photography photographer"),
    uploadImageIfExists("category-wedding.jpg", `Wedding photography in ${city} by Oluworld Photography`),
    uploadImageIfExists("category-engagement.jpg", `Engagement photography in ${city} by Oluworld Photography`),
    uploadImageIfExists("category-fashion.jpg", `Fashion photography in ${city} by Oluworld Photography`),
    uploadImageIfExists("category-corporate.jpg", `Corporate portrait photography in ${city} by Oluworld Photography`),
    uploadImageIfExists("category-sessions.jpg", `Portrait and photoshoot session by Oluworld Photography`),
  ]);

  const documents = [
    // 1. Site Settings (singleton)
    {
      _id: "siteSettings",
      _type: "siteSettings",
      siteName: "Oluworld Photography",
      tagline: "Timeless photographs. Stories worth remembering.",
      contactEmail,
      enquiryCta: {
        _type: "cta",
        label: "Book a Session",
        href: "/contact",
        visible: true,
      },
      footerNote:
        "Thoughtful wedding, portrait, fashion, and lifestyle photography preserving real emotion, personality, and meaningful moments.",
      defaultSeo: {
        _type: "seo",
        title: replaceCity("Oluworld Photography | Timeless Wedding & Portrait Photography in [City]"),
        description: replaceCity(
          "Thoughtful wedding, portrait and lifestyle photography in [City]. Explore timeless images, meet the photographer and enquire about your session.",
        ),
      },
    },

    // 2. Categories
    {
      _id: "category-wedding",
      _type: "category",
      title: "Wedding",
      slug: { _type: "slug", current: "wedding" },
      description:
        "Celebrate your day with a considered collection of photographs—from the important details to the unscripted moments in between.",
      ...(weddingCover ? { coverImage: weddingCover } : {}),
      order: 1,
      seo: {
        _type: "seo",
        title: replaceCity("Wedding Photographer in [City] | Oluworld Photography"),
        description: replaceCity(
          "Preserve the emotion, details and unforgettable moments of your wedding with thoughtful wedding photography in [City]. View the portfolio and enquire.",
        ),
      },
    },
    {
      _id: "category-engagement",
      _type: "category",
      title: "Engagement",
      slug: { _type: "slug", current: "engagement" },
      description:
        "Mark the beginning of your next chapter with relaxed, meaningful images that reflect your connection.",
      ...(engagementCover ? { coverImage: engagementCover } : {}),
      order: 2,
      seo: {
        _type: "seo",
        title: replaceCity("Engagement Photographer in [City] | Oluworld Photography"),
        description: replaceCity(
          "Celebrate your connection with relaxed, personal engagement photography in [City]. Explore session inspiration and enquire with Oluworld Photography.",
        ),
      },
    },
    {
      _id: "category-fashion",
      _type: "category",
      title: "Fashion",
      slug: { _type: "slug", current: "fashion" },
      description:
        "Bring a creative vision to life through expressive imagery, considered composition and visual storytelling.",
      ...(fashionCover ? { coverImage: fashionCover } : {}),
      order: 3,
    },
    {
      _id: "category-corporate-portraits",
      _type: "category",
      title: "Corporate Portraits",
      slug: { _type: "slug", current: "corporate-portraits" },
      description:
        "Present yourself and your team with confident, professional portraits that communicate credibility and personality.",
      ...(corporateCover ? { coverImage: corporateCover } : {}),
      order: 4,
    },
    {
      _id: "category-photoshoot-sessions",
      _type: "category",
      title: "Photoshoot Sessions",
      slug: { _type: "slug", current: "photoshoot-sessions" },
      description:
        "Create photographs that feel like you, whether you are celebrating a milestone, refreshing your personal brand or documenting this season of life.",
      ...(sessionsCover ? { coverImage: sessionsCover } : {}),
      order: 5,
    },

    // 3. Services
    {
      _id: "service-wedding",
      _type: "service",
      title: "Wedding Photography",
      slug: { _type: "slug", current: "wedding" },
      summary:
        "Celebrate your day with a considered collection of photographs—from the important details to the unscripted moments in between.",
      ...(weddingCover ? { coverImage: weddingCover } : {}),
      description: [
        headingBlock("Your wedding day, remembered in every detail.", "w-h1"),
        block(
          "Your wedding day will move quickly. The embraces, happy tears, shared laughter, meaningful details and moments you may not even notice as they happen all deserve to be remembered. Oluworld Photography documents weddings with a thoughtful eye for both the big moments and the in-between stories.",
          "w-p1",
        ),
        headingBlock("Real moments. Beautifully preserved.", "w-h2"),
        block(
          "We aim to create a wedding gallery that feels like a complete story. From getting ready and the ceremony to portraits, celebrations and the people who made the day special, we look for the moments that give your wedding its personality. We provide direction when it is helpful and allow genuine moments to unfold naturally.",
          "w-p2",
        ),
        headingBlock("Photographs that bring you back to the day", "w-h3"),
        block(
          "Every wedding is different, so coverage is discussed around your plans, schedule and priorities. Tell us about your venue, the kind of celebration you are having and the moments that matter most to you. We will talk through the coverage options available for your date.",
          "w-p3",
        ),
      ],
      cta: {
        _type: "cta",
        label: "Enquire About Your Wedding",
        href: "/contact",
        visible: true,
      },
      visible: true,
      order: 1,
      seo: {
        _type: "seo",
        title: replaceCity("Wedding Photographer in [City] | Oluworld Photography"),
        description: replaceCity(
          "Preserve the emotion, details and unforgettable moments of your wedding with thoughtful wedding photography in [City]. View the portfolio and enquire.",
        ),
      },
    },
    {
      _id: "service-engagement",
      _type: "service",
      title: "Engagement Photography",
      slug: { _type: "slug", current: "engagement" },
      summary:
        "Mark the beginning of your next chapter with relaxed, meaningful images that reflect your connection.",
      ...(engagementCover ? { coverImage: engagementCover } : {}),
      description: [
        headingBlock("A little more of your love story.", "e-h1"),
        block(
          "An engagement is more than a date on the calendar. It is a season filled with anticipation, excitement and the beginning of a new chapter. An engagement session gives you the space to celebrate that chapter and create photographs that feel natural, personal and unmistakably yours.",
          "e-p1",
        ),
        headingBlock("A session that feels like you", "e-h2"),
        block(
          "Whether you picture a quiet outdoor setting, a meaningful location or a more styled concept, we will work with you to shape a session around your personalities. You do not need to know how to pose. We will offer guidance while making room for the small interactions that make your connection unique.",
          "e-p2",
        ),
        headingBlock("Planning your engagement shoot", "e-h3"),
        block(
          "We will discuss your preferred mood, location, outfits and any ideas you would like to include. If you are planning to use the photographs for announcements, invitations or your wedding website, let us know so we can keep those needs in mind.",
          "e-p3",
        ),
      ],
      cta: {
        _type: "cta",
        label: "Book an Engagement Session",
        href: "/contact",
        visible: true,
      },
      visible: true,
      order: 2,
      seo: {
        _type: "seo",
        title: replaceCity("Engagement Photographer in [City] | Oluworld Photography"),
        description: replaceCity(
          "Celebrate your connection with relaxed, personal engagement photography in [City]. Explore session inspiration and enquire with Oluworld Photography.",
        ),
      },
    },
    {
      _id: "service-fashion",
      _type: "service",
      title: "Fashion Photography",
      slug: { _type: "slug", current: "fashion" },
      summary:
        "Bring a creative vision to life through expressive imagery, considered composition and visual storytelling.",
      ...(fashionCover ? { coverImage: fashionCover } : {}),
      description: [
        block(
          "Bring a creative vision to life through expressive imagery, considered composition and visual storytelling.",
          "f-p1",
        ),
      ],
      cta: {
        _type: "cta",
        label: "Explore Fashion Photography",
        href: "/portfolio/fashion",
        visible: true,
      },
      visible: true,
      order: 3,
    },
    {
      _id: "service-corporate-portraits",
      _type: "service",
      title: "Corporate Portraits",
      slug: { _type: "slug", current: "corporate-portraits" },
      summary:
        "Present yourself and your team with confident, professional portraits that communicate credibility and personality.",
      ...(corporateCover ? { coverImage: corporateCover } : {}),
      description: [
        block(
          "Present yourself and your team with confident, professional portraits that communicate credibility and personality.",
          "c-p1",
        ),
      ],
      cta: {
        _type: "cta",
        label: "Explore Corporate Portraits",
        href: "/portfolio/corporate-portraits",
        visible: true,
      },
      visible: true,
      order: 4,
    },
    {
      _id: "service-photoshoot-sessions",
      _type: "service",
      title: "Portrait & Photoshoot Sessions",
      slug: { _type: "slug", current: "photoshoot-sessions" },
      summary:
        "Create photographs that feel like you, whether you are celebrating a milestone, refreshing your personal brand or documenting this season of life.",
      ...(sessionsCover ? { coverImage: sessionsCover } : {}),
      description: [
        block(
          "Create photographs that feel like you, whether you are celebrating a milestone, refreshing your personal brand or documenting this season of life.",
          "s-p1",
        ),
      ],
      cta: {
        _type: "cta",
        label: "Explore Photoshoot Sessions",
        href: "/portfolio/photoshoot-sessions",
        visible: true,
      },
      visible: true,
      order: 5,
    },
    {
      _id: "service-burial-photography",
      _type: "service",
      title: "Burial Photography",
      slug: { _type: "slug", current: "burial-photography" },
      summary:
        "Respectful, documentary-style coverage that honours a life well lived and preserves the moments family and friends will want to hold onto.",
      description: [
        block(
          "A life well lived deserves to be remembered with care. Burial photography documents the service, the gathering of family and friends, and the quiet moments of tribute with a respectful, unobtrusive presence, preserving memories that will be held close for years to come.",
          "b-p1",
        ),
      ],
      cta: {
        _type: "cta",
        label: "Enquire about Burial Photography",
        href: "/contact",
        visible: true,
      },
      visible: true,
      order: 6,
    },

    // 4. Homepage (singleton)
    {
      _id: "homePage",
      _type: "homePage",
      hero: {
        _type: "hero",
        mediaType: "image",
        ...(heroDesktopImage ? { desktopImage: heroDesktopImage } : {}),
        headline: "Timeless photographs. Stories worth remembering.",
        supportingText:
          "The most meaningful photographs do more than show how a moment looked—they bring you back to how it felt. At Oluworld Photography, we create thoughtful, expressive images that celebrate love, personality and the moments that make your story yours.",
        ctas: [
          {
            _type: "cta",
            _key: "hero-cta-1",
            label: "Explore the Portfolio",
            href: "/portfolio",
            visible: true,
          },
          {
            _type: "cta",
            _key: "hero-cta-2",
            label: "Book a Session",
            href: "/contact",
            visible: true,
          },
        ],
      },
      introHeading: "Your story, seen and preserved with intention",
      introBody:
        "From the quiet anticipation before a wedding to the confidence in a portrait and the energy of a fashion story, every session is an opportunity to create something personal. We take time to understand the people, details and feeling behind each brief, then turn them into photographs you can return to for years to come.",
      featuredCategories: [
        { _type: "reference", _key: "fc-1", _ref: "category-wedding" },
        { _type: "reference", _key: "fc-2", _ref: "category-engagement" },
        { _type: "reference", _key: "fc-3", _ref: "category-fashion" },
        { _type: "reference", _key: "fc-4", _ref: "category-corporate-portraits" },
      ],
      aboutPreviewHeading: "Behind every photograph is a story.",
      aboutPreviewBody:
        "Oluworld Photography is built around a simple belief: the photographs that matter most are the ones that help us remember how a moment felt. We create images that are personal, expressive and made to stand the test of time.",
      ...(aboutPortraitImage ? { aboutPreviewImage: aboutPortraitImage } : {}),
      servicesIntroHeading: "A collection of stories, not just photographs",
      servicesIntroBody:
        "Explore selected weddings, portraits, fashion projects and personal stories. Each gallery offers a closer look at our approach: attentive direction, thoughtful details and images with a lasting sense of feeling.",
      finalCta: {
        _type: "cta",
        label: "Let's Talk About Your Session",
        href: "/contact",
        visible: true,
      },
      sectionVisibility: {
        _type: "sectionVisibility",
        showFeaturedProjects: true,
        showCategories: true,
        showAboutPreview: true,
        showServices: true,
        showTestimonials: false,
      },
      seo: {
        _type: "seo",
        title: replaceCity("Oluworld Photography | Timeless Wedding & Portrait Photography in [City]"),
        description: replaceCity(
          "Thoughtful wedding, portrait and lifestyle photography in [City]. Explore timeless images, meet the photographer and enquire about your session.",
        ),
      },
    },

    // 5. About page (singleton)
    {
      _id: "aboutPage",
      _type: "aboutPage",
      name: "Oluworld Photography",
      ...(aboutPortraitImage ? { portrait: aboutPortraitImage } : {}),
      introHeadline: "Behind every photograph is a story.",
      introBody: [
        block(
          "Oluworld Photography is built around a simple belief: the photographs that matter most are the ones that help us remember how a moment felt. We create images that are personal, expressive and made to stand the test of time.",
          "ab-i1",
        ),
      ],
      story: [
        block(
          "Our work spans weddings, engagements, portraits, fashion and corporate photography. While every brief is different, our approach remains the same: listen carefully, pay attention to the details and create an experience where people can feel comfortable being themselves.",
          "ab-s1",
        ),
      ],
      philosophy: [
        headingBlock("Thoughtful from the first conversation to the final image", "ab-ph-h"),
        block(
          "Before a session, we take time to understand your expectations, preferred style and the story you want your photographs to tell. During the shoot, we balance gentle direction with room for natural expressions and spontaneous moments. The final images are selected and finished with care, so the collection feels cohesive and true to the experience.",
          "ab-ph-p1",
        ),
      ],
      highlights: [
        {
          _type: "highlight",
          _key: "hl-1",
          title: "Pre-session consultation",
          description:
            "A conversation about your ideas, priorities and expectations before the session.",
        },
        {
          _type: "highlight",
          _key: "hl-2",
          title: "Preparation & styling guidance",
          description: "Guidance on preparation, styling and what to expect on the day.",
        },
        {
          _type: "highlight",
          _key: "hl-3",
          title: "Calm, considered direction",
          description:
            "A calm, considered approach that makes space for genuine expressions.",
        },
        {
          _type: "highlight",
          _key: "hl-4",
          title: "Careful finishing",
          description: "Careful image selection and professional finishing.",
        },
        {
          _type: "highlight",
          _key: "hl-5",
          title: "Clear communication",
          description: "Clear communication about timelines, deliverables and next steps.",
        },
      ],
      finalCta: {
        _type: "cta",
        label: "Get in Touch",
        href: "/contact",
        visible: true,
      },
      seo: {
        _type: "seo",
        title: "About Oluworld Photography | Our Approach to Photography",
        description: replaceCity(
          "Get to know Oluworld Photography and the thoughtful approach behind our wedding, portrait, fashion and corporate photography in [City].",
        ),
      },
    },
  ];

  const tx = client.transaction();
  for (const doc of documents) {
    tx.createOrReplace(doc);
  }
  await tx.commit();

  console.log(`Seeded ${documents.length} documents successfully.`);
  if (!heroDesktopImage) {
    console.log(
      "Note: No images were found in ./seed-assets/. Add images in Sanity Studio (/studio) or place them in ./seed-assets/ and re-run.",
    );
  }
}

seed().catch((err) => {
  console.error("Failed to seed Sanity:", err);
  process.exit(1);
});
