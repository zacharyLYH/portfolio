import type { ReactNode } from "react";
import { ExternalLink } from "./ExternalLink";

const inlineMarkdownPattern =
  /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)<>]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;
const headingLinePattern = /^(#{1,6})\s+(.*)$/;
const horizontalRulePattern = /^(-{3,}|\*{3,})$/;
const unorderedListItemPattern = /^[-*]\s+/;
const orderedListItemPattern = /^\d+\.\s+/;
const blockStartPattern =
  /^(#{1,6})\s|^```|^>|^[-*]\s|^\d+\.\s|^(-{3,}|\*{3,})$/;

function renderInlineMarkdown(inlineText: string): ReactNode[] {
  inlineMarkdownPattern.lastIndex = 0;
  const inlineNodes: ReactNode[] = [];
  let consumedUntilIndex = 0;
  let inlineKeyIndex = 0;
  let inlineMatch: RegExpExecArray | null;

  while ((inlineMatch = inlineMarkdownPattern.exec(inlineText))) {
    if (inlineMatch.index > consumedUntilIndex) {
      inlineNodes.push(
        inlineText.slice(consumedUntilIndex, inlineMatch.index),
      );
    }

    const matchedToken = inlineMatch[0];
    const inlineKey = `inline-${inlineKeyIndex++}`;

    if (matchedToken.startsWith("http") || /^[\w.+-]+@/.test(matchedToken)) {
      inlineNodes.push(
        <ExternalLink
          key={inlineKey}
          linkHref={
            matchedToken.startsWith("http")
              ? matchedToken
              : `mailto:${matchedToken}`
          }
          linkContent={matchedToken}
        />,
      );
    } else if (matchedToken.startsWith("**")) {
      inlineNodes.push(
        <strong key={inlineKey}>{matchedToken.slice(2, -2)}</strong>,
      );
    } else if (matchedToken.startsWith("`")) {
      inlineNodes.push(
        <code key={inlineKey}>{matchedToken.slice(1, -1)}</code>,
      );
    } else if (matchedToken.startsWith("[")) {
      const markdownLinkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(
        matchedToken,
      );
      inlineNodes.push(
        <ExternalLink
          key={inlineKey}
          linkHref={markdownLinkMatch?.[2] ?? "#"}
          linkContent={markdownLinkMatch?.[1] ?? matchedToken}
        />,
      );
    } else {
      inlineNodes.push(
        <em key={inlineKey}>{matchedToken.slice(1, -1)}</em>,
      );
    }

    consumedUntilIndex = inlineMatch.index + matchedToken.length;
  }

  if (consumedUntilIndex < inlineText.length) {
    inlineNodes.push(inlineText.slice(consumedUntilIndex));
  }

  return inlineNodes;
}

function parseMarkdownBlocks(markdownSource: string): ReactNode[] {
  const sourceLines = markdownSource.replace(/\r\n/g, "\n").split("\n");
  const blockNodes: ReactNode[] = [];
  let lineCursor = 0;
  let blockKeyIndex = 0;

  while (lineCursor < sourceLines.length) {
    const currentLine = sourceLines[lineCursor];

    if (!currentLine.trim()) {
      lineCursor += 1;
      continue;
    }

    if (currentLine.startsWith("```")) {
      const fencedCodeLines: string[] = [];
      lineCursor += 1;
      while (
        lineCursor < sourceLines.length &&
        !sourceLines[lineCursor].startsWith("```")
      ) {
        fencedCodeLines.push(sourceLines[lineCursor]);
        lineCursor += 1;
      }
      lineCursor += 1;
      blockNodes.push(
        <pre key={`code-${blockKeyIndex++}`}>
          <code>{fencedCodeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const headingMatch = headingLinePattern.exec(currentLine);
    if (headingMatch) {
      const HeadingTag = `h${headingMatch[1].length}` as "h1";
      blockNodes.push(
        <HeadingTag key={`h-${blockKeyIndex++}`}>
          {renderInlineMarkdown(headingMatch[2])}
        </HeadingTag>,
      );
      lineCursor += 1;
      continue;
    }

    if (horizontalRulePattern.test(currentLine.trim())) {
      blockNodes.push(<hr key={`hr-${blockKeyIndex++}`} />);
      lineCursor += 1;
      continue;
    }

    if (currentLine.startsWith(">")) {
      const quoteLines: string[] = [];
      while (
        lineCursor < sourceLines.length &&
        sourceLines[lineCursor].startsWith(">")
      ) {
        quoteLines.push(sourceLines[lineCursor].replace(/^>\s?/, ""));
        lineCursor += 1;
      }
      blockNodes.push(
        <blockquote key={`quote-${blockKeyIndex++}`}>
          <p>{renderInlineMarkdown(quoteLines.join(" "))}</p>
        </blockquote>,
      );
      continue;
    }

    const isUnorderedList = unorderedListItemPattern.test(currentLine);
    const isOrderedList = orderedListItemPattern.test(currentLine);
    if (isUnorderedList || isOrderedList) {
      const listItems: string[] = [];
      const listItemPattern = isUnorderedList
        ? unorderedListItemPattern
        : orderedListItemPattern;
      while (
        lineCursor < sourceLines.length &&
        listItemPattern.test(sourceLines[lineCursor])
      ) {
        listItems.push(sourceLines[lineCursor].replace(listItemPattern, ""));
        lineCursor += 1;
      }
      const ListTag = isUnorderedList ? "ul" : "ol";
      blockNodes.push(
        <ListTag key={`list-${blockKeyIndex++}`}>
          {listItems.map((listItem, listItemIndex) => (
            <li key={listItemIndex}>{renderInlineMarkdown(listItem)}</li>
          ))}
        </ListTag>,
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      lineCursor < sourceLines.length &&
      sourceLines[lineCursor].trim() &&
      !blockStartPattern.test(sourceLines[lineCursor])
    ) {
      paragraphLines.push(sourceLines[lineCursor]);
      lineCursor += 1;
    }
    blockNodes.push(
      <p key={`p-${blockKeyIndex++}`}>
        {renderInlineMarkdown(paragraphLines.join(" "))}
      </p>,
    );
  }

  return blockNodes;
}

export function Markdown({ markdownSource }: { markdownSource: string }) {
  return (
    <div className="markdown scroll-area h-full overflow-auto">
      {parseMarkdownBlocks(markdownSource)}
    </div>
  );
}
