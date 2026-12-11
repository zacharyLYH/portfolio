import { contentPaths } from "./content";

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
  role: "Senior Software Engineer at Grab",
  tagline: "Product-minded engineer building AI-native products.",
  intro:
    "I'm more of the guy who spots a common problem I or other people keep hitting, then goes and finds a technical solution for it. Turning ambiguous ideas into something that actually ships is the fun part for me.",
  introHighlight: "ambiguous ideas",
  location: "Kuala Lumpur, MY · remote friendly",
};

const pathOrder = [
  "README.md",
  "about.md",
  "experience/senior-software-engineer-grab.md",
  "experience/backend-software-engineer-grab.md",
  "experience/full-stack-software-engineer-accenture.md",
  "projects/burrow-ai.md",
  "projects/blurt.md",
  "projects/internet-use.md",
  "projects/point-n-tell-ui.md",
  "projects/localhost-ai.md",
  "community/radical-thinkers.md",
  "community/asb-aitkl-hackathon.md",
  "community/aws-certified.md",
  "community/google-workspace-hackathon.md",
  "skills.json",
  "social.ts",
  "resume.pdf",
];

function byPath(a: string, b: string): number {
  const position = (path: string) => {
    const index = pathOrder.indexOf(path);
    return index === -1 ? pathOrder.length : index;
  };
  const difference = position(a) - position(b);
  return difference !== 0 ? difference : a.localeCompare(b);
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
    description: "Check out what I do for fun",
    path: "projects/burrow-ai.md",
  },
  {
    label: "Read about me",
    description: "Nitty gritty about me",
    path: "about.md",
  },
  {
    label: "Community",
    description: "My community contributions",
    path: "community/radical-thinkers.md",
  },
  {
    label: "Social",
    description: "Get in contact with me",
    path: "social.ts",
  },
];

export const recentPaths = [
  "projects/burrow-ai.md",
  "experience/senior-software-engineer-grab.md",
  "skills.json",
];
