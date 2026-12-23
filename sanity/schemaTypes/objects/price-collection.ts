import { defineArrayMember, defineField, defineType } from "sanity";

export const priceCollectionType = defineType({
  name: "priceCollection",
  title: "Wedding collection",
  type: "object",
  description: "A wedding photography collection and everything included in it.",
  fields: [
    defineField({
      name: "label",
      title: "Collection label",
      type: "string",
      description: "A short label above the collection name.",
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: "name",
      title: "Collection name",
      type: "string",
      validation: (Rule) => Rule.required().max(100),
    }),
    defineField({
      name: "priceNgn",
      title: "Price in naira",
      type: "string",
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: "priceUsd",
      title: "Indicative price in US dollars",
      type: "string",
      validation: (Rule) => Rule.required().max(40),
    }),
    defineField({
      name: "note",
      title: "Price note",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.max(240),
    }),
    defineField({
      name: "features",
      title: "What is included",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (Rule) => Rule.required().min(1).max(20),
    }),
    defineField({
      name: "image",
      title: "Collection image",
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
      name: "cta",
      title: "Enquiry button",
      type: "cta",
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "priceNgn", media: "image" },
  },
});
