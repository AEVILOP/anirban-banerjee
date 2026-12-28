/** Portfolio content based on the supplied public profile details. */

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
  group?: string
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
  problem?: string
  stack: string[]
  contribution?: string
  implementation: string[]
  challenges?: {
    title: string
    approach: string
  }[]
  architecture?: ProjectArchStep[]
  githubUrl?: string
  liveUrl?: string
  mediaUrl?: string
  mediaType?: 'auto' | 'image' | 'video'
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

export const PORTFOLIO = {
  profile: {
    name: 'Anirban Banerjee',
    initials: 'AB',
    portraitUrl: 'anirban-sketch.webp',
    role: 'Full-Stack Developer',
    direction: 'MERN Stack and AI Integration',
    stackSummary: 'MERN Stack',
    email: 'anirbanbanerjee481@gmail.com',
    emailIsPlaceholder: false,
    location: 'Greater Kolkata Area',
    timezone: 'IST ? UTC+5:30',
    availability: 'Open to frontend, full-stack, and React developer roles',
    resumeUrl: '',
    heroHeadline: 'Full-stack developer working with MERN and AI integrations.',
    heroDescription:
      'I work with MongoDB, Express, React, and Node.js. DevBlog.AI is my featured MERN project with AI integration.',
  },

  nav: [
    { label: 'About', href: '#about', index: '01' },
    { label: 'Skills', href: '#skills', index: '02' },
    { label: 'Projects', href: '#projects', index: '03' },
    { label: 'Education', href: '#journey-college', index: '04' },
    { label: 'Journey', href: '#journey', index: '05' },
    { label: 'Contact', href: '#contact', index: '06' },
  ],

  socials: {
    github: {
      label: 'GitHub',
      href: 'https://github.com/AEVILOP',
      handle: 'github.com/AEVILOP',
      isPlaceholder: false,
    } satisfies SocialLink,
    linkedin: {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/anirban-banerjee-7a131224a/',
      handle: 'linkedin.com/in/anirban-banerjee-7a131224a',
      isPlaceholder: false,
    } satisfies SocialLink,
  },

  about: {
    paragraphs: [
      'I?m Anirban Banerjee, a full-stack developer in the Greater Kolkata Area. I work with the MERN stack and AI integrations.',
    ],
  },

  skills: {
    categories: [
      {
        id: 'languages',
        index: '01',
        title: 'Languages',
        description: 'Core programming and query languages.',
        status: 'used',
        items: [
          { name: 'JavaScript', group: 'Web & Runtime', context: 'Primary language across React UI and Node.js services', status: 'used' },
          { name: 'TypeScript', group: 'Web & Runtime', context: 'Strict static typing for React components and Express APIs', status: 'used' },
          { name: 'C++', group: 'Systems & DSA', context: 'Problem solving, STL, and core algorithms', status: 'used' },
          { name: 'Java', group: 'Systems & DSA', context: 'Object-oriented programming and coursework', status: 'used' },
          { name: 'C', group: 'Systems & DSA', context: 'Foundational systems and procedural programming', status: 'used' },
          { name: 'SQL', group: 'Query Language', context: 'Relational queries, joins, and schema design', status: 'used' },
        ],
      },
      {
        id: 'presentation',
        index: '02',
        title: 'Presentation Layer',
        description: 'Client UI architecture, styling, routing, and state.',
        status: 'used',
        items: [
          { name: 'React', group: 'UI Frameworks & Markup', context: 'Component architecture, hooks, and interactive UI', status: 'used' },
          { name: 'HTML', group: 'UI Frameworks & Markup', context: 'Semantic document structure and accessibility', status: 'used' },
          { name: 'CSS', group: 'Styling Systems', context: 'Responsive layout, grid, and custom visual systems', status: 'used' },
          { name: 'Tailwind', group: 'Styling Systems', context: 'Utility-first styling and design system workflows', status: 'used' },
          { name: 'Bootstrap', group: 'Styling Systems', context: 'Rapid responsive layout and UI scaffolding', status: 'used' },
          { name: 'Redux Toolkit', group: 'State & Routing', context: 'Predictable global client state and async slices', status: 'used' },
          { name: 'React Router', group: 'State & Routing', context: 'Client-side routing, nested layouts, and navigation', status: 'used' },
        ],
      },
      {
        id: 'application',
        index: '03',
        title: 'Application Layer',
        description: 'Server runtime, REST APIs, and authentication flows.',
        status: 'used',
        items: [
          { name: 'Node.js', group: 'Runtime & Frameworks', context: 'Asynchronous server runtime for APIs and backend jobs', status: 'used' },
          { name: 'Express.js', group: 'Runtime & Frameworks', context: 'Routing, middleware pipelines, and REST services', status: 'used' },
          { name: 'REST APIs', group: 'API Design & Architecture', context: 'Resource-oriented HTTP APIs, status codes, and validation', status: 'used' },
          { name: 'Passport.js', group: 'Auth & Security', context: 'Authentication strategies and session middleware', status: 'used' },
          { name: 'OAuth', group: 'Auth & Security', context: 'GitHub OAuth & delegated third-party login flows', status: 'used' },
        ],
      },
      {
        id: 'data',
        index: '04',
        title: 'Data Layer',
        description: 'MongoDB, Mongoose, PostgreSQL, and SQL persistence.',
        status: 'used',
        items: [
          { name: 'MongoDB', group: 'NoSQL & ODM', context: 'Document storage and indexing in the MERN stack', status: 'used' },
          { name: 'Mongoose', group: 'NoSQL & ODM', context: 'ODM schemas, validation, and data modeling', status: 'used' },
          { name: 'PostgreSQL', group: 'Relational & SQL', context: 'Structured relational persistence and ACID integrity', status: 'used' },
          { name: 'SQL', group: 'Relational & SQL', context: 'Relational querying, migrations, and normalization', status: 'used' },
        ],
      },
      {
        id: 'workflow',
        index: '05',
        title: 'Developer Workflow',
        description: 'Version control, editor tooling, and debugging.',
        status: 'used',
        items: [
          { name: 'Git', group: 'Version Control', context: 'Version control, branching, and release hygiene', status: 'used' },
          { name: 'GitHub', group: 'Version Control', context: 'Source hosting, PR reviews, and OAuth app workflows', status: 'used' },
          { name: 'VS Code', group: 'IDE & Diagnostics', context: 'Primary IDE, TypeScript tooling, and debugging', status: 'used' },
          { name: 'Chrome DevTools', group: 'IDE & Diagnostics', context: 'Network tracing, layout inspection, and perf profiling', status: 'used' },
        ],
      },
      {
        id: 'deployment',
        index: '06',
        title: 'Deployment & Integrations',
        description: 'Cloud hosting and LLM inference integrations.',
        status: 'used',
        items: [
          { name: 'Vercel', group: 'Cloud Hosting', context: 'Frontend SPA hosting and preview deployments', status: 'used' },
          { name: 'Render', group: 'Cloud Hosting', context: 'Node.js backend and API cloud hosting', status: 'used' },
          { name: 'Netlify', group: 'Cloud Hosting', context: 'Static builds, redirects, and edge hosting', status: 'used' },
          { name: 'Groq', group: 'AI Services', context: 'Fast LLM inference powering AI features in DevBlog.AI', status: 'used' },
        ],
      },
    ] satisfies SkillCategory[],
  },

  projects: {
    items: [
      {
        id: 'dev-ai-blog',
        index: '01',
        title: 'DevBlog.AI',
        category: 'Full-Stack',
        featured: true,
        isPlaceholder: false,
        status: 'Featured project',
        tagline: 'A MERN publishing platform with integrated AI features.',
        stack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'Groq', 'Gemini', 'JWT', 'GitHub OAuth'],
        implementation: [
          'AI integration uses Groq with Gemini as a fallback.',
          'The REST API includes 17 endpoints.',
          'Authentication uses JWT and GitHub OAuth.',
          'Commit scoring weights each commit by position.',
        ],
        githubUrl: 'https://github.com/AEVILOP',
        liveUrl: 'https://github.com/AEVILOP',
        mediaUrl: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=900&h=1050&fit=crop',
        mediaType: 'image',
        note: 'LinkedIn describes DevBlog.AI as live. Project details are based on that profile description.',
      },
      {
        id: 'lorem-alpha',
        index: '02',
        title: 'Lorem Ipsum Alpha',
        category: 'Full-Stack',
        featured: false,
        isPlaceholder: false,
        status: 'Sample project',
        tagline: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.',
        stack: ['React', 'Tailwind', 'Redux Toolkit', 'Node.js', 'MongoDB'],
        implementation: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
          'Duis aute irure dolor in reprehenderit in voluptate velit esse.',
        ],
        githubUrl: 'https://github.com/AEVILOP',
        liveUrl: 'https://vercel.com',
        mediaUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900&h=1050&fit=crop',
        mediaType: 'image',
        note: 'Sample placeholder entry — edit or replace anytime from /admin.',
      },
      {
        id: 'lorem-beta',
        index: '03',
        title: 'Lorem Ipsum Beta',
        category: 'Backend',
        featured: false,
        isPlaceholder: false,
        status: 'Sample project',
        tagline: 'Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.',
        stack: ['Node.js', 'Express.js', 'Passport.js', 'OAuth', 'PostgreSQL'],
        implementation: [
          'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit.',
          'Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.',
          'Ut enim ad minima veniam, quis nostrum exercitationem ullam.',
        ],
        githubUrl: 'https://github.com/AEVILOP',
        liveUrl: 'https://render.com',
        mediaUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&h=1050&fit=crop',
        mediaType: 'image',
        note: 'Sample placeholder entry — edit or replace anytime from /admin.',
      },
      {
        id: 'lorem-gamma',
        index: '04',
        title: 'Lorem Ipsum Gamma',
        category: 'Systems',
        featured: false,
        isPlaceholder: false,
        status: 'Sample project',
        tagline: 'At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum.',
        stack: ['TypeScript', 'React Router', 'Express.js', 'Mongoose', 'Groq'],
        implementation: [
          'Et harum quidem rerum facilis est et expedita distinctio.',
          'Nam libero tempore, cum soluta nobis est eligendi optio cumque.',
          'Temporibus autem quibusdam et aut officiis debitis aut rerum.',
        ],
        githubUrl: 'https://github.com/AEVILOP',
        liveUrl: 'https://netlify.com',
        mediaUrl: 'https://images.unsplash.com/photo-1444927714506-8492d94b4e3d?w=900&h=1050&fit=crop',
        mediaType: 'image',
        note: 'Sample placeholder entry — edit or replace anytime from /admin.',
      },
    ] satisfies Project[],
  },

  experience: {
    items: [
      {
        id: 'narula-institute-of-technology',
        type: 'education',
        period: '2021?2025',
        role: 'B.Tech in Electronic and Communications Engineering Technology',
        organization: 'Narula Institute of Technology (NiT)',
        location: '',
        summary: 'Grade 8.04',
        responsibilities: [],
        technologies: [],
        lessons: '',
      },
    ] as ExperienceItem[],
  },

  contact: {
    headline: 'Let?s get in touch.',
    description: 'I?m open to frontend, full-stack, and React developer roles.',
  },
} as const
