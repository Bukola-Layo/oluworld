import { defineField, defineType } from "sanity";

export const testimonialType = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  fields: [
    defineField({
      name: "quote",
      title: "Quote",
      type: "text",
      rows: 5,
      validation: (Rule) => Rule.required().min(20).max(600),
    }),
    defineField({
      name: "clientName",
      title: "Client name",
      type: "string",
      validation: (Rule) => Rule.required().max(80),
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "string",
      validation: (Rule) => Rule.max(80),
    }),
    defineField({
      name: "company",
      title: "Company",
      type: "string",
      validation: (Rule) => Rule.max(100),
    }),
    defineField({
      name: "source",
      title: "Where this was shared",
      type: "string",
      description: "For example 'Email' or 'Instagram'.",
      validation: (Rule) => Rule.max(100),
    }),
    defineField({
      name: "relatedProject",
      title: "Related project",
      type: "reference",
      to: [{ type: "project" }],
    }),
    defineField({
      name: "image",
      title: "Testimonial image",
      type: "image",
      description: "Photo shown beside this testimonial on the homepage. Upload a portrait or square image for best results.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          description: "Optional. Describe the image for screen readers.",
          validation: (Rule) => Rule.max(200),
        }),
      ],
    }),
    defineField({
      name: "rating",
      title: "Rating",
      type: "number",
      description: "Optional, from 1 to 5.",
      validation: (Rule) => Rule.integer().min(1).max(5),
    }),
    defineField({
      name: "featured",
      title: "Featured testimonial",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "visible",
      title: "Show this testimonial",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "order",
      title: "Order",
      type: "number",
      description: "Lower numbers appear first.",
      initialValue: 100,
      validation: (Rule) => Rule.integer().min(0),
    }),
  ],
  preview: {
    select: { title: "clientName", subtitle: "quote", media: "image" },
  },
});
