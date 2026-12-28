import mongoose from 'mongoose'

const socialLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    href: { type: String, default: '' },
    handle: { type: String, default: '' },
    isPlaceholder: { type: Boolean, default: false },
  },
  { _id: false },
)

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    index: { type: String, default: '01' },
    title: { type: String, required: true },
    category: { type: String, enum: ['Full-Stack', 'Backend', 'Systems'], default: 'Full-Stack' },
    featured: { type: Boolean, default: false },
    status: { type: String, default: 'Featured project' },
    isPlaceholder: { type: Boolean, default: false },
    tagline: { type: String, default: '' },
    problem: { type: String, default: '' },
    stack: { type: [String], default: [] },
    contribution: { type: String, default: '' },
    implementation: { type: [String], default: [] },
    challenges: {
      type: [{ title: String, approach: String }],
      default: [],
    },
    architecture: {
      type: [{ label: String, detail: String }],
      default: [],
    },
    githubUrl: { type: String, default: '' },
    liveUrl: { type: String, default: '' },
    mediaUrl: { type: String, default: '' },
    mediaType: { type: String, enum: ['auto', 'image', 'video'], default: 'auto' },
    note: { type: String, default: '' },
  },
  { _id: false },
)

const experienceSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ['work', 'education', 'milestone'], default: 'work' },
    period: { type: String, default: '' },
    role: { type: String, required: true },
    organization: { type: String, default: '' },
    location: { type: String, default: '' },
    isPlaceholder: { type: Boolean, default: false },
    summary: { type: String, default: '' },
    responsibilities: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    lessons: { type: String, default: '' },
  },
  { _id: false },
)

const portfolioSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'main' },
    profile: {
      name: { type: String, required: true },
      initials: { type: String, default: 'AB' },
      portraitUrl: { type: String, default: 'anirban-sketch.webp' },
      role: { type: String, default: '' },
      direction: { type: String, default: '' },
      stackSummary: { type: String, default: '' },
      email: { type: String, default: '' },
      emailIsPlaceholder: { type: Boolean, default: false },
      location: { type: String, default: '' },
      timezone: { type: String, default: '' },
      availability: { type: String, default: '' },
      resumeUrl: { type: String, default: '' },
      heroHeadline: { type: String, default: '' },
      heroDescription: { type: String, default: '' },
    },
    socials: {
      github: { type: socialLinkSchema, required: true },
      linkedin: { type: socialLinkSchema, required: true },
    },
    about: {
      eyebrow: { type: String, default: '01 / ABOUT ME' },
      heading: { type: String, default: 'About me' },
      paragraphs: { type: [String], default: [] },
      exploringNote: { type: String, default: '' },
    },
    projects: {
      items: { type: [projectSchema], default: [] },
    },
    experience: {
      items: { type: [experienceSchema], default: [] },
    },
    contact: {
      headline: { type: String, default: '' },
      description: { type: String, default: '' },
    },
    sectionVisibility: {
      hero: { type: Boolean, default: true },
      about: { type: Boolean, default: true },
      skills: { type: Boolean, default: true },
      projects: { type: Boolean, default: true },
      experience: { type: Boolean, default: true },
      journey: { type: Boolean, default: true },
      activity: { type: Boolean, default: true },
      footer: { type: Boolean, default: true },
      showWorkflowAndDeployment: { type: Boolean, default: false },
    },
    comingSoonPages: {
      beyondCode: { type: Boolean, default: true },
      projectsPage: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
)

export const Portfolio = mongoose.model('Portfolio', portfolioSchema)
