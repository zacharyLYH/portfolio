import type { ReactNode } from "react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { ExternalLink } from "./ExternalLink";

const prismTheme: PrismTheme = {
  plain: { color: "#f0f0f0" },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: "#6a9955" } },
    { types: ["punctuation"], style: { color: "#f0f0f0" } },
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

const linkableTokenPattern =
  /(https?:\/\/[^\s"'`<>]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;

function renderLinkedTokens(tokenText: string): ReactNode[] {
  const textParts = tokenText.split(linkableTokenPattern);
  return textParts.map((textPart, partIndex) =>
    partIndex % 2 === 1 ? (
      <ExternalLink
        key={partIndex}
        linkHref={textPart.startsWith("http") ? textPart : `mailto:${textPart}`}
        linkContent={textPart}
        className="text-brand underline-offset-2 hover:underline"
      />
    ) : (
      textPart
    ),
  );
}

export default function Code({
  sourceCode,
  prismLanguageName,
}: {
  sourceCode: string;
  prismLanguageName: string;
}) {
  return (
    <Highlight
      theme={prismTheme}
      code={sourceCode.replace(/\n$/, "")}
      language={prismLanguageName}
    >
      {({ tokens, getLineProps, getTokenProps }) => (
        <pre
          data-highlighted={prismLanguageName}
          className="scroll-area min-h-0 w-full flex-1 overflow-auto py-1.5 font-mono text-[14px] leading-[19px]"
        >
          {tokens.map((lineTokens, lineIndex) => (
            <div
              key={lineIndex}
              {...getLineProps({ line: lineTokens })}
              className="table-row"
            >
              <span className="table-cell w-8 pr-3 text-right text-[#8b949e] select-none">
                {lineIndex + 1}
              </span>
              <span className="table-cell break-words whitespace-pre-wrap">
                {lineTokens.map((prismToken, tokenIndex) => {
                  const { children, ...tokenProps } = getTokenProps({
                    token: prismToken,
                  });
                  return (
                    <span key={tokenIndex} {...tokenProps}>
                      {renderLinkedTokens(children)}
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
