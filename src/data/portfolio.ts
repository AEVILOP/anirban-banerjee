/**
 * Centralized Portfolio Content
 * -----------------------------------------------------------------------------
 * Replace placeholder values marked with `isPlaceholder: true` or TODO comments
 * when you are ready to plug in your real links, resume PDF, internship details,
 * education details, and project records. No fabricated metrics or fake claims.
 */

export interface SocialLink {
  label: string
  href: string
  handle: string
  isPlaceholder?: boolean
}

export interface Principle {
  id: string
  index: string
  title: string
  summary: string
  detail: string
}

export interface SkillItem {
  name: string
  context: string
  status: 'used' | 'learning'
}

export interface SkillCategory {
  id: string
  index: string
  title: string
  description: string
  prominent?: boolean
  status: 'used' | 'learning'
  groups?: {
    label: string
    items: SkillItem[]
  }[]
  items?: SkillItem[]
}

export interface ProjectArchStep {
  label: string
  detail: string
}

export interface Project {
  id: string
  index: string
  title: string
  category: 'Full-Stack' | 'Backend' | 'Systems'
  featured?: boolean
  status: string
  isPlaceholder?: boolean
  tagline: string
  problem: string
  stack: string[]
  contribution?: string
  implementation: string[]
  challenges: {
    title: string
    approach: string
  }[]
  architecture: ProjectArchStep[]
  githubUrl?: string
  liveUrl?: string
  note?: string
}

export interface ExperienceItem {
  id: string
  type: 'work' | 'education' | 'milestone'
  period: string
  role: string
  organization: string
  location: string
  isPlaceholder?: boolean
  summary: string
  responsibilities: string[]
  technologies: string[]
  lessons: string
}

export interface InterestItem {
  id: string
  index: string
  title: string
  subtitle: string
  description: string
  visual: 'circuit' | 'tactics' | 'internals'
}

export const PORTFOLIO = {
  profile: {
    name: 'Anirban Banerjee',
    initials: 'AB',
    portraitUrl: 'anirban-sketch.png',
    role: 'Full-Stack Developer',
    direction: 'Backend-focused Software Engineer',
    stackSummary: 'MERN Stack',
    // TODO: Update with your real email address
    email: 'anirban@example.com',
    emailIsPlaceholder: true,
    // TODO: Update with your real city / location
    location: 'India',
    timezone: 'IST · UTC+5:30',
    availability: 'Open to backend & full-stack roles',
    // TODO: Drop your PDF in /public/resume.pdf and update `resumeUrl`
    resumeUrl: '',
    resumeNote:
      'Placeholder preview — place your final PDF at public/resume.pdf and set resumeUrl in src/data/portfolio.ts.',
    heroHeadline: 'Full-stack developer focused on backend systems.',
    heroDescription:
      "I'm Anirban, a full-stack developer with a growing focus on backend engineering, reliable systems and the architecture behind modern applications.",
  },

  nav: [
    { label: 'About', href: '#about', index: '01' },
    { label: 'Skills', href: '#skills', index: '02' },
    { label: 'Projects', href: '#projects', index: '03' },
    { label: 'Experience', href: '#experience', index: '04' },
    { label: 'Journey', href: '#journey', index: '05' },
    { label: 'Contact', href: '#contact', index: '06' },
  ],

  socials: {
    github: {
      label: 'GitHub',
      // TODO: Replace with your real GitHub profile URL
      href: 'https://github.com/',
      handle: 'github.com/your-username',
      isPlaceholder: true,
    } satisfies SocialLink,
    linkedin: {
      label: 'LinkedIn',
      // TODO: Replace with your real LinkedIn profile URL
      href: 'https://www.linkedin.com/',
      handle: 'linkedin.com/in/your-profile',
      isPlaceholder: true,
    } satisfies SocialLink,
  },

  about: {
    index: '01',
    eyebrow: 'About',
    headline: 'Software gets interesting once you look past the screen.',
    paragraphs: [
      'I build web apps from the database to the interface. My favorite part is tracing what happens after a click, from the API request to the data that comes back.',
    ],
    metadata: [
      { label: 'Focus', value: 'Full-Stack · Backend Direction' },
      { label: 'Core Stack', value: 'MongoDB, Express, React, Node' },
      { label: 'Base', value: 'India (Placeholder)' },
      { label: 'Status', value: 'Available for Opportunities' },
    ],
    principles: [
      {
        id: 'clarity',
        index: 'P1',
        title: 'Clarity over cleverness',
        summary: 'Predictable codebases outlast clever abstractions.',
        detail:
          'I prefer explicit validation, readable module boundaries, and boring, dependable patterns over tricks that make debugging harder six months later.',
      },
      {
        id: 'contracts',
        index: 'P2',
        title: 'Data models are decisions',
        summary: 'Most backend complexity starts with schema design.',
        detail:
          'Thinking carefully about relationships, indexes, ownership rules, and response shapes early saves layers of patching across both API and frontend.',
      },
      {
        id: 'boundaries',
        index: 'P3',
        title: 'Design the failure paths',
        summary: 'The happy path is only half of the engineering problem.',
        detail:
          'Consistent error envelopes, sensible HTTP status codes, timeouts around third-party APIs, and safe input boundaries keep systems calm when things go wrong.',
      },
      {
        id: 'craft',
        index: 'P4',
        title: 'Engineers who respect the UI',
        summary: 'Backend discipline shows up in how software feels.',
        detail:
          'Knowing the frontend makes me design cleaner APIs — lean payloads, unambiguous states, and fewer awkward round trips for the interface to juggle.',
      },
    ] satisfies Principle[],
  },

  skills: {
    index: '02',
    eyebrow: 'Technical Arsenal',
    headline: 'Tools I build with — and what I am studying next.',
    subheadline:
      'Grouped by responsibility rather than arbitrary percentages. Technologies I have shipped projects with are clearly separated from topics currently in progress.',
    categories: [
      {
        id: 'backend',
        index: '01',
        title: 'Backend Engineering',
        description:
          'Primary focus area — designing REST APIs, authentication flows, server-side orchestration, and maintainable service layers.',
        prominent: true,
        status: 'used',
        groups: [
          {
            label: 'Runtime & Frameworks',
            items: [
              { name: 'Node.js', context: 'Server runtime & async I/O workflows', status: 'used' },
              { name: 'Express.js', context: 'Routing, middleware pipelines & REST APIs', status: 'used' },
            ],
          },
          {
            label: 'API & Access Design',
            items: [
              { name: 'RESTful APIs', context: 'Resource modeling, status codes & pagination', status: 'used' },
              { name: 'JWT & Sessions', context: 'Authentication & protected route guards', status: 'used' },
              { name: 'Input Validation', context: 'Request boundary sanitization & error shaping', status: 'used' },
            ],
          },
          {
            label: 'Integration Patterns',
            items: [
              { name: 'Third-Party API Integration', context: 'Server-side AI & external service adapters', status: 'used' },
              { name: 'Controller–Service Pattern', context: 'Separating HTTP handling from domain logic', status: 'used' },
            ],
          },
        ],
      },
      {
        id: 'databases',
        index: '02',
        title: 'Databases',
        description: 'Document modeling, query efficiency, and structured persistence.',
        status: 'used',
        items: [
          { name: 'MongoDB', context: 'Document schemas, aggregations & indexes', status: 'used' },
          { name: 'Mongoose', context: 'Schema validation, refs & query modeling', status: 'used' },
          { name: 'SQL Fundamentals', context: 'Relational modeling, joins & normalization', status: 'used' },
        ],
      },
      {
        id: 'frontend',
        index: '03',
        title: 'Frontend',
        description: 'Clean, accessible React interfaces that pair tightly with well-shaped APIs.',
        status: 'used',
        items: [
          { name: 'React', context: 'Component architecture, hooks & state flows', status: 'used' },
          { name: 'JavaScript (ES6+)', context: 'Async patterns, closures & DOM APIs', status: 'used' },
          { name: 'TypeScript', context: 'Strict typing across UI & API contracts', status: 'used' },
          { name: 'Tailwind CSS', context: 'Design tokens & responsive layouts', status: 'used' },
          { name: 'HTML5', context: 'Semantic markup and accessible page structure', status: 'used' },
          { name: 'CSS3', context: 'Responsive layouts and styling', status: 'used' },
        ],
      },
      {
        id: 'tools',
        index: '04',
        title: 'Developer Tools',
        description: 'Everyday workflow tools for version control, API inspection, and shipping.',
        status: 'used',
        items: [
          { name: 'Git & GitHub', context: 'Branching, PR workflows & history hygiene', status: 'used' },
          { name: 'Postman', context: 'Endpoint verification & request collections', status: 'used' },
          { name: 'Vite', context: 'Fast dev server & production bundling', status: 'used' },
          { name: 'VS Code', context: 'Debugging & workspace tooling', status: 'used' },
          { name: 'Vercel / Cloud Hosting', context: 'Static & serverless deployments', status: 'used' },
        ],
      },
      {
        id: 'fundamentals',
        index: '05',
        title: 'Engineering Fundamentals',
        description: 'Core computer science habits that transfer beyond any single framework.',
        status: 'used',
        items: [
          { name: 'Data Structures & Algorithms', context: 'Problem solving & complexity awareness', status: 'used' },
          { name: 'HTTP & Web Lifecycle', context: 'Headers, status codes, CORS & caching basics', status: 'used' },
          { name: 'Object-Oriented Design', context: 'Encapsulation & clean responsibility splits', status: 'used' },
          { name: 'Debugging & Tracing', context: 'Reproducing bugs & reading stack traces methodically', status: 'used' },
        ],
      },
      {
        id: 'learning',
        index: '06',
        title: 'Currently Learning',
        description:
          'Active areas of study as I deepen my focus on reliable, scalable backend systems.',
        status: 'learning',
        items: [
          { name: 'PostgreSQL', context: 'Transactions, indexing strategies & relational tuning', status: 'learning' },
          { name: 'Redis', context: 'Caching patterns & rate-limiting primitives', status: 'learning' },
          { name: 'Docker', context: 'Containerized local environments & reproducible builds', status: 'learning' },
          { name: 'System Design', context: 'Queues, horizontal scaling & reliability trade-offs', status: 'learning' },
          { name: 'Automated Testing', context: 'Integration & API contract testing workflows', status: 'learning' },
        ],
      },
    ] satisfies SkillCategory[],
  },

  projects: {
    items: [
      {
        id: 'dev-ai-blog',
        index: '01',
        title: 'Dev AI Blog',
        category: 'Full-Stack',
        featured: true,
        status: 'Featured Project · Editable Details',
        tagline:
          'Full-stack MERN publishing platform combining structured blogging workflows with server-side AI-assisted drafting.',
        problem:
          'Technical writers often juggle separate drafting tools, markdown editors, and publishing dashboards. Dev AI Blog brings article authoring, AI-assisted outlining/drafting, and clean content management into a single workflow — while keeping API keys and generation logic safely on the server.',
        stack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'REST API', 'JWT Auth', 'AI API'],
        // TODO: Add your exact role, team context, and the modules you authored.
        implementation: [
          'Separated backend routes, controllers, services, and database models to keep AI integration decoupled from core CRUD publishing logic.',
          'Implemented authenticated workflows for creating, editing, saving drafts, and publishing technical articles with ownership checks.',
          'Moved AI drafting requests behind Express middleware so provider credentials never touch the client bundle.',
          'Designed responsive React reading and authoring views backed by structured loading, empty, and error states.',
        ],
        challenges: [
          {
            title: 'Unpredictable external AI responses',
            approach:
              'Wrapped provider calls in normalized server-side adapters with clear error mapping so upstream timeouts or malformed outputs surface gracefully to the editor.',
          },
          {
            title: 'Separating draft iteration from published content',
            approach:
              'Modeled article lifecycle states explicitly so writers can generate, refine, and review drafts before exposing them to public feed queries.',
          },
          {
            title: 'Keeping list payloads lean',
            approach:
              'Projected summary fields for index and feed views instead of returning full article bodies on every list request.',
          },
        ],
        architecture: [
          { label: 'React Editor & Feed', detail: 'Drafting UI, markdown preview, auth state' },
          { label: 'Express REST API', detail: 'Validation, auth guards, normalized errors' },
          { label: 'AI Service Adapter', detail: 'Server-side prompt handling & key isolation' },
          { label: 'MongoDB Persistence', detail: 'Users, drafts, published articles & tags' },
        ],
        // TODO: Add your real repository and deployment URLs
        githubUrl: '',
        liveUrl: '',
        note: 'Core architecture narrative reflects a standard MERN + AI blog pattern. Update stack tags, challenges, and links once you share your final repo details.',
      },
      {
        id: 'sample-backend-api',
        index: '02',
        title: 'Backend API Project',
        category: 'Backend',
        status: 'Sample Slot · Replace Later',
        isPlaceholder: true,
        tagline:
          'Dedicated slot for a backend-heavy API, authentication service, or data-intensive project you want recruiters to inspect.',
        problem:
          'Replace with the specific engineering problem your project solves — for example, workflow orchestration, role-based access control, webhook processing, or query-heavy reporting.',
        stack: ['Node.js', 'Express.js', 'MongoDB', 'REST API', 'Postman'],
        contribution:
          'Replace with your exact responsibilities: schema design, endpoint contracts, auth middleware, testing, or deployment setup.',
        implementation: [
          'Document your key API endpoints, request/response conventions, and validation layer here.',
          'Note how you structured data models, indexes, and error handling.',
          'Highlight any security or reliability decisions (rate limiting, env handling, idempotency).',
        ],
        challenges: [
          {
            title: 'Primary technical bottleneck',
            approach: 'Explain the trade-off you evaluated and why you chose your final implementation.',
          },
          {
            title: 'Edge case or failure mode',
            approach: 'Describe how you guarded against invalid inputs, race conditions, or partial failures.',
          },
        ],
        architecture: [
          { label: 'HTTP Interface', detail: 'Versioned REST endpoints & validation' },
          { label: 'Auth & Policy Layer', detail: 'Access control & rate boundaries' },
          { label: 'Domain Services', detail: 'Core business rules & integrations' },
          { label: 'Persistence Layer', detail: 'Schema, indexes & audit timestamps' },
        ],
        githubUrl: '',
        liveUrl: '',
        note: 'Editable placeholder slot — no metrics or achievements invented.',
      },
      {
        id: 'sample-fullstack-app',
        index: '03',
        title: 'Full-Stack Application',
        category: 'Full-Stack',
        status: 'Sample Slot · Replace Later',
        isPlaceholder: true,
        tagline:
          'Dedicated slot for a second full-stack application demonstrating end-to-end state management, persistence, and clean UX.',
        problem:
          'Replace with a concise summary of who uses this tool, what manual workflow it improves, and why a full-stack architecture was the right fit.',
        stack: ['React', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB'],
        contribution:
          'Replace with your contribution across database modeling, backend routes, UI architecture, and deployment.',
        implementation: [
          'Outline how client state stays synchronized with server mutations and validation feedback.',
          'Document key reusable components or backend helpers you created.',
          'Summarize deployment workflow and environment configuration.',
        ],
        challenges: [
          {
            title: 'State & data consistency',
            approach: 'Describe how you prevented stale views or inconsistent database updates.',
          },
        ],
        architecture: [
          { label: 'React Client', detail: 'Responsive UI & typed API client' },
          { label: 'REST Endpoints', detail: 'Resource CRUD & pagination' },
          { label: 'Validation Layer', detail: 'Shared contract assumptions' },
          { label: 'Database', detail: 'Structured collections & queries' },
        ],
        githubUrl: '',
        liveUrl: '',
        note: 'Editable placeholder slot — swap with your real project when ready.',
      },
    ] satisfies Project[],
  },

  experience: {
    index: '04',
    eyebrow: 'Experience & Journey',
    headline: 'Where I have applied the fundamentals.',
    subheadline:
      'Structured placeholders for your internship and engineering education. Share your real dates, organizations, and takeaways whenever ready to update them.',
    items: [
      {
        id: 'internship-placeholder',
        type: 'work',
        period: 'YYYY — YYYY · Placeholder',
        role: 'Full-Stack Developer Intern',
        organization: 'Company Name (To be updated)',
        location: 'Remote / City',
        isPlaceholder: true,
        summary:
          'Hands-on internship slot covering frontend feature delivery, backend API work, and collaborative software development workflows.',
        responsibilities: [
          'Replace with the actual features, modules, or endpoints you built or maintained during the internship.',
          'Include specific backend work such as database queries, API integration, validation, or bug fixes.',
          'Note collaboration practices such as Git code reviews, issue tracking, or sprint cycles.',
        ],
        technologies: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Git'],
        lessons:
          'Replace with your honest biggest takeaway — e.g., working inside an existing codebase, debugging real data issues, or communicating trade-offs with mentors.',
      },
      {
        id: 'education-placeholder',
        type: 'education',
        period: 'YYYY — YYYY · Placeholder',
        role: 'B.Tech / Engineering Degree (To be updated)',
        organization: 'Institution Name (To be updated)',
        location: 'City, India',
        isPlaceholder: true,
        summary:
          'Undergraduate engineering foundation focused on computer science fundamentals, programming, databases, and systems thinking.',
        responsibilities: [
          'Update with your exact degree, branch/major, expected or completed graduation year, and relevant coursework.',
          'Add notable academic projects, clubs, or technical workshops if you want them highlighted.',
        ],
        technologies: ['Data Structures', 'DBMS', 'Operating Systems', 'Computer Networks', 'OOP'],
        lessons:
          'Building strong core fundamentals alongside practical MERN projects to bridge classroom concepts with production software.',
      },
      {
        id: 'backend-focus-milestone',
        type: 'milestone',
        period: 'Ongoing',
        role: 'Deepening Backend & Architecture Focus',
        organization: 'Independent Study & Project Builds',
        location: 'Self-Directed',
        summary:
          'Intentionally transitioning from broad full-stack delivery toward stronger backend engineering judgment.',
        responsibilities: [
          'Studying relational modeling with PostgreSQL, caching concepts with Redis, and containerized setups with Docker.',
          'Reviewing API design principles, authentication security basics, and system failure modes.',
        ],
        technologies: ['PostgreSQL', 'Redis', 'Docker', 'System Design'],
        lessons:
          'Treat every side project as an exercise in clean contracts, honest documentation, and maintainable structure.',
      },
    ] satisfies ExperienceItem[],
  },

  beyondCode: {
    index: '05',
    eyebrow: 'Beyond Code',
    headline: 'A few things that sharpen how I think.',
    items: [
      {
        id: 'f1',
        index: '01',
        title: 'Formula 1',
        subtitle: 'Precision, strategy & iteration',
        description:
          'Drawn to the engineering discipline behind race weekends — telemetry feedback loops, pit-wall strategy under constraints, and how marginal improvements compound.',
        visual: 'circuit',
      },
      {
        id: 'football',
        index: '02',
        title: 'Football',
        subtitle: 'Systems, spacing & teamwork',
        description:
          'Appreciating the sport through structure and decision-making — how roles interact across the pitch, reading momentum, and staying composed under pressure.',
        visual: 'tactics',
      },
      {
        id: 'curiosity',
        index: '03',
        title: 'How Things Work',
        subtitle: 'Under-the-hood curiosity',
        description:
          'The same habit that pulls me toward backend engineering: opening the hood on everyday tools, databases, and mechanical systems to understand what makes them reliable.',
        visual: 'internals',
      },
    ] satisfies InterestItem[],
  },

  contact: {
    index: '06',
    eyebrow: 'Contact',
    headline: "Let's build something meaningful.",
    description:
      'Open to backend-focused roles, full-stack opportunities, internships, and thoughtful engineering conversations.',
  },
} as const
