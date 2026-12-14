
import { useEffect, useState } from 'react'
import { projects as fallbackProjects, type Project } from '../data/projects'
import { safeHttpUrl } from '../lib/formatDate'
import { getProjects, type SanityProject } from '../lib/queries'
import { safeImageUrl } from '../lib/sanity'

function extractDescription(item: SanityProject) {
  if (typeof item.description === 'string') {
    const trimmed = item.description.trim()
    if (trimmed) return trimmed
  } else if (Array.isArray(item.description)) {
    const paragraphs = item.description
      .map((block) =>
        (block.children?.map((child) => child.text ?? '').join('') ?? '').trim(),
      )
      .filter(Boolean)

    if (paragraphs.length > 0) return paragraphs.join('\n\n')
  }

  return item.shortDescription?.trim() || ''
}

function mapProject(item: SanityProject): Project | null {
  const title = item.title?.trim() ?? ''
  if (!title) return null

  const technologies = (item.technologies ?? [])
    .filter((tech): tech is string => typeof tech === 'string')
    .map((tech) => tech.trim())
    .filter(Boolean)

  const coverImage = safeImageUrl(item.coverImage, 1200) || ''
  const screenshots = (item.screenshots ?? [])
    .map((img) => safeImageUrl(img, 1400))
    .filter((url): url is string => Boolean(url))

  return {
    id: item._id,
    title,
    description: extractDescription(item),
    coverImage,
    screenshots,
    technologies,
    github: safeHttpUrl(item.githubUrl) ?? '',
    liveDemo: safeHttpUrl(item.liveDemoUrl) ?? '',
    status: item.status?.trim() || 'Status to be verified.',
  }
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>(fallbackProjects)
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    let active = true

    getProjects()
      .then((data) => {
        if (!active) return

        const mappedProjects = (data ?? [])
          .map(mapProject)
          .filter((item): item is Project => item !== null)

        if (mappedProjects.length > 0) setProjects(mappedProjects)
        setSettled(true)
      })
      .catch((error) => {
        console.error('Unable to load Sanity projects:', error)
        if (active) setSettled(true)
      })

    return () => {
      active = false
    }
  }, [])

  return { projects, settled }
}
