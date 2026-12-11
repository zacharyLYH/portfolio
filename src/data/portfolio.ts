import { portfolioFilePaths, portfolioPaths } from "./content";

interface PortfolioFileNode {
  kind: "file";
  name: string;
  path: string;
}

interface PortfolioFolderNode {
  kind: "folder";
  name: string;
  path: string;
  children: PortfolioTreeNode[];
}

export type PortfolioTreeNode = PortfolioFileNode | PortfolioFolderNode;

interface IntroHighlightSegment {
  text: string;
  highlight?: "underline" | "marker";
}

interface PortfolioProfile {
  name: string;
  title: string;
  company: string;
  city: string;
  role: string;
  tagline: string;
  intro: IntroHighlightSegment[];
  location: string;
}

const profileIdentity = {
  name: "Zachary Lee",
  title: "Senior Software Engineer",
  company: "Grab",
  city: "Kuala Lumpur",
};

export const portfolioProfile: PortfolioProfile = {
  ...profileIdentity,
  role: `${profileIdentity.title} at ${profileIdentity.company}`,
  tagline: "Product-minded engineer building AI-native products.",
  intro: [
    {
      text: "I'm more of the guy who spots a common problem I or other people keep hitting, then goes and finds a technical solution for it. Turning ",
    },
    { text: "ambiguous ideas", highlight: "underline" },
    { text: " into something that " },
    { text: "actually ships", highlight: "marker" },
    { text: " is the fun part for me." },
  ],
  location: `${profileIdentity.city}, MY · remote friendly`,
};

const portfolioPathOrder: readonly string[] = Object.values(portfolioPaths);

function compareByPortfolioOrder(
  firstFilePath: string,
  secondFilePath: string,
): number {
  const pathPosition = (filePath: string) => {
    const pathIndex = portfolioPathOrder.indexOf(filePath);
    return pathIndex === -1 ? portfolioPathOrder.length : pathIndex;
  };
  const orderDifference =
    pathPosition(firstFilePath) - pathPosition(secondFilePath);
  return orderDifference !== 0
    ? orderDifference
    : firstFilePath.localeCompare(secondFilePath);
}

function buildPortfolioTree(filePaths: string[]): PortfolioTreeNode[] {
  const rootTreeNodes: PortfolioTreeNode[] = [];

  for (const filePath of [...filePaths].sort(compareByPortfolioOrder)) {
    const pathSegments = filePath.split("/");
    let treeLevel = rootTreeNodes;
    let ancestorPath = "";

    for (const [segmentIndex, pathSegment] of pathSegments.entries()) {
      ancestorPath = ancestorPath
        ? `${ancestorPath}/${pathSegment}`
        : pathSegment;

      if (segmentIndex === pathSegments.length - 1) {
        treeLevel.push({
          kind: "file",
          name: pathSegment,
          path: ancestorPath,
        });
        break;
      }

      let existingFolder = treeLevel.find(
        (candidateNode): candidateNode is PortfolioFolderNode =>
          candidateNode.kind === "folder" &&
          candidateNode.name === pathSegment,
      );

      if (!existingFolder) {
        existingFolder = {
          kind: "folder",
          name: pathSegment,
          path: ancestorPath,
          children: [],
        };
        treeLevel.push(existingFolder);
      }

      treeLevel = existingFolder.children;
    }
  }

  return rootTreeNodes;
}

export const portfolioTree = buildPortfolioTree(portfolioFilePaths);

interface WelcomeQuickAction {
  label: string;
  description: string;
  path: string;
}

export const welcomeQuickActions: WelcomeQuickAction[] = [
  {
    label: "View projects",
    description: "Check out what I do for fun",
    path: portfolioPaths.burrowAi,
  },
  {
    label: "Read about me",
    description: "Nitty gritty about me",
    path: portfolioPaths.about,
  },
  {
    label: "Community",
    description: "My community contributions",
    path: portfolioPaths.radicalThinkers,
  },
  {
    label: "Social",
    description: "Get in contact with me",
    path: portfolioPaths.social,
  },
];

export const recentlyOpenedPaths = [
  portfolioPaths.burrowAi,
  portfolioPaths.seniorSoftwareEngineer,
  portfolioPaths.skills,
];
