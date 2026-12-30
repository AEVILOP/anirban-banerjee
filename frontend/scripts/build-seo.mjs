import { readFile, writeFile } from 'node:fs/promises'

const config = JSON.parse(await readFile(new URL('../src/data/seo.json', import.meta.url), 'utf8'))
const output = new URL('../dist/', import.meta.url)
const template = await readFile(new URL('index.html', output), 'utf8')
const seoBlock = /<!-- page-seo:start -->[\s\S]*?<!-- page-seo:end -->/

if (!seoBlock.test(template)) throw new Error('Missing page metadata template in dist/index.html.')

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function metadata(path, page) {
  const url = config.origin + path
  const image = config.origin + config.image
  const tags = [
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}">`,
    `<meta name="robots" content="${page.index ? 'index, follow' : 'noindex, follow'}">`,
    `<link rel="canonical" href="${escape(url)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:site_name" content="${escape(config.name)}">`,
    `<meta property="og:url" content="${escape(url)}">`,
    `<meta property="og:title" content="${escape(page.title)}">`,
    `<meta property="og:description" content="${escape(page.description)}">`,
    `<meta property="og:image" content="${escape(image)}">`,
    `<meta property="og:image:alt" content="Portrait of ${escape(config.name)}">`,
    '<meta name="twitter:card" content="summary">',
    `<meta name="twitter:title" content="${escape(page.title)}">`,
    `<meta name="twitter:description" content="${escape(page.description)}">`,
    `<meta name="twitter:image" content="${escape(image)}">`,
  ]

  if (path === '/') {
    const profile = {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url,
      mainEntity: {
        '@type': 'Person',
        name: config.name,
        jobTitle: 'Full-Stack Developer',
        url,
        image,
        sameAs: config.profiles,
      },
    }
    tags.push(`<script type="application/ld+json">${JSON.stringify(profile).replaceAll('<', '\\u003c')}</script>`)
  }

  return tags.join('\n    ')
}

for (const [path, page] of Object.entries(config.pages)) {
  const file = path === '/' ? 'index.html' : `${path.slice(1)}.html`
  await writeFile(new URL(file, output), template.replace(seoBlock, () => metadata(path, page)))
}

const indexedUrls = Object.entries(config.pages)
  .filter(([, page]) => page.index)
  .map(([path]) => `  <url><loc>${escape(config.origin + path)}</loc></url>`)
  .join('\n')

await writeFile(new URL('sitemap.xml', output),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexedUrls}\n</urlset>\n`)
await writeFile(new URL('robots.txt', output), `User-agent: *\nAllow: /\n\nSitemap: ${config.origin}/sitemap.xml\n`)
