import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import {
  metadata as studioMetadata,
  NextStudioLayout,
  viewport as studioViewport,
} from "next-sanity/studio";

export const dynamic = "force-static";
export const metadata: Metadata = studioMetadata;
export const viewport: Viewport = studioViewport;

export default function StudioLayout({ children }: { children: ReactNode }) {
  return <NextStudioLayout>{children}</NextStudioLayout>;
}
