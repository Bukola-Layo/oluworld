import { defineArrayMember, defineField, defineType } from "sanity";
import { AccessCodeInput } from "../../components/AccessCodeInput";
import { ClientFavouritesInput } from "../../components/gallery/ClientFavouritesInput";
import { GalleryPhotosInput } from "../../components/gallery/GalleryPhotosInput";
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

function slugifyValue(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "")
    .slice(0, 96);
}

export const clientGalleryType = defineType({
  name: "clientGallery",
  title: "Client gallery",
  type: "document",
  groups: [
    { name: "details", title: "Details", default: true },
    { name: "photos", title: "Photos" },
    { name: "access", title: "Access & downloads" },
    { name: "favourites", title: "Client Favourites" },
  ],
  fields: [
    defineField({
      name: "clientName",
      title: "Client name",
      type: "string",
      group: "details",
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: "title",
      title: "Gallery title",
      type: "string",
      group: "details",
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: "accessCode",
      title: "Gallery access code",
      type: "string",
      group: "access",
      description:
        "Private code shared with the client. Publish the gallery (Access & downloads → Status) before sharing the code, or it will not work. Regenerating it immediately invalidates the previous code.",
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
      group: "details",
      options: {
        source: "title",
        maxLength: 96,
        slugify: slugifyValue,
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
      group: "details",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          validation: (Rule) => Rule.max(160),
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "introduction",
      title: "Gallery introduction",
      type: "text",
      rows: 3,
      group: "details",
      description:
        "Optional short message shown to the client at the top of the gallery.",
      validation: (Rule) => Rule.max(500),
    }),
    defineField({
      name: "galleryCategories",
      title: "Gallery categories",
      type: "array",
      group: "photos",
      description:
        "Organise photographs into sections (for example Engagement, Church Wedding, Reception). Drag categories to reorder them. Open a category to add, preview, remove, or reorder its photographs.",
      components: { input: GalleryPhotosInput },
      of: [
        defineArrayMember({
          name: "galleryCategory",
          title: "Category",
          type: "object",
          fields: [
            defineField({
              name: "name",
              title: "Category name",
              type: "string",
              validation: (Rule) => Rule.required().max(120),
            }),
            defineField({
              name: "slug",
              title: "Category slug",
              type: "slug",
              options: {
                source: (_doc: unknown, context: { parent?: unknown }) => {
                  const parent = context.parent as { name?: string } | undefined;
                  return parent?.name ?? "";
                },
                maxLength: 96,
                slugify: slugifyValue,
                isUnique: () => true,
              },
              validation: (Rule) =>
                Rule.required().custom((slug, context) => {
                  const value = (slug as { current?: string } | undefined)?.current;
                  if (!value) return "A slug is required.";
                  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
                    return "Use a URL-safe slug (lowercase letters, numbers, and hyphens).";
                  }
                  const document = context.document as
                    | { galleryCategories?: Array<{ _key?: string; slug?: { current?: string } }> }
                    | undefined;
                  const categories = document?.galleryCategories;
                  if (!Array.isArray(categories)) return true;
                  const parent = context.parent as { _key?: string } | undefined;
                  const duplicate = categories.find(
                    (category) =>
                      category?._key !== parent?._key &&
                      category?.slug?.current === value,
                  );
                  return duplicate
                    ? "Category slug must be unique within this gallery."
                    : true;
                }),
            }),
            defineField({
              name: "coverImage",
              title: "Category cover image",
              type: "image",
              options: { hotspot: true },
              fields: [
                defineField({
                  name: "alt",
                  title: "Alt text",
                  type: "string",
                  validation: (Rule) => Rule.max(160),
                }),
              ],
            }),
            defineField({
              name: "description",
              title: "Category description",
              type: "text",
              rows: 3,
              validation: (Rule) => Rule.max(280),
            }),
            defineField({
              name: "images",
              title: "Images",
              type: "array",
              description:
                "Drag and drop multiple photographs here. You can preview, remove, and drag to reorder images.",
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
                        "Optional. Describe the image for screen readers, or mark it as decorative.",
                      validation: (Rule) => Rule.max(200),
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
              validation: (Rule) => Rule.max(500),
            }),
          ],
          preview: {
            select: {
              title: "name",
              media: "coverImage",
              images: "images",
            },
            prepare({ title, media, images }) {
              const count = Array.isArray(images) ? images.length : 0;
              return {
                title: title || "Untitled category",
                subtitle: `${count} photograph${count === 1 ? "" : "s"}`,
                media,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "clientFavourites",
      title: "Client Favourites",
      type: "array",
      group: "favourites",
      readOnly: true,
      components: { input: ClientFavouritesInput },
      description:
        "Photographs selected by the client, stored as references to the original gallery image assets.",
      of: [
        defineArrayMember({
          name: "clientFavourite",
          title: "Client favourite",
          type: "object",
          fields: [
            defineField({
              name: "gridId",
              title: "Grid ID",
              type: "string",
              readOnly: true,
            }),
            defineField({
              name: "imageKey",
              title: "Image key",
              type: "string",
              readOnly: true,
            }),
            defineField({
              name: "categoryKey",
              title: "Category key",
              type: "string",
              readOnly: true,
            }),
            defineField({
              name: "categoryName",
              title: "Category",
              type: "string",
              readOnly: true,
            }),
            defineField({
              name: "selectedAt",
              title: "Selected at",
              type: "datetime",
              readOnly: true,
            }),
            defineField({
              name: "image",
              title: "Photograph",
              type: "image",
              readOnly: true,
              description:
                "Reference to the original Sanity image asset in this gallery.",
            }),
          ],
          preview: {
            select: {
              media: "image",
              title: "categoryName",
              subtitle: "selectedAt",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "eventDate",
      title: "Event or photoshoot date",
      type: "date",
      group: "details",
      options: { dateFormat: "MMMM D, YYYY" },
    }),
    defineField({
      name: "allowImageDownloads",
      title: "Allow image downloads",
      type: "boolean",
      group: "access",
      description: "Show download buttons for individual images.",
      initialValue: false,
    }),
    defineField({
      name: "allowZipDownloads",
      title: "Allow ZIP download",
      type: "boolean",
      group: "access",
      description:
        "Show a button that downloads all gallery images as a ZIP file.",
      initialValue: false,
    }),
    defineField({
      name: "expiryDate",
      title: "Gallery expiry date",
      type: "datetime",
      group: "access",
      description:
        "After this date and time, the gallery code will no longer grant access.",
    }),
    defineField({
      name: "status",
      title: "Gallery status",
      type: "string",
      group: "access",
      description:
        "Set to Published before sharing the access code. Draft and archived galleries cannot be opened by clients.",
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
        subtitle: [subtitle, label].filter(Boolean).join(" · "),
        media,
      };
    },
  },
});
