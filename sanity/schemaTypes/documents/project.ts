import { defineArrayMember, defineField, defineType } from "sanity";

export const projectType = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Project title",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
        slugify: (input) =>
          input
            .toLowerCase()
            .trim()
            .replace(/\s+/g, "-")
            .replace(/[^\w-]/g, "")
            .slice(0, 96),
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "image",
      description: "Landscape image around 2400px wide. Set the focal point for cards and detail pages.",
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
      name: "summary",
      title: "Short summary",
      type: "text",
      rows: 3,
      description: "Shown on portfolio cards.",
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: "story",
      title: "Project story",
      type: "array",
      of: [defineArrayMember({ type: "block" })],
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
      validation: (Rule) => Rule.max(30),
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
      name: "clientName",
      title: "Client name",
      type: "string",
      validation: (Rule) => Rule.max(80),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: "eventDate",
      title: "Public date",
      type: "date",
      description: "The date shown on the site, if relevant.",
    }),
    defineField({
      name: "featured",
      title: "Featured project",
      type: "boolean",
      description: "Available for the homepage to select.",
      initialValue: false,
    }),
    defineField({
      name: "relatedProjects",
      title: "Related projects",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "project" }],
        }),
      ],
      validation: (Rule) => Rule.max(4),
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
    select: { title: "title", subtitle: "category.title", media: "coverImage" },
  },
});
