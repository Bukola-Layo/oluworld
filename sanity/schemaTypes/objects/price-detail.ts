import { defineField, defineType } from "sanity";

export const priceDetailType = defineType({
  name: "priceDetail",
  title: "Price detail",
  type: "object",
  description: "A named service or timeline with a short explanation.",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(500),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});
