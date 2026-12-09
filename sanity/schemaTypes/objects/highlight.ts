import { defineField, defineType } from "sanity";

export const highlightType = defineType({
  name: "highlight",
  title: "Highlight",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(400),
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});
