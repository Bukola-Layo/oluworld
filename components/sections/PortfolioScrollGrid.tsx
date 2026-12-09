import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { SanityImage } from "@/components/media/SanityImage";
import type { SanityImage as SanityImageType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

export type PortfolioScrollGridImage = {
  key: string;
  image: SanityImageType;
  alt: string;
  href?: string;
};

type PortfolioScrollGridProps = {
  title: ReactNode;
  description?: ReactNode;
  images: PortfolioScrollGridImage[];
  rows?: number;
  className?: string;
};

const COLUMNS = 5;
const CENTER = 2;
const COL = 26.98;
const ROW = 32.23;
const BOX_W = 22;
const BOX_H = 21.24;
const TITLE = 5.63;

const u = (n: number) => `calc(var(--u) * ${n})`;
const PHASE = `mod(50vh - ${u(ROW / 2)}, ${u(ROW)})`;

export function PortfolioScrollGrid({
  title,
  description,
  images,
  rows = 4,
  className,
}: PortfolioScrollGridProps) {
  if (images.length === 0) return null;

  return (
    <section
      className={cn(
        "bg-paper text-fg relative w-full overflow-clip",
        className,
      )}
      style={
        {
          containerType: "inline-size",
          "--u": "max(1cqw, 5.5px)",
        } as CSSProperties
      }
    >
      <div className="absolute inset-0">
        <div className="sticky top-0 flex h-screen items-center justify-center px-4">
          <div className="max-w-[90vw] text-center">
            <h2
              className="font-display leading-none tracking-tight text-balance"
              style={{ fontSize: u(TITLE) }}
            >
              {title}
            </h2>
            {description ? (
              <p className="text-stone mx-auto mt-6 max-w-md text-sm leading-relaxed">
                {description}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div
        className="relative flex justify-center"
        style={{ marginTop: `calc(${PHASE} - ${u(ROW)})` }}
      >
        {Array.from({ length: COLUMNS }, (_, column) => (
          <div
            key={column}
            className="shrink-0"
            style={{
              width: u(COL),
              transform:
                column === CENTER
                  ? `translateY(calc(50vh - ${PHASE} + ${u(ROW * 1.5)}))`
                  : column % 2
                    ? `translateY(${u(ROW / 2)})`
                    : undefined,
            }}
          >
            {Array.from({ length: rows }, (_, row) => {
              const image =
                images[
                  (row + column * 4 + (column === CENTER ? 3 : 0)) %
                    images.length
                ];

              return (
                <div
                  key={row}
                  className="flex items-center justify-center"
                  style={{ height: u(ROW) }}
                >
                  {image ? (
                    <div
                      className="relative"
                      style={{ width: u(BOX_W), height: u(BOX_H) }}
                    >
                      {image.href ? (
                        <Link
                          href={image.href}
                          aria-label={`View ${image.alt}`}
                          className="relative block h-full w-full"
                        >
                          <SanityImage
                            image={image.image}
                            alt={image.alt}
                            sizes="(min-width: 768px) 22vw, 55vw"
                            fill
                            fit="contain"
                          />
                        </Link>
                      ) : (
                        <SanityImage
                          image={image.image}
                          alt={image.alt}
                          sizes="(min-width: 768px) 22vw, 55vw"
                          fill
                          fit="contain"
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}
