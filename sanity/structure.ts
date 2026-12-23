import type { NewDocumentOptionsResolver } from "sanity";
import type { StructureResolver } from "sanity/structure";

const singletonTypes = new Set([
  "siteSettings",
  "homePage",
  "aboutPage",
  "pricePackagePage",
]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Oluworld")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(
          S.document().schemaType("siteSettings").documentId("siteSettings"),
        ),
      S.listItem()
        .title("Homepage")
        .id("homePage")
        .child(S.document().schemaType("homePage").documentId("homePage")),
      S.listItem()
        .title("About page")
        .id("aboutPage")
        .child(S.document().schemaType("aboutPage").documentId("aboutPage")),
      S.listItem()
        .title("Price package page")
        .id("pricePackagePage")
        .child(
          S.document().schemaType("pricePackagePage").documentId("pricePackagePage"),
        ),
      S.divider(),
      S.documentTypeListItem("project").title("Projects"),
      S.documentTypeListItem("category").title("Portfolio categories"),
      S.documentTypeListItem("service").title("Services"),
      S.documentTypeListItem("clientGallery").title("Client galleries"),
      S.documentTypeListItem("testimonial").title("Testimonials"),
      S.documentTypeListItem("client").title("Clients"),
      S.documentTypeListItem("article").title("Journal"),
    ]);

export const newDocumentOptions: NewDocumentOptionsResolver = (previous) =>
  previous.filter((template) => !singletonTypes.has(template.templateId));
