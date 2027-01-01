"use client";

import React, { useState } from "react";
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

function extractTableData(children: React.ReactNode): {
  headers: React.ReactNode[];
  rows: React.ReactNode[][];
} | null {
  const sections = React.Children.toArray(children);
  const headers: React.ReactNode[] = [];
  const rows: React.ReactNode[][] = [];

  for (const section of sections) {
    if (!React.isValidElement<{ children?: React.ReactNode }>(section)) continue;
    const tag = typeof section.type === "string" ? section.type : "";
    const trList = React.Children.toArray(section.props.children);

    if (tag === "thead") {
      for (const tr of trList) {
        if (!React.isValidElement<{ children?: React.ReactNode }>(tr)) continue;
        const cells = React.Children.toArray(tr.props.children);
        for (const cell of cells) {
          if (React.isValidElement<{ children?: React.ReactNode }>(cell)) {
            headers.push(cell.props.children);
          }
        }
      }
    } else if (tag === "tbody") {
      for (const tr of trList) {
        if (!React.isValidElement<{ children?: React.ReactNode }>(tr)) continue;
        const rowCells: React.ReactNode[] = [];
        const cells = React.Children.toArray(tr.props.children);
        for (const cell of cells) {
          if (React.isValidElement<{ children?: React.ReactNode }>(cell)) {
            rowCells.push(cell.props.children);
          }
        }
        if (rowCells.length > 0) rows.push(rowCells);
      }
    }
  }

  if (headers.length === 0 || rows.length === 0) return null;
  return { headers, rows };
}

interface MdastNode {
  type: string;
  value?: string;
  children?: MdastNode[];
}

// CommonMark refuses to close **...** when punctuation (e.g. ) or %) directly precedes
// a Korean particle (e.g. **80%**를). This remark plugin converts any remaining unparsed
// **...** spans inside text nodes into real strong AST nodes.
function remarkKoreanBold() {
  return (tree: MdastNode) => {
    function walk(node: MdastNode) {
      if (!node.children || node.type === "code" || node.type === "inlineCode") {
        return;
      }
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (child.type === "text" && child.value && child.value.includes("**")) {
          const parts: MdastNode[] = [];
          const regex = /\*\*([^*\n]+?)\*\*/g;
          let lastIndex = 0;
          let match: RegExpExecArray | null;
          while ((match = regex.exec(child.value)) !== null) {
            if (match.index > lastIndex) {
              parts.push({
                type: "text",
                value: child.value.slice(lastIndex, match.index),
              });
            }
            parts.push({
              type: "strong",
              children: [{ type: "text", value: match[1] }],
            });
            lastIndex = regex.lastIndex;
          }
          if (parts.length > 0) {
            if (lastIndex < child.value.length) {
              parts.push({
                type: "text",
                value: child.value.slice(lastIndex),
              });
            }
            node.children.splice(i, 1, ...parts);
            i += parts.length - 1;
          }
        } else {
          walk(child);
        }
      }
    }
    walk(tree);
  };
}

function ResponsiveTable({ children }: { children: React.ReactNode }) {
  const parsed = extractTableData(children);

  if (!parsed) {
    return (
      <div className="my-8 overflow-x-auto rounded-sm border border-hairline bg-white">
        <table className="w-full border-collapse text-left text-[13.5px] leading-relaxed [&_tbody]:divide-y [&_tbody]:divide-hairline/70 [&_thead]:border-b [&_thead]:border-hairline [&_thead]:bg-paper [&_thead]:text-xs [&_thead]:font-semibold [&_thead]:text-ink">
          {children}
        </table>
      </div>
    );
  }

  const { headers, rows } = parsed;

  return (
    <div className="my-8">
      {/* Desktop: Classic multi-column financial table */}
      <div className="hidden overflow-x-auto rounded-sm border border-hairline bg-white md:block">
        <table className="w-full border-collapse text-left text-[13.5px] leading-relaxed [&_tbody]:divide-y [&_tbody]:divide-hairline/70 [&_thead]:border-b [&_thead]:border-hairline [&_thead]:bg-paper [&_thead]:text-xs [&_thead]:font-semibold [&_thead]:text-ink">
          {children}
        </table>
      </div>

      {/* Mobile: Stacked editorial cards (zero horizontal drag) */}
      <div className="space-y-3 md:hidden" aria-hidden="true">
        {rows.map((cells, rowIdx) => (
          <div
            key={rowIdx}
            className="rounded-sm border border-hairline bg-white p-4"
          >
            {/* First column as card header */}
            <div className="border-b border-hairline pb-2.5">
              <p className="text-[11px] font-medium text-muted">
                {headers[0]}
              </p>
              <div className="mt-0.5 text-[15px] font-bold leading-snug text-ink tabular-nums">
                {cells[0]}
              </div>
            </div>

            {/* Remaining columns stacked vertically */}
            <dl className="mt-3 space-y-2.5">
              {cells.slice(1).map((cell, colIdx) => (
                <div key={colIdx} className="space-y-0.5">
                  <dt className="text-[11px] font-semibold text-accent">
                    {headers[colIdx + 1] ?? ""}
                  </dt>
                  <dd className="text-[13.5px] leading-relaxed text-ink/90 tabular-nums">
                    {cell}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MarkdownRenderer({ content, slug }: MarkdownRendererProps) {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(
    null
  );

  return (
    <>
      <article className="pincet-prose max-w-[720px] text-[16px] leading-[1.85] text-ink/90">
        <ReactMarkdown
          remarkPlugins={[[remarkGfm, { singleTilde: false }], remarkKoreanBold]}
          rehypePlugins={[rehypeSlug]}
          components={{
            h2: ({ children, ...props }) => (
              <h2
                {...props}
                className="mb-4 mt-14 scroll-mt-24 border-b border-hairline pb-2.5 text-xl font-bold tracking-tight text-ink sm:text-2xl"
              >
                {children}
              </h2>
            ),
            h3: ({ children, ...props }) => (
              <h3
                {...props}
                className="mb-3 mt-10 scroll-mt-24 text-lg font-bold tracking-tight text-ink sm:text-[19px]"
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
              <ResponsiveTable>{children}</ResponsiveTable>
            ),
            th: ({ children }) => (
              <th className="px-4 py-3 font-semibold text-ink">{children}</th>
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
                      decoding="async"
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
