import { defineField, defineType } from "sanity";

export const sectionVisibilityType = defineType({
  name: "sectionVisibility",
  title: "Section visibility",
  type: "object",
  description: "Turn finished sections on or off. The layout stays fixed.",
  fields: [
    defineField({
      name: "showFeaturedProjects",
      title: "Show featured projects",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "showCategories",
      title: "Show portfolio categories",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "showAboutPreview",
      title: "Show about preview",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "showServices",
      title: "Show services preview",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "showTestimonials",
      title: "Show testimonials",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "showFaqs",
      title: "Show FAQs",
      type: "boolean",
      initialValue: true,
    }),
  ],
});
