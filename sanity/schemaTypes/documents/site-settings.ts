import { defineField, defineType } from "sanity";
import { validateEmail, validateExternalUrl } from "../validation";

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "siteName",
      title: "Site name",
      type: "string",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
      description: "A short line used where the full description would be too long.",
      validation: (Rule) => Rule.max(140),
    }),
    defineField({
      name: "contactEmail",
      title: "Contact email",
      type: "string",
      validation: (Rule) => Rule.required().custom(validateEmail),
    }),
    defineField({
      name: "phone",
      title: "Phone number",
      type: "string",
      description: "Write it exactly as it should appear on the site.",
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      type: "string",
      description: "Include the country code, digits only, for example 2348012345678.",
      validation: (Rule) =>
        Rule.max(20).custom((value) => {
          if (!value) return true;
          if (/^\d+$/.test(value)) return true;
          return "Use digits only, including the country code.";
        }),
    }),
    defineField({
      name: "instagramUrl",
      title: "Instagram URL",
      type: "string",
      validation: (Rule) => Rule.custom(validateExternalUrl),
    }),
    defineField({
      name: "instagramWeddingsUrl",
      title: "Instagram (Weddings) URL",
      type: "string",
      validation: (Rule) => Rule.custom(validateExternalUrl),
    }),
    defineField({
      name: "facebookUrl",
      title: "Facebook URL",
      type: "string",
      validation: (Rule) => Rule.custom(validateExternalUrl),
    }),
    defineField({
      name: "twitterUrl",
      title: "X (Twitter) URL",
      type: "string",
      validation: (Rule) => Rule.custom(validateExternalUrl),
    }),
    defineField({
      name: "pinterestUrl",
      title: "Pinterest URL",
      type: "string",
      validation: (Rule) => Rule.custom(validateExternalUrl),
    }),
    defineField({
      name: "tiktokUrl",
      title: "TikTok URL",
      type: "string",
      validation: (Rule) => Rule.custom(validateExternalUrl),
    }),
    defineField({
      name: "youtubeUrl",
      title: "YouTube URL",
      type: "string",
      validation: (Rule) => Rule.custom(validateExternalUrl),
    }),
    defineField({
      name: "enquiryCta",
      title: "Main enquiry button",
      type: "cta",
    }),
    defineField({
      name: "footerNote",
      title: "Footer note",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(240),
    }),
    defineField({
      name: "bookingHeading",
      title: "Booking page heading",
      type: "string",
      validation: (Rule) => Rule.max(140),
    }),
    defineField({
      name: "bookingDescription",
      title: "Booking page description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(320),
    }),
    defineField({
      name: "bookingWelcomeMessage",
      title: "Booking welcome message",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(240),
    }),
    defineField({
      name: "bookingPhotographerImage",
      title: "Booking photographer image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          validation: (Rule) => Rule.max(200),
        }),
      ],
    }),
    defineField({
      name: "bookingCalendarUrl",
      title: "Google Calendar booking URL",
      type: "url",
      description:
        "Paste the public Google Calendar Appointment Schedule link from your own Google account.",
      validation: (Rule) =>
        Rule.uri({ scheme: ["https"] }).custom((value) => {
          if (!value) return true;
          if (/calendar\.google\.com\/calendar\/(appointments|u\/\d+\/appointments)\//.test(value)) {
            return true;
          }
          return "Use a Google Calendar Appointment Schedule URL.";
        }),
    }),
    defineField({
      name: "bookingPageVisible",
      title: "Show booking page",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "defaultSeo",
      title: "Default search preview",
      type: "seo",
    }),
  ],
  preview: {
    select: { title: "siteName", subtitle: "tagline" },
  },
});
