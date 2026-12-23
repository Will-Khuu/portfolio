// Every fact on the site comes from this file. Keep it in sync with the resume PDF in /public.

export type Link = { label: string; href: string };

export type Metric = { value: string; label: string };

export type WorkTile = { source: `projects/${string}` | `experience/${string}`; metric: number; kicker: string };

export type Education = {
  school: string;
  degree: string;
  location: string;
  dates: string;
  details: string[];
};

export type Experience = {
  slug: string;
  shortName: string;
  role: string;
  org: string;
  location: string;
  dates: string;
  bullets: string[];
  metrics: Metric[];
};

export type Project = {
  slug: string;
  shortName: string;
  highlight: string;
  name: string;
  dates: string;
  stack: string[];
  summary: string;
  bullets: string[];
  links: Link[];
  metrics: Metric[];
  pipeline: string[];
};

export type SkillGroup = { name: string; items: string[] };

export type Profile = {
  name: string;
  initials: string;
  headline: string;
  location: string;
  about: string[];
  availability: string;
  featured: string[];
  email: string;
  links: { github: Link; linkedin: Link };
  resumeUrl: string;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  skills: SkillGroup[];
};

export const profile: Profile = {
  name: "William Khuu",
  initials: "WK",
  headline: "Applied Data Science master's student at USC",
  location: "Los Angeles, CA",
  availability: "Open to work · Jan 2027",
  featured: ["projects/yelp-recommender", "experience/bc-hydro-test", "projects/rag-research-assistant"],
  about: [
    "I'm a second-year Applied Data Science master's student at USC, graduating in May 2027.",
    "I like building ML and AI tools that make people more productive, from a Yelp recommender to a multi-agent workspace I use every day.",
    "Before USC I did a biology degree at UBC and an IT business analyst internship at BC Hydro. In 2026 I was a software test engineer intern at BC Hydro.",
    "I'm looking for new-grad data scientist and product roles starting in 2027.",
  ],
  email: "williamkhuu@gmail.com",
  links: {
    github: { label: "github.com/will-khuu", href: "https://github.com/Will-Khuu" },
    linkedin: { label: "linkedin.com/in/william-khuu", href: "https://www.linkedin.com/in/william-khuu/" },
  },
  resumeUrl: "/William_Khuu_resume.pdf",
  education: [
    {
      school: "University of Southern California",
      degree: "Master of Science in Applied Data Science",
      location: "Los Angeles, CA",
      dates: "Aug. 2025 – May 2027",
      details: [
        "Coursework: Applied Machine Learning, Data Mining, Product Design & Strategy, Deep Learning",
        "Engineering Graduate Ambassadors, Viterbi Impact",
      ],
    },
    {
      school: "University of British Columbia",
      degree: "Bachelor of Science in Biology",
      location: "Vancouver, BC",
      dates: "Sep. 2018 – Dec. 2023",
      details: [],
    },
  ],
  experience: [
    {
      slug: "bc-hydro-test",
      shortName: "BC Hydro test automation",
      role: "Software Test Engineer Intern",
      org: "BC Hydro",
      location: "Vancouver, BC",
      dates: "May 2026 – Aug. 2026",
      metrics: [
        { value: "80%", label: "less time to create SAP service requests" },
        { value: "40+", label: "defects found before UAT" },
        { value: "30%", label: "less end-to-end testing time" },
      ],
      bullets: [
        "Built a Python and Selenium automation that creates SAP service requests end-to-end, deployed as parameterized Jenkins jobs to cut creation time by 80% for the testing team",
        "Ran daily end-to-end test sessions with a 15-person Finance team across 100+ scenarios for the SAP S/4HANA migration, surfacing 40+ defects before UAT",
        "Redesigned 70+ test scripts around the actual business process, reducing end-to-end testing time by 30%",
        "Presented defects in triage with finance, developers, and delivery leads, and agreed on fixes and retest dates ahead of UAT",
      ],
    },
    {
      slug: "bc-hydro-ba",
      shortName: "BC Hydro analysis",
      role: "IT Business Analyst",
      org: "BC Hydro",
      location: "Vancouver, BC",
      dates: "Mar. 2025 – Aug. 2025",
      metrics: [
        { value: "60→80%", label: "sprint completion after finding delivery bottlenecks" },
        { value: "$20,000", label: "a month in budget inconsistencies flagged" },
      ],
      bullets: [
        "Mapped the customer service request process in Visio and authored SOPs that marked each step as manual or automated ahead of the build",
        "Built an Excel tool that matched monthly payroll, timesheet dates, and project budgets, flagging late timesheet submissions tied to $20,000 a month in budget inconsistencies",
        "Authored weekly status reports for senior IT leadership that were adopted as the team standard, improving visibility into deliverables",
        "Analyzed Jira sprint data to find delivery bottlenecks, leading to sprint completion rising from about 60% to 80%",
      ],
    },
  ],
  projects: [
    {
      slug: "yelp-recommender",
      shortName: "Yelp recommender",
      metrics: [
        { value: "+19%", label: "NDCG@10 over the two-tower model" },
        { value: "<30 ms", label: "p99 response time" },
        { value: "90,208", label: "test users across 11 metros" },
      ],
      pipeline: [
        "Two-tower + FAISS, ALS, popularity",
        "~600 candidates per user",
        "XGBoost ranker, 39 features",
        "Top 10 from FastAPI in Docker",
      ],
      highlight: "19% higher NDCG@10 than the two-tower model",
      name: "Yelp Restaurant Recommender",
      dates: "Dec. 2026",
      stack: ["Python", "PyTorch", "FAISS", "XGBoost", "FastAPI", "Docker"],
      summary: "A two-stage restaurant recommender on the Yelp dataset, served from a FastAPI app in Docker.",
      bullets: [
        "Merges about 600 candidates per user from a two-tower model with FAISS, ALS, and recent popularity, then reranks them with an XGBoost ranker over 39 features",
        "Improved NDCG@10 by 19% over the two-tower model (0.0354 vs 0.0299) on a time-based test split of 90,208 users across 11 metros",
        "Builds every feature from data dated before the cutoff, with a test that blocks future data from training",
        "Answers in under 30 ms at p99 and returns the same top 10 as the offline pipeline for all 19,642 Philadelphia test users",
      ],
      links: [{ label: "GitHub", href: "https://github.com/Will-Khuu/yelp-recommender" }],
    },
    {
      slug: "multi-agent-workspace",
      shortName: "Multi-agent workspace",
      metrics: [{ value: "7", label: "task types, each mapped to Haiku, Sonnet, or Opus" }],
      pipeline: ["Message", "Haiku classifier (zod-validated JSON)", "Task type", "Haiku, Sonnet, or Opus agent"],
      highlight: "Routes messages across 7 task types and 3 models",
      name: "Multi-Agent Workspace",
      dates: "Nov. 2026 – Present",
      stack: ["TypeScript", "Next.js", "Claude Agent SDK"],
      summary: "A chat app for a team of named AI agents, each with its own memory, role, and scheduled routines.",
      bullets: [
        "Coordinates the agents through a custom MCP server for delegation, memory, chat-history search, and scheduled routines",
        "Routes each message with a structured JSON classification from a Haiku call, validated with zod, into one of 7 task types that pick Haiku, Sonnet, or Opus from an editable table",
        "Blocks risky agent actions before they run and skips scheduled jobs when there's nothing to do or a usage limit is reached",
      ],
      links: [{ label: "GitHub", href: "https://github.com/Will-Khuu/willbot" }],
    },
    {
      slug: "rag-research-assistant",
      shortName: "RAG assistant",
      metrics: [
        { value: "95%", label: "right page in the top 5 results" },
        { value: "100%", label: "right page in the top 10 results" },
      ],
      pipeline: [
        "PDF parsing",
        "Chunks split at section headings",
        "ChromaDB embeddings",
        "Answer with section and page cites",
      ],
      highlight: "Right page in the top 5 results 95% of the time",
      name: "RAG Research Assistant",
      dates: "Aug. 2026 – Nov. 2026",
      stack: ["Python", "FastAPI", "ChromaDB", "Anthropic API"],
      summary: "Answers questions about research papers and cites the section and page for each answer.",
      bullets: [
        "Parses PDFs, chunks text at section headings, and embeds it into ChromaDB",
        "On 20 handwritten questions, the correct page was in the top 5 results 95% of the time and the top 10 results 100% of the time",
      ],
      links: [{ label: "GitHub", href: "https://github.com/Will-Khuu/paperpilot" }],
    },
    {
      slug: "activity-recognition",
      shortName: "Activity recognition",
      metrics: [{ value: "91.4%", label: "accuracy vs an 18.5% baseline" }],
      pipeline: [
        "Wearable sensor time series",
        "Duplicate-aware grouped splits",
        "L1 feature selection",
        "Logistic regression",
        "Nested cross-validation",
      ],
      highlight: "91.4% accuracy against an 18.5% baseline",
      name: "Activity Recognition from Wearable Sensors",
      dates: "Jan. 2026 – May 2026",
      stack: ["Python", "scikit-learn"],
      summary: "A six-class activity classifier built from wearable sensor time series.",
      bullets: [
        "Reached 91.4% accuracy (95% CI 83–96%) against an 18.5% baseline with L1 feature selection and logistic regression",
        "Uses nested cross-validation with duplicate-aware grouped splits and an automated check that held-out data never reaches model selection",
      ],
      links: [{ label: "GitHub", href: "https://github.com/Will-Khuu/time-series-classification-rework" }],
    },
  ],
  skills: [
    { name: "Languages & Tools", items: ["Python", "SQL", "TypeScript", "Git", "Jira", "Excel", "AWS"] },
    {
      name: "Data Science & ML",
      items: ["scikit-learn", "pandas", "PyTorch", "NumPy", "SciPy", "Matplotlib", "XGBoost", "FAISS"],
    },
    {
      name: "GenAI & Agents",
      items: ["Anthropic API", "Claude Agent SDK", "MCP", "RAG", "ChromaDB", "LLM Routing", "Multi-Agent Systems"],
    },
    {
      name: "Engineering",
      items: ["FastAPI", "REST APIs", "Next.js", "SQLite", "Docker", "pytest", "Selenium", "Jenkins"],
    },
  ],
};

export const work = {
  tagline: "Applied Data Science MS at USC · new-grad data science and product roles, 2027",
  tiles: [
    { source: "projects/yelp-recommender", metric: 0, kicker: "Yelp recommender" },
    { source: "experience/bc-hydro-test", metric: 0, kicker: "BC Hydro · test automation" },
    { source: "projects/rag-research-assistant", metric: 0, kicker: "RAG research assistant" },
    { source: "experience/bc-hydro-ba", metric: 0, kicker: "BC Hydro · Jira analysis" },
  ] satisfies WorkTile[],
  experienceMetric: { "bc-hydro-test": 1, "bc-hydro-ba": 1 } as Record<string, number>,
  skills: [
    "Python", "SQL", "PyTorch", "scikit-learn", "pandas", "XGBoost", "FAISS", "RAG",
    "Claude Agent SDK", "MCP", "FastAPI", "Docker", "Next.js", "AWS",
  ],
};

export const intros = {
  about: "Here's a bit about me.",
  projects: "These are the projects I've put the most into. Pick one for the details.",
  experience: "I've done two internships at BC Hydro, one as a business analyst and one in software testing.",
  skills: "Here's what I work with.",
  resume: "Here's my resume.",
  contact: "Email is the best way to reach me.",
} as const;

export const suggestions = [
  "How did you avoid data leakage?",
  "What did you do at BC Hydro?",
  "Give me the 30-second pitch",
  "What are you looking for next?",
];
