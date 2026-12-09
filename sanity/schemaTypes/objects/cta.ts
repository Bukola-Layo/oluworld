import { defineField, defineType } from "sanity";

export const ctaType = defineType({
  name: "cta",
  title: "Button",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Button text",
      type: "string",
      description: "Say what happens, for example 'View the portfolio'.",
      validation: (Rule) => Rule.required().max(60),
    }),
    defineField({
      name: "href",
      title: "Link",
      type: "string",
      description:
        "Use a full https:// link, a mailto: or tel: link, or a page path starting with /.",
      validation: (Rule) =>
        Rule.required().custom((value) => {
          if (!value) return true;
          if (/^(https?:\/\/|mailto:|tel:|\/)/.test(value)) return true;
          return "Use a full https:// link, mailto:, tel:, or a path starting with /.";
        }),
    }),
    defineField({
      name: "visible",
      title: "Show this button",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "label", subtitle: "href" },
  },
});
