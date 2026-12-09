import { defineField, defineType } from "sanity";
import { validateLink } from "../validation";

export const clientType = defineType({
  name: "client",
  title: "Client",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Client name",
      type: "string",
      validation: (Rule) => Rule.required().max(100),
    }),
    defineField({
      name: "logo",
      title: "Logo (optional)",
      type: "image",
      description: "Use a transparent PNG, SVG is not supported for uploads.",
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          validation: (Rule) => Rule.required().max(200),
        }),
      ],
    }),
    defineField({
      name: "websiteUrl",
      title: "Website URL",
      type: "string",
      validation: (Rule) => Rule.custom(validateLink),
    }),
    defineField({
      name: "visible",
      title: "Show this client",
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
    select: { title: "name", subtitle: "websiteUrl", media: "logo" },
  },
});
