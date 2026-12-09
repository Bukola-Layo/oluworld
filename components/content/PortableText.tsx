import { PortableText } from "@portabletext/react";
import type { PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import { cn } from "@/lib/utils/cn";

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="text-stone mt-5 text-base leading-relaxed">{children}</p>
    ),
    h2: ({ children }) => (
      <h2 className="font-display mt-12 text-3xl leading-tight tracking-tight">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="font-display mt-10 text-2xl leading-tight tracking-tight">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-ash font-display mt-8 border-l pl-5 text-2xl leading-snug">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="text-stone mt-5 list-disc space-y-2 pl-5">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="text-stone mt-5 list-decimal space-y-2 pl-5">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="leading-relaxed">{children}</li>,
    number: ({ children }) => <li className="leading-relaxed">{children}</li>,
  },
  marks: {
    strong: ({ children }) => (
      <strong className="text-fg font-semibold">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    link: ({ children, value }) => {
      const href = value?.href;
      if (!href) return <>{children}</>;
      const isHttp = /^https?:\/\//.test(href);

      return (
        <a
          href={href}
          target={isHttp ? "_blank" : undefined}
          rel={isHttp ? "noreferrer" : undefined}
          className="decoration-ash hover:decoration-accent underline underline-offset-4"
        >
          {children}
        </a>
      );
    },
  },
};

type PortableTextContentProps = {
  value?: PortableTextBlock[] | null;
  className?: string;
};

export function PortableTextContent({
  value,
  className,
}: PortableTextContentProps) {
  if (!value || value.length === 0) return null;

  return (
    <div className={cn("[&>*:first-child]:mt-0", className)}>
      <PortableText value={value} components={components} />
    </div>
  );
}
