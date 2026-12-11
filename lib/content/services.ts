import type { Service } from "@/lib/sanity/types";

export const ADDITIONAL_SERVICES: Service[] = [
  {
    _id: "static-service-cinematography",
    title: "Cinematography",
    slug: "cinematography",
    summary:
      "Cinematic films and motion coverage that bring the feeling of your story to life, from the quiet details to the moments in motion.",
    visible: true,
    order: 7,
  },
  {
    _id: "static-service-360-booth-experience",
    title: "360 Booth Experience",
    slug: "360-booth-experience",
    summary:
      "An immersive 360° video booth that captures your guests from every angle, adding energy and a shareable keepsake to your event.",
    visible: true,
    order: 8,
  },
  {
    _id: "static-service-content-creation",
    title: "Content Creation",
    slug: "content-creation",
    summary:
      "Scroll-stopping photo and video content for your brand and social channels, planned and produced with a consistent visual voice.",
    visible: true,
    order: 9,
  },
  {
    _id: "static-service-retouching",
    title: "Retouching",
    slug: "retouching",
    summary:
      "Professional retouching and finishing that keeps every image looking natural, polished, and ready to share or print.",
    visible: true,
    order: 10,
  },
];
