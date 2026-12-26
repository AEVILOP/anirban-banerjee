import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { JourneyRoad } from './JourneyRoad'
import { PORTFOLIO, type ExperienceItem, type Project } from '@/data/portfolio'

import './journey.css'

interface Chapter {
  id: string
  label: string
  title: string
  content: ReactNode
}

function EntryNotes({ item }: { item: ExperienceItem }) {
  return (
    <details className="journey-details">
      <summary>{item.type === 'milestone' ? 'Study notes' : 'More about this chapter'}</summary>
      <ul>{item.responsibilities.map((point) => <li key={point}>{point}</li>)}</ul>
      <p>{item.lessons}</p>
    </details>
  )
}

function chaptersFor(project: Project | undefined, onSelect: (project: Project) => void): Chapter[] {
  const { profile, experience, beyondCode } = PORTFOLIO
  const allExperience: ExperienceItem[] = experience.items
  const published = allExperience.filter((item) => !item.isPlaceholder)
  const education = published.filter((item) => item.type === 'education')
  const chapters: Chapter[] = [
    {
      id: 'profile', label: 'Profile', title: profile.name,
      content: <><p>{PORTFOLIO.about.paragraphs[0]}</p><p className="journey-byline">{profile.role} · {profile.availability}</p></>,
    },
    {
      id: 'college', label: 'College', title: education[0]?.organization ?? 'My college years',
      content: education.length ? education.map((item, index) => (
        <div key={item.id}>
          {index > 0 && <h4>{item.organization}</h4>}
          <p className="journey-byline">{item.role} · {item.period}</p>
          <p>{item.summary}</p>
          <EntryNotes item={item} />
        </div>
      )) : <p>My campus story is coming soon.</p>,
    },
  ]
  if (project) {
    chapters.push({
      id: 'project', label: 'Project work', title: project.title,
      content: <><p>{project.tagline}</p>
        <a className="journey-link" href={'#case-study/' + project.id} onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onSelect(project)
        }}>Read the case study <ArrowUpRight size={16} aria-hidden="true" /></a></>,
    })
  }
  for (const item of published.filter((entry) => entry.type !== 'education')) {
    chapters.push({
      id: item.id, label: item.period, title: item.role,
      content: <><p>{item.summary}</p><p className="journey-byline">{item.organization}</p>
        <ul className="tag-list" aria-label="Topics">{item.technologies.map((name) => <li key={name}>{name}</li>)}</ul>
        <EntryNotes item={item} /></>,
    })
  }
  chapters.push({
    id: 'interests', label: 'Beyond code', title: 'After hours',
    content: <>{beyondCode.items.map((item) => (
      <details className="journey-details" key={item.id}>
        <summary>{item.title}</summary><p>{item.description}</p>
      </details>
    ))}</>,
  })
  return chapters
}

export function Journey({ project, onSelectProject }: { project?: Project; onSelectProject: (project: Project) => void }) {
  const chapters = chaptersFor(project, onSelectProject)
  const sectionRef = useRef<HTMLElement>(null)
  const map = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.journey-opening',
          start: 'top 80%',
          once: true,
        },
      })
      tl.from('#journey-heading', {
        y: 30,
        opacity: 0,
        duration: 0.78,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }).from(
        '.journey-opening nav a',
        {
          y: 16,
          opacity: 0,
          duration: 0.52,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        '-=0.45',
      )

      const chapterTags = gsap.utils.toArray<HTMLElement>('.journey-chapters > li')
      chapterTags.forEach((chapterEl) => {
        const pills = chapterEl.querySelectorAll('.tag-list li')
        if (!pills.length) return
        gsap.from(pills, {
          y: 10,
          opacity: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: chapterEl,
            start: 'top 76%',
            once: true,
          },
        })
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [chapters.length])

  return (
    <section ref={sectionRef} id="journey" className="site-section journey" aria-labelledby="journey-heading" tabIndex={-1}>
      <header className="container journey-opening">
        <h2 id="journey-heading">My journey<span aria-hidden="true">.</span></h2>
        <nav aria-label="Journey chapters">{chapters.map((chapter) => (
          <a key={chapter.id} href={'#journey-' + chapter.id}>{chapter.label}</a>
        ))}</nav>
      </header>
      <div className="container journey-map" ref={map}>
        <JourneyRoad map={map} chapterCount={chapters.length} />
        <ol className="journey-chapters">
          {chapters.map((chapter) => (
            <li id={'journey-' + chapter.id} data-chapter={chapter.id} key={chapter.id} tabIndex={-1}>
              <article>
                <i className="journey-turn" aria-hidden="true" />
                <p className="journey-label">{chapter.label}</p>
                <h3>{chapter.title}</h3>
                {chapter.content}
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
