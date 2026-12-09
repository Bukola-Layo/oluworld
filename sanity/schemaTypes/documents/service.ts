import { defineArrayMember, defineField, defineType } from "sanity";

export const serviceType = defineType({
  name: "service",
  title: "Service",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Service title",
      type: "string",
      validation: (Rule) => Rule.required().max(100),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 80,
        slugify: (input) =>
          input
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "-")
            .replace(/[^\w-]/g, "")
            .slice(0, 80),
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Short summary",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
      validation: (Rule) => Rule.required(),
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
      name: "gallery",
      title: "Gallery images",
      type: "array",
      description:
        "Drop multiple images here to add them in bulk, then add alt text to each. Images appear in the order shown.",
      options: { layout: "grid" },
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alt text",
              type: "string",
              description:
                "Describe the image for screen readers. Leave empty only if the image is decorative.",
              validation: (Rule) =>
                Rule.custom((alt, context) => {
                  const parent = context.parent as
                    | { isDecorative?: boolean }
                    | undefined;
                  if (parent?.isDecorative) return true;
                  if (typeof alt === "string" && alt.trim()) return true;
                  return "Add alt text or mark this image as decorative.";
                }).max(200),
            }),
            defineField({
              name: "caption",
              title: "Caption (optional)",
              type: "string",
              description: "Shown under the image in the gallery.",
              validation: (Rule) => Rule.max(200),
            }),
            defineField({
              name: "isDecorative",
              title: "Decorative image",
              type: "boolean",
              description: "Turn this on when the image adds no information.",
              initialValue: false,
            }),
          ],
        }),
      ],
      validation: (Rule) => Rule.max(20),
    }),
    defineField({
      name: "galleryVideos",
      title: "Gallery videos",
      type: "array",
      description: "Videos appear after the images in the gallery.",
      of: [defineArrayMember({ type: "galleryVideo" })],
      validation: (Rule) => Rule.max(6),
    }),
    defineField({
      name: "packages",
      title: "Packages",
      type: "array",
      of: [defineArrayMember({ type: "package" })],
      validation: (Rule) => Rule.max(4),
    }),
    defineField({
      name: "cta",
      title: "Button",
      type: "cta",
    }),
    defineField({
      name: "visible",
      title: "Show this service",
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
    defineField({
      name: "seo",
      title: "Search preview",
      type: "seo",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "summary", media: "coverImage" },
  },
});
