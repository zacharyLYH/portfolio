export interface FileNode {
  kind: "file";
  name: string;
  path: string;
}

export interface FolderNode {
  kind: "folder";
  name: string;
  path: string;
  children: TreeNode[];
}

export type TreeNode = FileNode | FolderNode;

export interface Profile {
  name: string;
  role: string;
  tagline: string;
  intro: string;
  introHighlight: string;
  location: string;
}

export const profile: Profile = {
  name: "Zachary Lee",
  role: "Senior Software Engineer",
  tagline: "Fast interfaces, honest copy, tools that get out of the way.",
  intro:
    "I build thoughtful web products and care about the boring parts: performance, accessibility, and code that the next person can read.",
  introHighlight: "thoughtful web products",
  location: "Singapore · remote friendly",
};

const contentPaths = [
  "README.md",
  "about.md",
  "social.ts",
  "education/bsc-computer-science.md",
  "education/self-directed.md",
  "experience/acme-senior.md",
  "experience/indie-engineer.md",
  "projects/atlas-dashboard.md",
  "projects/pulse-cli.md",
  "scripts/health_check.py",
  "scripts/welcome.ts",
  "skills.json",
];

function byPath(a: string, b: string): number {
  if (a === "README.md") return -1;
  if (b === "README.md") return 1;
  return a.localeCompare(b);
}

export function buildTree(paths: string[]): TreeNode[] {
  const root: TreeNode[] = [];

  for (const path of [...paths].sort(byPath)) {
    const parts = path.split("/");
    let level = root;
    let current = "";

    for (const [index, part] of parts.entries()) {
      current = current ? `${current}/${part}` : part;

      if (index === parts.length - 1) {
        level.push({ kind: "file", name: part, path: current });
        break;
      }

      let folder = level.find(
        (node): node is FolderNode =>
          node.kind === "folder" && node.name === part,
      );

      if (!folder) {
        folder = { kind: "folder", name: part, path: current, children: [] };
        level.push(folder);
      }

      level = folder.children;
    }
  }

  return root;
}

export const tree = buildTree(contentPaths);

export interface QuickAction {
  label: string;
  description: string;
  path: string;
}

export const quickActions: QuickAction[] = [
  {
    label: "View projects",
    description: "Two case studies",
    path: "projects/atlas-dashboard.md",
  },
  {
    label: "Read about me",
    description: "Background and focus",
    path: "about.md",
  },
  {
    label: "Social",
    description: "Email and GitHub",
    path: "social.ts",
  },
];

export const recentPaths = [
  "projects/atlas-dashboard.md",
  "experience/acme-senior.md",
  "skills.json",
];
