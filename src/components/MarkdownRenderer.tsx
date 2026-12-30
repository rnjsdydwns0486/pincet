"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { X, ZoomIn } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
  slug: string;
}

function resolveChartSrc(src: string | Blob | undefined, slug: string): string {
  if (!src || typeof src !== "string") return "";
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/")) {
    return src;
  }
  const rawFilename = src.split("/").pop() || src;
  let decoded = rawFilename;
  try {
    decoded = decodeURIComponent(rawFilename);
  } catch {
    decoded = rawFilename;
  }
  return `/reports/${slug}/${encodeURIComponent(decoded)}`;
}

export function MarkdownRenderer({ content, slug }: MarkdownRendererProps) {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(
    null
  );

  return (
    <>
      <article className="pincet-prose max-w-none text-[16px] leading-[1.85] text-ink/90">
        <ReactMarkdown
          remarkPlugins={[[remarkGfm, { singleTilde: false }]]}
          rehypePlugins={[rehypeSlug]}
          components={{
            h2: ({ children, ...props }) => (
              <h2
                {...props}
                className="mb-4 mt-14 border-b border-hairline pb-2.5 text-xl font-bold tracking-tight text-ink sm:text-2xl"
              >
                {children}
              </h2>
            ),
            h3: ({ children, ...props }) => (
              <h3
                {...props}
                className="mb-3 mt-10 text-lg font-bold tracking-tight text-ink sm:text-[19px]"
              >
                {children}
              </h3>
            ),
            p: ({ children }) => (
              <p className="my-5 leading-[1.85] text-ink/90">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="my-5 list-disc space-y-2 pl-5 text-ink/90">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="my-5 list-decimal space-y-2 pl-5 text-ink/90">
                {children}
              </ol>
            ),
            li: ({ children }) => (
              <li className="leading-[1.8]">{children}</li>
            ),
            blockquote: ({ children }) => (
              <blockquote className="my-7 border-l-2 border-accent bg-accent-soft/45 px-5 py-4 text-[14.5px] leading-[1.75] text-ink/85">
                {children}
              </blockquote>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="border-b border-accent/35 font-medium text-accent transition-colors hover:border-accent"
              >
                {children}
              </a>
            ),
            hr: () => <hr className="my-12 border-hairline" />,
            table: ({ children }) => (
              <div className="my-8 overflow-x-auto rounded-sm border border-hairline bg-white">
                <table className="w-full min-w-[540px] border-collapse text-left text-[13.5px] leading-relaxed">
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => (
              <thead className="border-b border-hairline bg-paper text-xs font-semibold text-ink">
                {children}
              </thead>
            ),
            th: ({ children }) => (
              <th className="px-4 py-3 font-semibold text-ink">{children}</th>
            ),
            tbody: ({ children }) => (
              <tbody className="divide-y divide-hairline/70">{children}</tbody>
            ),
            td: ({ children }) => (
              <td className="px-4 py-3 align-top text-ink/85 tabular-nums">
                {children}
              </td>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold text-ink">{children}</strong>
            ),
            img: ({ src, alt }) => {
              const resolved = resolveChartSrc(src, slug);
              const caption = alt || "";
              return (
                <figure className="my-9 rounded-sm border border-hairline bg-white p-3 sm:p-4">
                  <button
                    type="button"
                    onClick={() => setLightbox({ src: resolved, alt: caption })}
                    className="group relative block w-full overflow-hidden rounded-sm text-left"
                  >
                    <img
                      src={resolved}
                      alt={caption}
                      className="h-auto w-full object-contain"
                      loading="lazy"
                    />
                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-sm bg-ink/80 px-2 py-1 text-[11px] font-medium text-paper opacity-0 transition-opacity group-hover:opacity-100">
                      <ZoomIn className="h-3 w-3" />
                      확대
                    </span>
                  </button>
                  {caption && (
                    <figcaption className="mt-3 border-t border-hairline/70 pt-2.5 text-xs leading-relaxed text-muted">
                      {caption}
                    </figcaption>
                  )}
                </figure>
              );
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </article>

      {/* Lightbox modal for high-res charts */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-5xl overflow-auto rounded-sm bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="닫기"
              className="absolute right-3 top-3 rounded-sm bg-ink/90 p-1.5 text-paper hover:bg-accent"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightbox.src}
              alt={lightbox.alt}
              className="max-h-[78vh] w-full object-contain"
            />
            {lightbox.alt && (
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {lightbox.alt}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
