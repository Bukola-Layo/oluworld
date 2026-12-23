import { defineField, defineType } from "sanity";

export const priceRowType = defineType({
  name: "priceRow",
  title: "Price row",
  type: "object",
  description: "A service and its indicative price in both currencies.",
  fields: [
    defineField({
      name: "service",
      title: "Service",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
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
  ],
  preview: {
    select: { title: "service", subtitle: "priceNgn" },
  },
});
