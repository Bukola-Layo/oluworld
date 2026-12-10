import { defineArrayMember, defineField, defineType } from "sanity";
import { AccessCodeInput } from "../../components/AccessCodeInput";
import { generateAccessCode, normalizeAccessCode } from "../../lib/accessCode";

async function isAccessCodeUnique(
  code: string,
  context: {
    document?: { _id?: string };
    getClient: (options: { apiVersion: string }) => {
      fetch: <T>(query: string, params: Record<string, unknown>) => Promise<T>;
    };
  },
) {
  const client = context.getClient({ apiVersion: "2025-02-19" });
  const baseId = (context.document?._id ?? "").replace(/^drafts\./, "");
  const existing = await client.fetch<string | null>(
    `*[_type == "clientGallery" && accessCode == $code && !(_id in [$draftId, $publishedId])][0]._id`,
    { code, draftId: `drafts.${baseId}`, publishedId: baseId },
  );
  return !existing;
}

export const clientGalleryType = defineType({
  name: "clientGallery",
  title: "Client gallery",
  type: "document",
  fields: [
    defineField({
      name: "clientName",
      title: "Client name",
      type: "string",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "title",
      title: "Gallery title",
      type: "string",
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: "accessCode",
      title: "Gallery access code",
      type: "string",
      description:
        "Private code shared with the client. Regenerating it immediately invalidates the previous code.",
      components: { input: AccessCodeInput },
      initialValue: () => generateAccessCode(10),
      validation: (Rule) =>
        Rule.required()
          .custom((value) => {
            const code = normalizeAccessCode(value);
            if (code.length < 6 || code.length > 24) {
              return "Use a code between 6 and 24 letters or numbers.";
            }
            return true;
          })
          .custom(async (value, context) => {
            const code = normalizeAccessCode(value);
            if (!code) return true;
            const unique = await isAccessCodeUnique(code, context);
            return unique || "This code is already used by another gallery.";
          }),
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
      validation: (Rule) =>
        Rule.required().custom((slug) => {
          const value = (slug as { current?: string } | undefined)?.current;
          if (!value) return "A slug is required.";
          return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
            ? true
            : "Use a URL-safe slug (lowercase letters, numbers, and hyphens).";
        }),
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          validation: (Rule) => Rule.required().max(160),
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "images",
      title: "Gallery images",
      type: "array",
      description:
        "Drop multiple images here to add them in bulk. These images are shown in the private client gallery.",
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
                    { isDecorative?: boolean } | undefined;
                  if (parent?.isDecorative) return true;
                  if (typeof alt === "string" && alt.trim()) return true;
                  return "Add alt text or mark this image as decorative.";
                }).max(200),
            }),
            defineField({
              name: "isDecorative",
              title: "Decorative image",
              type: "boolean",
              initialValue: false,
            }),
          ],
        }),
      ],
      validation: (Rule) => Rule.min(1).max(500),
    }),
    defineField({
      name: "eventDate",
      title: "Event or photoshoot date",
      type: "date",
      options: { dateFormat: "MMMM D, YYYY" },
    }),
    defineField({
      name: "allowImageDownloads",
      title: "Allow image downloads",
      type: "boolean",
      description: "Show download buttons for individual images.",
      initialValue: false,
    }),
    defineField({
      name: "allowZipDownloads",
      title: "Allow ZIP download",
      type: "boolean",
      description:
        "Show a button that downloads all gallery images as a ZIP file.",
      initialValue: false,
    }),
    defineField({
      name: "expiryDate",
      title: "Gallery expiry date",
      type: "datetime",
      description:
        "After this date and time, the gallery code will no longer grant access.",
    }),
    defineField({
      name: "status",
      title: "Gallery status",
      type: "string",
      options: {
        list: [
          { title: "Draft", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
        ],
        layout: "radio",
      },
      initialValue: "draft",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "clientName",
      status: "status",
      media: "coverImage",
    },
    prepare({ title, subtitle, status, media }) {
      const label =
        status === "published"
          ? "Published"
          : status === "archived"
            ? "Archived"
            : "Draft";
      return {
        title: title || "Untitled client gallery",
        subtitle: [subtitle, label].filter(Boolean).join(" • "),
        media,
      };
    },
  },
});
