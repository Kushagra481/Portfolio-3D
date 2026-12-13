// Single source of truth for every word on the site. Facts come from the brief
// (which overrides resume.pdf and older READMEs). PR states verified on GitHub 2026-12-13.

export type Link = { label: string; href: string; note?: string };
export type Stat = { value: string; label: string };

export type PullRequest = {
  repo: 'deepinv/deepinv' | 'NVIDIA/cuopt';
  number: number;
  title: string;
  detail: string;
  state: 'merged' | 'open';
  date?: string; // merge date, YYYY-MM
  url: string;
};

export type Role = {
  id: 'edulateral' | 'srm-urp' | 'kota';
  title: string;
  org: string;
  period: string;
  summary: string;
  stats: Stat[];
  detail: string;
};

export type Project = {
  id: 'synapse' | 'aether' | 'amari';
  title: string;
  status: 'shipped' | 'in-progress';
  blurb: string;
  story?: string;
  stats: Stat[];
  notes: string[];
  links: Link[];
};

const pr = (repo: PullRequest['repo'], number: number) => `https://github.com/${repo}/pull/${number}`;

export const content = {
  person: {
    name: 'Kushagra Shukla',
    role: 'AI/ML undergrad',
    school: 'SRM KTR, Chennai',
    classOf: '2027',
    cgpa: '9.20',
    intro:
      "I study AI/ML at SRM KTR, Chennai, class of 2027. I write reconstruction code for deepinv and I'm building a Gaussian Splatting SLAM.",
  },

  links: {
    github: { label: 'GitHub', href: 'https://github.com/Kushagra481' },
    linkedin: { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kushagrashukla12' },
    leetcode: { label: 'LeetCode', href: 'https://leetcode.com/u/kushagra_shukla' },
    email: { label: 'Email', href: 'mailto:shuklakushagra678@gmail.com' },
    resume: { label: 'Résumé', href: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/resume/` },
  },

  openSource: [
    {
      repo: 'deepinv/deepinv', number: 1228, title: 'RecoveryCoefficient metric', state: 'merged', date: '2026-07',
      detail: 'Numerical precision, edge cases, tests and docs.', url: pr('deepinv/deepinv', 1228),
    },
    {
      repo: 'deepinv/deepinv', number: 1326, title: 'SmoothedTVPrior', state: 'merged', date: '2026-09',
      detail: 'A differentiable total-variation regulariser.', url: pr('deepinv/deepinv', 1326),
    },
    {
      repo: 'deepinv/deepinv', number: 1429, title: 'Matplotlib rcParams leak fix', state: 'merged', date: '2026-10',
      detail: 'Plotting no longer changes global settings; regression tests added.', url: pr('deepinv/deepinv', 1429),
    },
    {
      repo: 'deepinv/deepinv', number: 1466, title: 'Complex dtype fix', state: 'merged', date: '2026-11',
      detail: 'Built-in dtype helpers instead of hardcoded complex types.', url: pr('deepinv/deepinv', 1466),
    },
    {
      repo: 'deepinv/deepinv', number: 1518, title: 'AnatomicalPrior', state: 'open',
      detail: 'MRI-guided PET prior with a BrainWeb 2D demo.', url: pr('deepinv/deepinv', 1518),
    },
    {
      repo: 'deepinv/deepinv', number: 1482, title: 'Levin2009 deblurring dataset', state: 'open',
      detail: 'Dataset loader for a standard deblurring benchmark.', url: pr('deepinv/deepinv', 1482),
    },
    {
      repo: 'NVIDIA/cuopt', number: 2431, title: 'Write the LP user problem file before any early return', state: 'open',
      detail: 'The user problem file is now written even when the solver exits early.', url: pr('NVIDIA/cuopt', 2431),
    },
  ] satisfies PullRequest[],

  experience: [
    {
      id: 'edulateral', title: 'ML Intern', org: 'Edulateral Foundation', period: 'Jan – Sep 2026',
      summary: 'An 8-class skin lesion classifier that reads the dermoscopic image and a lesion crop together.',
      stats: [
        { value: '85.20%', label: 'validation accuracy' },
        { value: '0.98', label: 'AUC' },
      ],
      detail:
        'ConvNeXt-Tiny with Fused Spatial-Channel Attention. SAM, EMA, MixUp, class-weighted loss, Grad-CAM and a Gradio demo. Co-author of the Dual-View SkinNet paper.',
    },
    {
      id: 'srm-urp', title: 'Undergraduate Research Program', org: 'SRM', period: 'Aug 2025 – Jan 2026',
      summary: 'Multimodal child content moderation: images and text fused before one decision.',
      stats: [
        { value: '0.73', label: 'AUROC' },
        { value: '68%', label: 'accuracy' },
        { value: '84.3M', label: 'parameters' },
        { value: '78.15', label: 'GFLOPs' },
      ],
      detail: 'CLIP ViT-B/32 with cross-attention fusion and low-rank factorisation.',
    },
    {
      id: 'kota', title: 'Research Intern', org: 'University of Kota', period: 'May – Jul 2024',
      summary: 'Predicting which Android modules will ship bugs.',
      stats: [
        { value: '30K+', label: 'samples from 14 apps' },
        { value: '+23%', label: 'minority-bug detection' },
        { value: '+6%', label: 'over baselines' },
      ],
      detail: 'An LSTM with IQR filtering and SMOTE.',
    },
  ] satisfies Role[],

  projects: [
    {
      id: 'synapse', title: 'Synapse', status: 'shipped',
      blurb:
        'Project memory that lives outside any one coding agent. It records goals, decisions, bugs and handoffs, then builds a task packet any agent can paste or request over MCP.',
      stats: [],
      notes: [
        'Hybrid retrieval: lexical, exact symbol, optional pgvector and Neo4j.',
        'Tree-sitter indexing; provenance-aware facts with conflict handling.',
        'Retrieval evals with Precision@k, Recall@k, MRR and nDCG.',
      ],
      links: [{ label: 'Code', href: 'https://github.com/Kushagra481/Synapse_deployment' }],
    },
    {
      id: 'aether', title: 'Aether', status: 'shipped',
      blurb:
        'Predicts when one disaster will trigger another. Labels come from rules, so it predicts rule-defined cascades.',
      story:
        'I found a label leak in the original notebook model: the relation input alone gave away the answer. Under the fixed evaluation that design scores 0.557. The one I deployed scores 0.962.',
      stats: [
        { value: '0.962', label: 'test ROC-AUC' },
        { value: '0.925', label: 'on hard negatives' },
        { value: '5,629', label: 'events' },
        { value: '1,822', label: 'cascade links' },
        { value: '583', label: 'chains' },
      ],
      notes: [
        'Inductive temporal GNN with conformal p-values, built on GDIS.',
        'ESP32 mesh firmware and a gas-sensor fire-alert model exist; they are not in the live deployment.',
      ],
      links: [
        { label: 'Live', href: 'https://aether-cascades.onrender.com', note: 'It sleeps when idle; the first load takes about a minute.' },
        { label: 'Code', href: 'https://github.com/Kushagra481/Aether' },
      ],
    },
    {
      id: 'amari', title: 'Amari', status: 'in-progress',
      blurb:
        '3D Gaussian Splatting visual SLAM on RGB-D. It builds a Gaussian map, tracks the camera frame by frame, and refines the map as it goes.',
      stats: [
        { value: '0.1016 m', label: 'mean tracking error, TUM fr1/xyz' },
        { value: '0.0916 m', label: 'median' },
      ],
      notes: ['Work in progress. No public code yet.'],
      links: [],
    },
  ] satisfies Project[],

  achievements: {
    wins: [
      { value: '2', label: 'hackathon wins' },
      { value: '300+', label: 'LeetCode problems', href: 'https://leetcode.com/u/kushagra_shukla' },
      { value: 'Bronze', label: 'Kaggle medal' },
    ],
    certifications: ['GitHub Copilot (GH-300)', 'AWS Academy Machine Learning', 'NPTEL Machine Learning'],
    community: ['SRMIST ACM SIG-AI member', 'BBVK community volunteer'],
  },

  chapters: [
    { id: 'hero', title: 'Intro' },
    { id: 'open-source', title: 'Open source' },
    { id: 'experience', title: 'Experience' },
    { id: 'projects', title: 'Projects' },
    { id: 'achievements', title: 'Achievements' },
    { id: 'contact', title: 'Contact' },
  ],
} as const;

export type Content = typeof content;
