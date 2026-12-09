import { defineArrayMember, defineField, defineType } from "sanity";

export const aboutPageType = defineType({
  name: "aboutPage",
  title: "About page",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Photographer name",
      type: "string",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "portrait",
      title: "Portrait",
      type: "image",
      description: "Portrait image around 1200px tall. Set the focal point if needed.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          validation: (Rule) => Rule.required().max(200),
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "gallery",
      title: "Gallery images",
      type: "array",
      of: [
        defineArrayMember({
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
      ],
      validation: (Rule) => Rule.max(8),
    }),
    defineField({
      name: "introHeadline",
      title: "Intro headline",
      type: "string",
      validation: (Rule) => Rule.required().max(140),
    }),
    defineField({
      name: "introBody",
      title: "Intro text",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "story",
      title: "Story",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "philosophy",
      title: "Approach and philosophy",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
    }),
    defineField({
      name: "highlights",
      title: "Highlights",
      type: "array",
      of: [defineArrayMember({ type: "highlight" })],
      validation: (Rule) => Rule.max(6),
    }),
    defineField({
      name: "clients",
      title: "Featured clients",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "client" }],
        }),
      ],
      validation: (Rule) => Rule.max(12),
    }),
    defineField({
      name: "finalCta",
      title: "Final button",
      type: "cta",
    }),
    defineField({
      name: "seo",
      title: "Search preview",
      type: "seo",
    }),
  ],
  preview: {
    prepare() {
      return { title: "About page" };
    },
  },
});
