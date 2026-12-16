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
      name: "streamImages",
      title: "Hero slideshow images",
      type: "array",
      description:
        "Upload about 4 images for the hero slideshow. Landscape images around 2400px wide work best. Use the focal point to control cropping.",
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
            defineField({
              name: "focalPoint",
              title: "Focal point",
              type: "string",
              description:
                "Controls crop focus when hotspot is not set. Use the image hotspot for precise control, or pick a preset.",
              options: {
                list: [
                  { title: "Face (upper)", value: "face-upper" },
                  { title: "Face / center top", value: "face-center" },
                  { title: "Top center", value: "top-center" },
                  { title: "Center", value: "center" },
                  { title: "Bottom center", value: "bottom-center" },
                  { title: "Top left", value: "top-left" },
                  { title: "Top right", value: "top-right" },
                  { title: "Center left", value: "center-left" },
                  { title: "Center right", value: "center-right" },
                ],
                layout: "dropdown",
              },
            }),
          ],
        }),
      ],
      hidden: ({ parent }) => parent?.mediaType !== "image",
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const parent = context.parent as { mediaType?: string } | undefined;
          if (parent?.mediaType === "image") {
            if (!Array.isArray(value) || value.length === 0) {
              return "Add 1 to 4 slideshow images for the image hero.";
            }
            if (value.length > 4) {
              return "Use up to 4 slideshow images.";
            }
          }
          return true;
        }),
    }),
    defineField({
      name: "desktopImage",
      title: "Desktop image (legacy fallback)",
      type: "image",
      description:
        "Optional fallback image used only if no slideshow images are added.",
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
        defineField({
          name: "focalPoint",
          title: "Focal point",
          type: "string",
          description: "Controls crop focus for this image.",
          options: {
            list: [
              { title: "Face (upper)", value: "face-upper" },
              { title: "Face / center top", value: "face-center" },
              { title: "Top center", value: "top-center" },
              { title: "Center", value: "center" },
              { title: "Bottom center", value: "bottom-center" },
            ],
            layout: "dropdown",
          },
          initialValue: "face-center",
        }),
      ],
      hidden: ({ parent }) => parent?.mediaType !== "image",
    }),
    defineField({
      name: "mobileImage",
      title: "Mobile image (legacy fallback)",
      type: "image",
      description:
        "Optional fallback image used only if no slideshow images are added.",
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
        defineField({
          name: "focalPoint",
          title: "Focal point",
          type: "string",
          description: "Controls crop focus for this image.",
          options: {
            list: [
              { title: "Face (upper)", value: "face-upper" },
              { title: "Face / center top", value: "face-center" },
              { title: "Top center", value: "top-center" },
              { title: "Center", value: "center" },
              { title: "Bottom center", value: "bottom-center" },
            ],
            layout: "dropdown",
          },
          initialValue: "face-upper",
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
