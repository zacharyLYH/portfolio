import { Fragment, type ReactNode } from "react";
import { ExternalLink } from "./ExternalLink";

const inlinePattern =
  /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)<>]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;

function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let index = 0;
  let match: RegExpExecArray | null;

  while ((match = inlinePattern.exec(text))) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }

    const token = match[0];
    const key = `inline-${index++}`;

    if (token.startsWith("http") || /^[\w.+-]+@/.test(token)) {
      nodes.push(
        <ExternalLink
          key={key}
          href={token.startsWith("http") ? token : `mailto:${token}`}
        >
          {token}
        </ExternalLink>,
      );
    } else if (token.startsWith("**")) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("[")) {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      nodes.push(
        <ExternalLink key={key} href={link?.[2] ?? "#"}>
          {link?.[1] ?? token}
        </ExternalLink>,
      );
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }

    last = match.index + token.length;
  }

  if (last < text.length) {
    nodes.push(text.slice(last));
  }

  return nodes;
}

function blocks(source: string): ReactNode[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const nodes: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      nodes.push(
        <pre key={`code-${key++}`}>
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      const Tag = `h${heading[1].length}` as "h1";
      nodes.push(<Tag key={`h-${key++}`}>{inline(heading[2])}</Tag>);
      i += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      nodes.push(<hr key={`hr-${key++}`} />);
      i += 1;
      continue;
    }

    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) {
        quote.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      nodes.push(
        <blockquote key={`quote-${key++}`}>
          <p>{inline(quote.join(" "))}</p>
        </blockquote>,
      );
      continue;
    }

    const unordered = /^[-*]\s+/.test(line);
    const ordered = /^\d+\.\s+/.test(line);
    if (unordered || ordered) {
      const items: string[] = [];
      const pattern = unordered ? /^[-*]\s+/ : /^\d+\.\s+/;
      while (i < lines.length && pattern.test(lines[i])) {
        items.push(lines[i].replace(pattern, ""));
        i += 1;
      }
      const List = unordered ? "ul" : "ol";
      nodes.push(
        <List key={`list-${key++}`}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{inline(item)}</li>
          ))}
        </List>,
      );
      continue;
    }

    const paragraph: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6})\s|^```|^>|^[-*]\s|^\d+\.\s|^(-{3,}|\*{3,})$/.test(
        lines[i],
      )
    ) {
      paragraph.push(lines[i]);
      i += 1;
    }
    nodes.push(
      <p key={`p-${key++}`}>{inline(paragraph.join(" "))}</p>,
    );
  }

  return nodes;
}

export function Markdown({ source }: { source: string }) {
  return (
    <div className="markdown scroll-area h-full overflow-auto">
      {blocks(source).map((node, index) => (
        <Fragment key={index}>{node}</Fragment>
      ))}
    </div>
  );
}
