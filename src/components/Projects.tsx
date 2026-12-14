import { useEffect, useRef, useState } from 'react'
import { useProjects } from '../hooks/useProjects'
import type { Project } from '../data/projects'
import { useSectionReveal } from '../hooks/useSectionReveal'

function ProjectCover({
  project,
  index,
  onInspect,
}: {
  project: Project
  index: number
  onInspect: () => void
}) {
  const [failed, setFailed] = useState(false)
  const galleryCount =
    (project.coverImage ? 1 : 0) + project.screenshots.length

  return (
    <button
      type="button"
      onClick={onInspect}
      className="group relative block aspect-[4/3] w-full overflow-hidden border border-white/10 bg-[#171717] text-left transition hover:border-[#e5232d]/60"
    >
      {!failed && project.coverImage && (
        <img
          src={project.coverImage}
          alt={`${project.title} cover`}
          className="relative z-10 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          onError={() => setFailed(true)}
        />
      )}

      <div className="pointer-events-none absolute inset-0 z-0 flex flex-col justify-between p-6">
        <span className="text-[10px] uppercase tracking-[0.3em] text-white/40">
          {failed || !project.coverImage ? 'Replaceable cover image' : ''}
        </span>
        <span className="display-font text-5xl text-white/[0.08] transition-transform duration-700 ease-out group-hover:translate-y-[-4px] md:text-7xl">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      {galleryCount > 0 && (
        <span className="absolute bottom-3 right-3 z-20 border border-white/20 bg-black/75 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-white/80 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
          Inspect ({galleryCount}) ↗
        </span>
      )}
    </button>
  )
}

function ProjectModal({
  project,
  onClose,
}: {
  project: Project
  onClose: () => void
}) {
  const images = Array.from(
    new Set(
      [project.coverImage, ...project.screenshots].filter((src) => Boolean(src)),
    ),
  )
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
      else if (event.key === 'ArrowRight' && images.length > 1) {
        setSlide((prev) => (prev + 1) % images.length)
      } else if (event.key === 'ArrowLeft' && images.length > 1) {
        setSlide((prev) => (prev - 1 + images.length) % images.length)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [images.length, onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      className="fixed inset-0 z-[93] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md md:p-8"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-white/15 bg-[#0d0d0d] p-6 md:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="border border-[#e5232d]/50 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#e5232d]">
              {project.status}
            </span>
            <h3 className="display-font mt-4 text-3xl md:text-5xl">
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="border border-white/20 px-3.5 py-2 font-mono text-xs uppercase tracking-widest text-white/70 transition hover:border-[#e5232d] hover:text-white"
          >
            Close ×
          </button>
        </div>

        {images.length > 0 && (
          <div className="mt-6">
            <div className="relative aspect-[16/9] overflow-hidden border border-white/10 bg-[#141414]">
              <img
                src={images[slide]}
                alt={`${project.title} screenshot ${slide + 1}`}
                className="h-full w-full object-contain"
              />
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex items-center justify-between font-mono text-xs text-white/60">
                <button
                  type="button"
                  onClick={() =>
                    setSlide((prev) => (prev - 1 + images.length) % images.length)
                  }
                  className="border border-white/15 px-3 py-1.5 hover:border-[#e5232d] hover:text-white"
                >
                  ← Prev
                </button>
                <span>
                  {slide + 1} / {images.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSlide((prev) => (prev + 1) % images.length)}
                  className="border border-white/15 px-3 py-1.5 hover:border-[#e5232d] hover:text-white"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}

        <p className="mt-6 whitespace-pre-line text-sm leading-7 text-white/70">
          {project.description}
        </p>

        {project.technologies.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
            {project.technologies.map((tech) => (
              <li
                key={tech}
                className="border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white/70"
              >
                {tech}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default function Projects() {
  const rootRef = useRef<HTMLElement>(null)
  const { projects, settled } = useProjects()
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  useSectionReveal(rootRef, settled ? projects.length + 100 : 0)

  return (
    <section
      ref={rootRef}
      id="projects"
      className="scroll-mt-28 border-b border-white/10 py-28 md:py-36"
    >
      <div className="container">
        <div className="mb-12 flex items-center gap-4">
          <span className="text-xs tracking-[0.3em] text-[#e5232d]">
            05 / PROJECTS
          </span>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <div className="mb-20 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div data-reveal="heading">
            <p className="editorial-font text-3xl italic text-white/50">
              Selected work.
            </p>
            <h2 className="display-font mt-5 text-6xl leading-[0.95] md:text-8xl">
              PROJECTS
              <span className="text-[#e5232d]">.</span>
            </h2>
          </div>
          <p
            data-reveal="heading"
            className="max-w-xl self-end text-sm leading-7 text-white/50"
          >
            Concepts and systems under development. Status labels reflect what
            is currently known — completion is not assumed.
          </p>
        </div>

        <div className="space-y-0">
          {projects.map((project, index) => {
            const hasGithub = Boolean(project.github.trim())
            const hasLiveDemo = Boolean(project.liveDemo.trim())
            const hasTechnologies = project.technologies.length > 0
            const hasGallery =
              Boolean(project.coverImage) || project.screenshots.length > 0
            const isReversed = index % 2 === 1

            return (
              <article
                key={project.id}
                data-reveal="entry"
                className="grid gap-10 border-t border-white/15 py-16 lg:grid-cols-2 lg:gap-16"
              >
                <div className={isReversed ? 'lg:order-2' : ''}>
                  <ProjectCover
                    project={project}
                    index={index}
                    onInspect={() => setActiveProject(project)}
                  />
                </div>

                <div
                  className={`flex flex-col justify-center ${
                    isReversed ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-xs uppercase tracking-[0.22em] text-[#d6ad54]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="border border-[#e5232d]/50 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#e5232d] transition-colors duration-300">
                      {project.status}
                    </span>
                  </div>

                  <h3 className="display-font mt-6 text-4xl leading-none md:text-5xl">
                    {project.title}
                  </h3>

                  <p className="mt-6 max-w-md whitespace-pre-line text-sm leading-7 text-white/60">
                    {project.description}
                  </p>

                  {hasTechnologies && (
                    <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-6">
                      {project.technologies.map((tech) => (
                        <li
                          key={tech}
                          className="text-xs uppercase tracking-[0.16em] text-white/50"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  )}

                  {(hasGithub || hasLiveDemo || hasGallery) && (
                    <div className="mt-8 flex flex-wrap gap-4">
                      {hasGithub && (
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-white/30 px-6 py-3 text-xs font-semibold uppercase tracking-widest transition duration-300 hover:border-[#e5232d] hover:text-[#e5232d]"
                        >
                          GitHub ↗
                        </a>
                      )}
                      {hasLiveDemo && (
                        <a
                          href={project.liveDemo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#e5232d] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-white transition duration-300 hover:bg-white hover:text-black"
                        >
                          Live Demo ↗
                        </a>
                      )}
                      {hasGallery && (
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="border border-white/15 px-5 py-3 font-mono text-xs uppercase tracking-widest text-white/70 transition duration-300 hover:border-[#d6ad54] hover:text-[#d6ad54]"
                        >
                          Case Study
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {activeProject && (
        <ProjectModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
        />
      )}
    </section>
  )
}
