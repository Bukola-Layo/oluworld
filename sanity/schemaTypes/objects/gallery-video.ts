import { defineField, defineType } from "sanity";

export const galleryVideoType = defineType({
  name: "galleryVideo",
  title: "Gallery video",
  type: "object",
  fields: [
    defineField({
      name: "video",
      title: "Video",
      type: "file",
      description:
        "Upload an MP4 or WebM video. Keep the file as small as possible.",
      options: { accept: ".mp4,.webm,video/mp4,video/webm" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "poster",
      title: "Poster image",
      type: "image",
      description:
        "Required still image shown before the video plays. Use a landscape image at least 1600px wide.",
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "caption",
      title: "Caption (optional)",
      type: "string",
      description: "Shown under the video in the gallery.",
      validation: (Rule) => Rule.max(200),
    }),
  ],
  preview: {
    select: { title: "caption", media: "poster" },
    prepare({ title, media }) {
      return {
        title: title || "Video",
        subtitle: "Video",
        media,
      };
    },
  },
});
