import { Container } from "@/components/layout/Container";
import { VideoPlayer } from "@/components/media/VideoPlayer";
import { CtaLink } from "@/components/ui/CtaLink";
import type { Category, GalleryItem, Project } from "@/lib/sanity/types";
import { cn } from "@/lib/utils/cn";

type SessionsWithOluworldProps = {
  category?: Category | null;
  projects?: Project[] | null;
  className?: string;
};

function pickVideoItems(projects: Project[] | null | undefined): GalleryItem[] {
  return (projects ?? [])
    .flatMap((project) => project.gallery ?? [])
    .filter(
      (item) => item.mediaType === "video" && Boolean(item.video?.asset?.url),
    )
    .slice(0, 4);
}

export function SessionsWithOluworld({
  category,
  projects,
  className,
}: SessionsWithOluworldProps) {
  const videos = pickVideoItems(projects);
  if (videos.length === 0) return null;

  const sourceProject = projects?.[0];
  const title = category?.title ?? sourceProject?.title ?? "Sessions with Oluworld";
  const description =
    category?.description ??
    sourceProject?.summary ??
    "Intimate, unhurried sessions shaped around you, whether you are marking a milestone or simply documenting this season of life.";
  const categoryHref = category?.slug
    ? `/portfolio/${category.slug}`
    : sourceProject?.category?.slug && sourceProject.slug
      ? `/portfolio/${sourceProject.category.slug}/${sourceProject.slug}`
      : "/portfolio";

  return (
    <section
      aria-labelledby="sessions-with-oluworld-heading"
      className={cn("border-ash/60 border-t py-16 sm:py-24", className)}
    >
      <Container>
        <div className="mb-10 flex flex-col gap-6 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-gold flex items-center gap-3 text-[0.7rem] font-medium tracking-[0.3em] uppercase">
              <span aria-hidden="true" className="bg-gold/60 h-px w-8" />
              Book a session
            </p>
            <h2
              id="sessions-with-oluworld-heading"
              className="font-display mt-4 text-4xl leading-tight tracking-tight text-balance sm:text-5xl"
            >
              {title}
            </h2>
            <p className="text-stone mt-4 max-w-md text-sm leading-relaxed sm:text-base">
              {description}
            </p>
          </div>
          <div className="sm:ml-auto">
            <CtaLink href={categoryHref} variant="secondary">
              View all sessions
            </CtaLink>
          </div>
        </div>

        <div
          className={cn(
            "grid gap-x-5 gap-y-10 sm:grid-cols-2",
            videos.length >= 3 && "lg:grid-cols-3",
            videos.length === 4 && "lg:grid-cols-4",
          )}
        >
          {videos.map((item, index) => (
            <div
              key={item._key ?? `${item.video?.asset?._id ?? "video"}-${index}`}
              className={cn(index % 2 === 1 && "lg:mt-12")}
            >
              <div className="bg-ink relative aspect-[4/5] overflow-hidden">
                <VideoPlayer
                  video={item.video}
                  poster={item.poster}
                  caption={null}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                  fill
                  autoPlay
                  loop
                  muted
                  preload="auto"
                />
              </div>
              {item.caption ? (
                <p className="text-stone mt-3 text-sm leading-relaxed">
                  {item.caption}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
