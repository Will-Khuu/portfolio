// Every fact on the site comes from this file. Keep it in sync with the resume PDF in /public.
// Projects that aren't on the resume take their facts from their own repo README.

export type Link = { label: string; href: string };

export type Compare = {
  ours: number;
  baseline: number;
  baselineText: string;
};

export type Metric = { value: string; label: string; compare?: Compare };

export type CardRow = { label: string; text: string };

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
  card: CardRow[];
};

export type SkillGroup = { name: string; items: string[] };

export type Profile = {
  name: string;
  initials: string;
  headline: string;
  location: string;
  about: string[];
  availability: string;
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
        {
          value: "60→80%",
          label: "sprint completion after finding delivery bottlenecks",
          compare: { ours: 80, baseline: 60, baselineText: "about 60% before" },
        },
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
        {
          value: "+19%",
          label: "NDCG@10 over the two-tower model",
          compare: { ours: 0.0354, baseline: 0.0299, baselineText: "0.0299 for the two-tower model" },
        },
        { value: "<30 ms", label: "p99 response time" },
        { value: "90,208", label: "test users across 11 metros" },
      ],
      pipeline: [
        "Two-tower + FAISS, ALS, popularity",
        "~600 candidates per user",
        "XGBoost ranker, 39 features",
        "Top 10 from FastAPI in Docker",
      ],
      card: [
        { label: "Task", text: "Recommend 10 restaurants each user is likely to rate highly." },
        { label: "Approach", text: "A two-tower model with FAISS, ALS and recent popularity retrieve about 600 candidates per user; an XGBoost ranker over 39 features reorders them." },
        { label: "Evaluation", text: "Time-based test split of 90,208 users across 11 metros. Every feature uses only data dated before the cutoff, and a test blocks future data from training." },
        { label: "Serving", text: "FastAPI in Docker, under 30 ms at p99, with the same top 10 as the offline pipeline for all 19,642 Philadelphia test users." },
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
      card: [
        { label: "Task", text: "Run a team of named AI agents, each with its own memory, role and scheduled routines." },
        { label: "Approach", text: "A Haiku call returns a zod-validated JSON label for each message, one of 7 task types that picks Haiku, Sonnet or Opus from an editable table." },
        { label: "Coordination", text: "A custom MCP server handles delegation, memory, chat-history search and scheduled routines." },
        { label: "Safeguards", text: "Blocks risky agent actions before they run, and skips scheduled jobs when there's nothing to do or a usage limit is reached." },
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
      card: [
        { label: "Task", text: "Answer questions about research papers and cite the section and page for each answer." },
        { label: "Approach", text: "Parses PDFs, splits the text at section headings and embeds the chunks in ChromaDB." },
        { label: "Evaluation", text: "20 handwritten questions: the right page was in the top 5 results 95% of the time and in the top 10 every time." },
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
      metrics: [{
          value: "91.4%",
          label: "accuracy vs an 18.5% baseline",
          compare: { ours: 91.4, baseline: 18.5, baselineText: "18.5% baseline" },
        }],
      pipeline: [
        "Wearable sensor time series",
        "Duplicate-aware grouped splits",
        "L1 feature selection",
        "Logistic regression",
        "Nested cross-validation",
      ],
      card: [
        { label: "Task", text: "Classify six activities from wearable sensor time series." },
        { label: "Approach", text: "L1 feature selection and logistic regression." },
        { label: "Evaluation", text: "Nested cross-validation with duplicate-aware grouped splits, plus an automated check that held-out data never reaches model selection. 95% CI 83–96%." },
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
    {
      slug: "numerai",
      shortName: "Numerai stock model",
      metrics: [
        {
          value: "0.0266",
          label: "mean CORR on test weeks scored once",
          compare: { ours: 0.0266, baseline: 0.0332, baselineText: "0.0332 for Numerai's benchmark" },
        },
        { value: "176", label: "of 192 test weeks with positive CORR" },
      ],
      pipeline: [
        "Numerai v6.0 data",
        "Time-ordered split with a 100-day gap",
        "LightGBM on all features",
        "Choose on 2019–2022, score 2023+ once",
        "Live submission (earlier model)",
      ],
      card: [
        { label: "Task", text: "Rank stocks on relative return over the next 60 business days from up to 1,039 anonymized features." },
        { label: "My part", text: "The evaluation protocol, the final results table and the live submission. Teammates built the data harness, baselines, LightGBM experiments and ensembles." },
        { label: "Evaluation", text: "Final picks made on 2019–2022 data, then scored once on 192 test weeks (Jan. 2023 – Sep. 2026) with 13-week block-bootstrap intervals. 95% interval 0.0197–0.0331." },
        { label: "Limits", text: "Below Numerai's benchmark (0.0332)." },
      ],
      highlight: "0.0266 mean CORR on 192 test weeks, scored once",
      name: "Numerai Stock Return Prediction",
      dates: "Nov. 2026 – Dec. 2026",
      stack: ["Python", "LightGBM", "XGBoost", "pandas"],
      summary: "A DSCI 550 group project that predicts how stocks will rank on future returns from anonymized features.",
      bullets: [
        "Group project with three classmates for DSCI 550, predicting each stock's relative return over the next 60 business days from up to 1,039 anonymized features",
        "My part was the evaluation protocol, the final results table and the live submission; teammates built the data harness, baselines, LightGBM experiments and ensembles",
        "The protocol makes the final picks (single model, ensemble, neutralization) on 2019–2022 data, then scores them once on 192 test weeks (Jan. 2023 – Sep. 2026) with 13-week block-bootstrap intervals",
        "Our pick scored 0.0266 mean CORR (95% interval 0.0197–0.0331) and was positive in 176 of 192 weeks: 0.0132 above the small LightGBM baseline, but below Numerai's benchmark (0.0332)",
        "Submitted live predictions from our earlier 50%-neutralized model to Numerai tournament round 1414",
      ],
      links: [],
    },
    {
      slug: "review-triage",
      shortName: "Review triage",
      metrics: [
        {
          value: "0.849",
          label: "sentiment macro F1 vs 0.759 for VADER",
          compare: { ours: 0.849, baseline: 0.759, baselineText: "0.759 for VADER" },
        },
        { value: "40", label: "disagreements checked by hand" },
      ],
      pipeline: [
        "Google Play reviews",
        "Dedupe and stratified split",
        "Shared BiLSTM encoder",
        "Sentiment, safety and billing heads",
        "Route to a support queue",
      ],
      card: [
        { label: "Task", text: "Flag sentiment, safety and billing issues in dating app reviews and route each review to a support queue." },
        { label: "Approach", text: "A multi-task BiLSTM in PyTorch with sentiment, safety and billing heads, plus a Gradio demo." },
        { label: "Data", text: "1,801 Tinder and Bumble reviews, after dropping 199 duplicates so none could leak across splits." },
        { label: "Limits", text: "In 40 hand-checked disagreements, the old keyword rule was right 67.5% of the time: my wider training labels made the flags worse." },
      ],
      highlight: "Sentiment macro F1 of 0.849 vs 0.759 for VADER",
      name: "Dating App Review Triage",
      dates: "Aug. 2026",
      stack: ["Python", "PyTorch", "Gradio"],
      summary: "A PyTorch model that reads dating app reviews, flags sentiment, safety and billing issues, and routes each review to a support team.",
      bullets: [
        "Trains a multi-task BiLSTM in PyTorch that predicts sentiment, a safety flag and a billing flag from review text, then routes each review to a support queue",
        "Raised sentiment macro F1 to 0.849 from 0.759 for VADER on Tinder and Bumble reviews, after dropping 199 duplicates so the 1,801 remaining reviews couldn't leak across splits",
        "Hand-checked 40 cases where the model and the old keyword rule disagreed; the rule was right 67.5% of the time, which showed my wider training labels made the flags worse",
        "Upgrades my DSCI 510 project, which used VADER and keyword rules, and adds a Gradio demo",
      ],
      links: [{ label: "GitHub", href: "https://github.com/Will-Khuu/Dating-App-Sentiment-Analysis" }],
    },
    {
      slug: "trojan-exchange",
      shortName: "Trojan Exchange",
      metrics: [{ value: "102", label: "API tests in the team's app, run against an isolated PostgreSQL schema" }],
      pipeline: [
        "Class question",
        "Student answers",
        "AI class summary with citations",
        "AI match to a classmate",
        "Direct message",
      ],
      card: [
        { label: "Task", text: "Let USC students ask and answer questions about classes and find a classmate to message." },
        { label: "Approach", text: "React and Express on PostgreSQL. AI writes a cited summary of each class, suggests a classmate worth messaging and moderates posts before they save." },
        { label: "My part", text: "Built with three teammates at the AI@USC hackathon; all four of us worked on the features together." },
        { label: "Testing", text: "102 API tests run the real Express app against an isolated PostgreSQL schema." },
      ],
      highlight: "Built at the AI@USC hackathon with three teammates",
      name: "Trojan Exchange",
      dates: "Nov. 2026",
      stack: ["TypeScript", "React", "Express", "PostgreSQL"],
      summary: "A hackathon app where USC students ask and answer questions about classes, read an AI summary of each class, and get pointed to a classmate to message.",
      bullets: [
        "Built with three teammates at the AI@USC hackathon: a React and Express app on PostgreSQL where students ask and answer questions about USC classes",
        "The app uses AI to write a cited summary of each class from student answers, suggest a classmate worth messaging, and moderate posts before they save",
        "All four of us worked on the features together",
        "The team's app is covered by 102 API tests that run the real Express app against an isolated PostgreSQL schema",
      ],
      links: [{ label: "Live demo", href: "https://trojanclassmates.vercel.app" }],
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
  "Give me the 30-second pitch",
  "How does the Yelp recommender work?",
  "What did you do at BC Hydro?",
  "How did you avoid data leakage?",
  "What is the multi-agent workspace?",
  "What did you automate with Selenium?",
  "How well does the RAG assistant find the right page?",
  "What was your part in the Numerai project?",
  "What did you build at the AI@USC hackathon?",
  "How accurate is the activity recognition model?",
  "What's your strongest skill?",
  "What are you looking for next?",
];
