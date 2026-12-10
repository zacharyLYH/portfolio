import type { ReactNode } from "react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { ExternalLink } from "./ExternalLink";

const theme: PrismTheme = {
  plain: { color: "#cccccc" },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: "#6a9955" } },
    { types: ["punctuation"], style: { color: "#cccccc" } },
    { types: ["property", "tag", "symbol", "deleted"], style: { color: "#9cdcfe" } },
    { types: ["boolean", "number"], style: { color: "#b5cea8" } },
    {
      types: ["selector", "attr-name", "string", "char", "builtin", "inserted"],
      style: { color: "#ce9178" },
    },
    { types: ["operator", "entity", "url", "variable"], style: { color: "#d4d4d4" } },
    { types: ["atrule", "attr-value", "keyword"], style: { color: "#569cd6" } },
    { types: ["function", "class-name"], style: { color: "#dcdcaa" } },
    { types: ["regex", "important"], style: { color: "#d16969" } },
    { types: ["constant"], style: { color: "#4fc1ff" } },
    { types: ["type"], style: { color: "#4ec9b0" } },
    { types: ["italic"], style: { fontStyle: "italic" } },
  ],
};

const urlPattern = /(https?:\/\/[^\s"'`<>]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;

function linkify(text: string): ReactNode[] {
  const parts = text.split(urlPattern);
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <ExternalLink
        key={index}
        href={part.startsWith("http") ? part : `mailto:${part}`}
        className="text-[#4daafc] underline-offset-2 hover:underline"
      >
        {part}
      </ExternalLink>
    ) : (
      part
    ),
  );
}

export default function Code({
  code,
  language,
}: {
  code: string;
  language: string;
}) {
  return (
    <Highlight
      theme={theme}
      code={code.replace(/\n$/, "")}
      language={language}
    >
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre
          data-highlighted={language}
          className="scroll-area min-h-0 w-full flex-1 overflow-auto py-1.5 font-mono text-[14px] leading-[19px]"
        >
          {tokens.map((line, lineIndex) => (
            <div key={lineIndex} {...getLineProps({ line })} className="table-row">
              <span className="table-cell w-8 pr-3 text-right text-[#6e7681] select-none">
                {lineIndex + 1}
              </span>
              <span className="table-cell break-words whitespace-pre-wrap">
                {line.map((token, tokenIndex) => {
                  const { children, ...props } = getTokenProps({ token });
                  return (
                    <span key={tokenIndex} {...props}>
                      {linkify(children)}
                    </span>
                  );
                })}
                {lineIndex === tokens.length - 1 ? (
                  <span className="editor-cursor" aria-hidden="true" />
                ) : null}
              </span>
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}
