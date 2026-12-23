import { defineConfig, defineSingleton } from "sanity";
import { structureTool } from "sanity/structure";
import { SANITY_DATASET, SANITY_PROJECT_ID } from "../lib/sanity/env";
import { schemaTypes } from "./schemaTypes";
import { newDocumentOptions, structure } from "./structure";

export default defineConfig({
  name: "oluworld",
  title: "Oluworld Photography",
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  basePath: "/studio",
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
  },
  newDocumentOptions,
  singletons: [
    defineSingleton({ documentId: "siteSettings", schemaType: "siteSettings" }),
    defineSingleton({ documentId: "homePage", schemaType: "homePage" }),
    defineSingleton({ documentId: "aboutPage", schemaType: "aboutPage" }),
    defineSingleton({
      documentId: "pricePackagePage",
      schemaType: "pricePackagePage",
    }),
  ],
});
