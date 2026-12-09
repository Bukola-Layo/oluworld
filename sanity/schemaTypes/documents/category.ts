import { defineField, defineType } from "sanity";

export const categoryType = defineType({
  name: "category",
  title: "Portfolio category",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "For example 'Weddings' or 'Editorial'.",
      validation: (Rule) => Rule.required().max(60),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 60,
        slugify: (input) =>
          input
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "-")
            .replace(/[^\w-]/g, "")
            .slice(0, 60),
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "image",
      description: "Landscape image around 1800px wide. Set the focal point if needed.",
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
      name: "order",
      title: "Order",
      type: "number",
      description: "Lower numbers appear first.",
      initialValue: 100,
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: "seo",
      title: "Search preview",
      type: "seo",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current", media: "coverImage" },
  },
});
