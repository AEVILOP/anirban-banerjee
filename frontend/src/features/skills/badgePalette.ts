interface BadgePalette {
  accent: string
  logos?: string[]
  lightWell?: boolean
}

const palettes: Record<string, BadgePalette> = {
  // Languages
  JavaScript: { accent: '#F0DB4F', logos: ['javascript'] },
  'JavaScript (ES6+)': { accent: '#F0DB4F', logos: ['javascript'] },
  TypeScript: { accent: '#007ACC', logos: ['typescript'] },
  'C++': { accent: '#00599C', logos: ['cpp'] },
  Java: { accent: '#EA2D2E' },
  C: { accent: '#5C6BC0' },
  SQL: { accent: '#336791' },
  MySQL: { accent: '#00758F', logos: ['mysql'], lightWell: true },

  // Presentation Layer
  React: { accent: '#61DAFB', logos: ['react'] },
  HTML: { accent: '#E44D26', logos: ['html5'] },
  HTML5: { accent: '#E44D26', logos: ['html5'] },
  CSS: { accent: '#1572B6', logos: ['css3'] },
  CSS3: { accent: '#1572B6', logos: ['css3'] },
  Tailwind: { accent: '#38BDF8', logos: ['tailwindcss'] },
  'Tailwind CSS': { accent: '#38BDF8', logos: ['tailwindcss'] },
  Bootstrap: { accent: '#7952B3', logos: ['bootstrap'] },
  'Redux Toolkit': { accent: '#764ABC' },
  'React Router': { accent: '#CA4245', logos: ['react-router'], lightWell: true },
  Vite: { accent: '#BD34FE', logos: ['vitejs'] },

  // Application Layer
  'Node.js': { accent: '#539E43', logos: ['nodejs'] },
  'Express.js': { accent: '#777777', logos: ['express'], lightWell: true },
  'REST APIs': { accent: '#0D9488' },
  'RESTful APIs': { accent: '#50C6C2' },
  'Passport.js': { accent: '#34E27A' },
  OAuth: { accent: '#171916', logos: ['oauth'], lightWell: true },
  'JWT & Sessions': { accent: '#D63AFF', logos: ['jwt'] },

  // Data Layer
  MongoDB: { accent: '#439934', logos: ['mongodb'] },
  Mongoose: { accent: '#850000', logos: ['mongoose'], lightWell: true },
  PostgreSQL: { accent: '#336791', logos: ['postgresql'] },
  Redis: { accent: '#D82C20', logos: ['redis'] },
  Prisma: { accent: '#171916' },

  // Workflow & Deployment
  Git: { accent: '#F34F29', logos: ['git'] },
  GitHub: { accent: '#171916', logos: ['github'], lightWell: true },
  'Git & GitHub': { accent: '#F34F29', logos: ['git', 'github'], lightWell: true },
  'VS Code': { accent: '#007ACC', logos: ['vscode'] },
  'Chrome DevTools': { accent: '#4285F4' },
  Vercel: { accent: '#171916', logos: ['vercel'], lightWell: true },
  'Vercel / Cloud Hosting': { accent: '#171916', logos: ['vercel'], lightWell: true },
  Render: { accent: '#46E3B7' },
  Netlify: { accent: '#00C7B7' },
  Groq: { accent: '#F55036' },
  Postman: { accent: '#F37036', logos: ['postman'] },
  Docker: { accent: '#00AADA', logos: ['docker'] },

  // Foundations
  'Input Validation': { accent: '#89CF78' },
  'Third-Party API Integration': { accent: '#E29D59' },
  'Controller–Service Pattern': { accent: '#AD95EA' },
  'SQL Fundamentals': { accent: '#69ACD5' },
  'Data Structures & Algorithms': { accent: '#D6B660' },
  'HTTP & Web Lifecycle': { accent: '#61BAE0' },
  'Object-Oriented Design': { accent: '#D98BAA' },
  'Debugging & Tracing': { accent: '#F68675' },
  'System Design': { accent: '#86AADF' },
  'Automated Testing': { accent: '#7DC7A2' },
}

export function badgePalette(name: string): BadgePalette {
  return palettes[name] ?? { accent: '#171916' }
}
