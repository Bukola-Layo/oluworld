"use client";

import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MobileLiquidMenu } from "@/components/ui/mobile-liquid-menu";
import {
  NavBar,
  type NavIconProps,
  type NavItem,
} from "@/components/ui/tubelight-navbar";

function Icon({
  children,
  ...props
}: NavIconProps & { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={props.size ?? 24}
      height={props.size ?? 24}
      fill="none"
      stroke="currentColor"
      strokeWidth={props.strokeWidth ?? 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden={props["aria-hidden"]}
    >
      {children}
    </svg>
  );
}

function HomeIcon(props: NavIconProps) {
  return (
    <Icon {...props}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 22V12h6v10" />
    </Icon>
  );
}

function ImagesIcon(props: NavIconProps) {
  return (
    <Icon {...props}>
      <path d="M18 22H4a2 2 0 0 1-2-2V6" />
      <path d="m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18" />
      <circle cx="12" cy="8" r="2" />
      <rect width="16" height="16" x="6" y="2" rx="2" />
    </Icon>
  );
}

function UserIcon(props: NavIconProps) {
  return (
    <Icon {...props}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Icon>
  );
}

function SparklesIcon(props: NavIconProps) {
  return (
    <Icon {...props}>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
      <path d="M4 17v2" />
      <path d="M5 18H3" />
    </Icon>
  );
}

function PriceIcon(props: NavIconProps) {
  return (
    <Icon {...props}>
      <path d="M20.6 13.6 13.6 20.6a2 2 0 0 1-2.8 0L3.4 13.2a2 2 0 0 1-.6-1.4V4a1 1 0 0 1 1-1h7.8a2 2 0 0 1 1.4.6l7.6 7.6a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </Icon>
  );
}

function MailIcon(props: NavIconProps) {
  return (
    <Icon {...props}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </Icon>
  );
}

function CalendarIcon(props: NavIconProps) {
  return (
    <Icon {...props}>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </Icon>
  );
}

function GalleryLockIcon(props: NavIconProps) {
  return (
    <Icon {...props}>
      <rect width="18" height="11" x="3" y="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      <path d="M12 16v2" />
    </Icon>
  );
}

export type ServiceLink = {
  title?: string | null;
  slug?: string | null;
  summary?: string | null;
  imageUrl?: string | null;
};

export function PrimaryNav({
  services,
  categorySlugs,
}: {
  services?: ServiceLink[];
  categorySlugs?: string[];
}) {
  const categorySet = new Set(categorySlugs ?? []);
  const serviceItems = (services ?? []).flatMap((service) => {
    if (!service.title || !service.slug) return [];
    const url = categorySet.has(service.slug)
      ? `/portfolio?category=${encodeURIComponent(service.slug)}`
      : `/services/${service.slug}`;
    return [
      {
        name: service.title,
        url,
        description: service.summary,
        image: service.imageUrl,
      },
    ];
  });

  const navItems: NavItem[] = [
    { name: "Home", url: "/", icon: HomeIcon },
    { name: "Portfolio", url: "/portfolio", icon: ImagesIcon },
    { name: "About", url: "/about", icon: UserIcon },
    {
      name: "Services",
      url: "/services",
      icon: SparklesIcon,
      items: serviceItems,
    },
    { name: "Price Package", url: "/price-package", icon: PriceIcon },
    { name: "Client Gallery", url: "/client-gallery", icon: GalleryLockIcon },
    { name: "Contact", url: "/contact", icon: MailIcon },
    { name: "Book a Session", url: "/book-a-session", icon: CalendarIcon, cta: true },
  ];

  const mobileItems = navItems.map((item) => ({
    name: item.name,
    url: item.url,
    cta: item.cta,
  }));

  return (
    <>
      <div className="hidden md:block">
        <NavBar items={navItems} extra={<ThemeToggle />} />
      </div>
      <MobileLiquidMenu items={mobileItems} extra={<ThemeToggle />} />
    </>
  );
}
