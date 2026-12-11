import { FileIcon, FileText } from "lucide-react";
import jsonIcon from "@/assets/icons/json.svg";
import markdownIcon from "@/assets/icons/markdown.svg";
import pythonIcon from "@/assets/icons/python.svg";
import typescriptIcon from "@/assets/icons/typescript.svg";
import { cn } from "@/lib/utils";

const icons: Record<string, string> = {
  ts: typescriptIcon,
  tsx: typescriptIcon,
  json: jsonIcon,
  py: pythonIcon,
  md: markdownIcon,
};

export function FileTypeIcon({
  path,
  className,
}: {
  path: string;
  className?: string;
}) {
  const extension = path.split(".").pop() ?? "";
  const src = icons[extension];

  if (extension === "pdf") {
    return (
      <FileText
        aria-hidden="true"
        className={cn("size-4 shrink-0 text-[#f85149]", className)}
      />
    );
  }

  if (!src) {
    return <FileIcon aria-hidden="true" className={cn("size-4", className)} />;
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={cn("size-4 shrink-0", className)}
    />
  );
}
