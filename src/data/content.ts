const rawContentByPath = import.meta.glob("../content/**/*.{md,json,ts,py}", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export const portfolioPaths = {
  readme: "README.md",
  about: "about.md",
  seniorSoftwareEngineer: "experience/senior-software-engineer-grab.md",
  backendSoftwareEngineer: "experience/backend-software-engineer-grab.md",
  fullStackAccenture: "experience/full-stack-software-engineer-accenture.md",
  burrowAi: "projects/burrow-ai.md",
  blurt: "projects/blurt.md",
  internetUse: "projects/internet-use.md",
  pointNTellUi: "projects/point-n-tell-ui.md",
  localhostAi: "projects/localhost-ai.md",
  radicalThinkers: "community/radical-thinkers.md",
  asbHackathon: "community/asb-aitkl-hackathon.md",
  awsCertified: "community/aws-certified.md",
  googleWorkspaceHackathon: "community/google-workspace-hackathon.md",
  skills: "skills.json",
  social: "social.ts",
  resume: "resume.pdf",
} as const;

export const resumeFileName = "Zachary-Lee-Resume.pdf";
export const resumeDownloadHref = `/${portfolioPaths.resume}`;

export const fileContentsByPath: Record<string, string> = Object.fromEntries([
  ...Object.entries(rawContentByPath).map(
    ([contentModulePath, fileContent]) =>
      [contentModulePath.replace("../content/", ""), fileContent] as const,
  ),
  [portfolioPaths.resume, ""] as const,
]);

export const portfolioFilePaths = Object.keys(fileContentsByPath);
