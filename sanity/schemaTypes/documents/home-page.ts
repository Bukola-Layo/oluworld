import { defineArrayMember, defineField, defineType } from "sanity";

export const homePageType = defineType({
  name: "homePage",
  title: "Homepage",
  type: "document",
  fields: [
    defineField({
      name: "hero",
      title: "Hero",
      type: "hero",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "introHeading",
      title: "Introduction heading",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "introBody",
      title: "Introduction text",
      type: "text",
      rows: 4,
      validation: (Rule) => Rule.required().max(700),
    }),
    defineField({
      name: "featuredProjects",
      title: "Featured projects",
      type: "array",
      description: "Choose up to six published projects. The grid layout is fixed in code.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "project" }],
        }),
      ],
      validation: (Rule) => Rule.required().min(1).max(6),
    }),
    defineField({
      name: "featuredCategories",
      title: "Featured categories",
      type: "array",
      description: "Choose up to four categories to highlight.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "category" }],
        }),
      ],
      validation: (Rule) => Rule.max(4),
    }),
    defineField({
      name: "aboutPreviewHeading",
      title: "About preview heading",
      type: "string",
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: "aboutPreviewBody",
      title: "About preview text",
      type: "text",
      rows: 4,
      validation: (Rule) => Rule.max(500),
    }),
    defineField({
      name: "aboutPreviewImage",
      title: "About preview image",
      type: "image",
      description: "Portrait or squared image. Set the focal point if the subject could be cropped.",
      options: { hotspot: true },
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
      name: "servicesIntroHeading",
      title: "Services heading",
      type: "string",
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: "servicesIntroBody",
      title: "Services text",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(400),
    }),
    defineField({
      name: "clientGalleryHeading",
      title: "Client gallery heading",
      type: "string",
      description: "Heading for the client gallery section on the homepage.",
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: "clientGalleryBody",
      title: "Client gallery text",
      type: "text",
      rows: 3,
      description: "Short text shown beside the client gallery images.",
      validation: (Rule) => Rule.max(400),
    }),
    defineField({
      name: "clientGalleryImages",
      title: "Client gallery images",
      type: "array",
      description: "Add up to 3 images for the client gallery section on the homepage.",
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
              validation: (Rule) => Rule.max(200),
            }),
          ],
        }),
      ],
      validation: (Rule) => Rule.max(3),
    }),
    defineField({
      name: "faqHeading",
      title: "FAQ heading",
      type: "string",
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: "faqIntro",
      title: "FAQ introduction",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.max(400),
    }),
    defineField({
      name: "faqImage",
      title: "FAQ image",
      type: "image",
      description:
        "Portrait or square photograph displayed beside the FAQ list.",
      options: { hotspot: true },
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
      name: "faqs",
      title: "Frequently asked questions",
      type: "array",
      of: [defineArrayMember({ type: "faqItem" })],
      validation: (Rule) => Rule.max(12),
    }),
    defineField({
      name: "finalCta",
      title: "Final button",
      type: "cta",
    }),
    defineField({
      name: "sectionVisibility",
      title: "Section visibility",
      type: "sectionVisibility",
    }),
    defineField({
      name: "seo",
      title: "Search preview",
      type: "seo",
    }),
  ],
  preview: {
    prepare() {
      return { title: "Homepage" };
    },
  },
});
