interface BadgePalette {
  accent: string
  logos?: string[]
  lightWell?: boolean
}

const palettes: Record<string, BadgePalette> = {
  React: { accent: '#61DAFB', logos: ['react'] },
  'JavaScript (ES6+)': { accent: '#F0DB4F', logos: ['javascript'] },
  TypeScript: { accent: '#007ACC', logos: ['typescript'] },
  'Tailwind CSS': { accent: '#38BDF8', logos: ['tailwindcss'] },
  HTML5: { accent: '#E44D26', logos: ['html5'] },
  CSS3: { accent: '#1572B6', logos: ['css3'] },
  Vite: { accent: '#BD34FE', logos: ['vitejs'] },
  'VS Code': { accent: '#007ACC', logos: ['vscode'] },
  'Git & GitHub': { accent: '#F34F29', logos: ['git', 'github'], lightWell: true },
  'Node.js': { accent: '#539E43', logos: ['nodejs'] },
  'Express.js': { accent: '#777777', logos: ['express'], lightWell: true },
  Postman: { accent: '#F37036', logos: ['postman'] },
  'Vercel / Cloud Hosting': { accent: '#171916', logos: ['vercel'], lightWell: true },
  Docker: { accent: '#00AADA', logos: ['docker'] },
  MongoDB: { accent: '#439934', logos: ['mongodb'] },
  Mongoose: { accent: '#850000', logos: ['mongoose'], lightWell: true },
  PostgreSQL: { accent: '#336791', logos: ['postgresql'] },
  Redis: { accent: '#D82C20', logos: ['redis'] },
  'JWT & Sessions': { accent: '#D63AFF' },
  'RESTful APIs': { accent: '#50C6C2' },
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
