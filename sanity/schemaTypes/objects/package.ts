import { defineField, defineType } from "sanity";

export const packageType = defineType({
  name: "package",
  title: "Package",
  type: "object",
  description: "Optional pricing information. Publishing is controlled by the site owner.",
  fields: [
    defineField({
      name: "name",
      title: "Package name",
      type: "string",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "description",
      title: "What is included",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(600),
    }),
    defineField({
      name: "price",
      title: "Price",
      type: "string",
      description: "Write it exactly as it should appear, for example 'From ₦500,000'.",
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: "duration",
      title: "Duration",
      type: "string",
      description: "For example '3 hours' or 'Full day'.",
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: "visible",
      title: "Show this package",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "price" },
  },
});
