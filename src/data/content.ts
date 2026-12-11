const rawContent = import.meta.glob("../content/**/*.{md,json,ts,py}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export const files: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(rawContent).map(([path, content]) => [
      path.replace("../content/", ""),
      content,
    ]),
  ),
  "resume.pdf": "",
};

export const contentPaths = Object.keys(files);
