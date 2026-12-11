import { FileIcon, FileText } from "lucide-react";
import jsonIcon from "@/assets/icons/json.svg";
import markdownIcon from "@/assets/icons/markdown.svg";
import pythonIcon from "@/assets/icons/python.svg";
import typescriptIcon from "@/assets/icons/typescript.svg";
import { extensionOf } from "@/lib/file-type";
import { cn } from "@/lib/utils";

const iconSourceByExtension: Record<string, string> = {
  ts: typescriptIcon,
  tsx: typescriptIcon,
  json: jsonIcon,
  py: pythonIcon,
  md: markdownIcon,
};

export function FileTypeIcon({
  filePath,
  className,
}: {
  filePath: string;
  className?: string;
}) {
  const fileExtension = extensionOf(filePath);
  const iconSource = iconSourceByExtension[fileExtension];

  if (fileExtension === "pdf") {
    return (
      <FileText
        aria-hidden="true"
        className={cn("size-4 shrink-0 text-[#f85149]", className)}
      />
    );
  }

  if (!iconSource) {
    return <FileIcon aria-hidden="true" className={cn("size-4", className)} />;
  }

  return (
    <img
      src={iconSource}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn("size-4 shrink-0", className)}
    />
  );
}
