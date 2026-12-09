import { defineField, defineType } from "sanity";

export const seoType = defineType({
  name: "seo",
  title: "Search preview",
  type: "object",
  description: "How this page appears in search results and shared links.",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "Aim for around 60 characters.",
      validation: (Rule) => Rule.max(70),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      description: "Aim for 150–160 characters.",
      validation: (Rule) => Rule.max(180),
    }),
    defineField({
      name: "image",
      title: "Sharing image",
      type: "image",
      description:
        "Use a landscape image at least 1200px wide. JPG, PNG, WebP, or AVIF.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          description:
            "Describe the image for screen readers. Write 'Decorative' if it carries no information.",
          validation: (Rule) => Rule.required().max(200),
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "description" },
  },
});
