import { defineArrayMember, defineField, defineType } from "sanity";

export const heroType = defineType({
  name: "hero",
  title: "Hero",
  type: "object",
  fields: [
    defineField({
      name: "mediaType",
      title: "Media type",
      type: "string",
      options: {
        list: [
          { title: "Image", value: "image" },
          { title: "Video", value: "video" },
        ],
        layout: "radio",
      },
      initialValue: "image",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "desktopImage",
      title: "Desktop image",
      type: "image",
      description:
        "Use a large landscape image around 2400px wide. JPG, PNG, WebP, or AVIF. Set the focal point if the subject could be cropped.",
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
      hidden: ({ parent }) => parent?.mediaType !== "image",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent as
            | { mediaType?: string; streamImages?: unknown[] }
            | undefined;
          if (
            parent?.mediaType === "image" &&
            !value &&
            (!parent.streamImages || parent.streamImages.length === 0)
          ) {
            return "Add stream images or a desktop image for an image hero.";
          }
          return true;
        }),
    }),
    defineField({
      name: "streamImages",
      title: "Hero image stream",
      type: "array",
      description:
        "Upload multiple images (up to 12) for the 3D endless image stream hero. Portrait or 3:4 images work best.",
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
                "Describe the image for screen readers. Write 'Decorative' if it carries no information.",
              validation: (Rule) => Rule.max(200),
            }),
          ],
        }),
      ],
      hidden: ({ parent }) => parent?.mediaType !== "image",
      validation: (Rule) => Rule.max(12),
    }),
    defineField({
      name: "mobileImage",
      title: "Mobile image (optional)",
      type: "image",
      description:
        "Optional portrait crop around 1200px tall. Leave empty to use the desktop image.",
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
      hidden: ({ parent }) => parent?.mediaType !== "image",
    }),
    defineField({
      name: "video",
      title: "Hero video",
      type: "file",
      description: "Upload an MP4 or WebM video. Keep the file as small as possible.",
      options: { accept: ".mp4,.webm,video/mp4,video/webm" },
      hidden: ({ parent }) => parent?.mediaType !== "video",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent as { mediaType?: string } | undefined;
          if (parent?.mediaType === "video" && !value) {
            return "Add a video or switch the hero to an image.";
          }
          return true;
        }),
    }),
    defineField({
      name: "poster",
      title: "Video poster image",
      type: "image",
      description:
        "Required fallback image shown before the video plays. Landscape images around 2400px wide work best.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          description:
            "Describe the poster for screen readers. Write 'Decorative' if it carries no information.",
          validation: (Rule) => Rule.required().max(200),
        }),
      ],
      hidden: ({ parent }) => parent?.mediaType !== "video",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent as { mediaType?: string } | undefined;
          if (parent?.mediaType === "video" && !value) {
            return "Add a poster image so the video has a fallback.";
          }
          return true;
        }),
    }),
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
      description: "Keep it short enough to read over the hero media.",
      validation: (Rule) => Rule.required().max(140),
    }),
    defineField({
      name: "supportingText",
      title: "Supporting text",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: "ctas",
      title: "Buttons",
      type: "array",
      of: [{ type: "cta" }],
      description: "Add one or two buttons. Hidden buttons stay saved for later.",
      validation: (Rule) => Rule.min(1).max(2),
    }),
  ],
  preview: {
    select: { title: "headline", subtitle: "mediaType" },
  },
});
