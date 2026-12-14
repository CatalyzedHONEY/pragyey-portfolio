import { useEffect, useState } from 'react'

const SECTIONS = [
  { id: 'home', code: '00', label: 'Hero' },
  { id: 'about', code: '01', label: 'About' },
  { id: 'education', code: '02', label: 'Education' },
  { id: 'experience', code: '03', label: 'Experience' },
  { id: 'skills', code: '04', label: 'Skills' },
  { id: 'projects', code: '05', label: 'Projects' },
  { id: 'achievements', code: '06', label: 'Achievements' },
  { id: 'contact', code: '07', label: 'Contact' },
]

export default function ScrollSpine() {
  const [activeId, setActiveId] = useState('home')
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0
      setProgress(Math.round(ratio * 100))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: [0.1, 0.3, 0.6] },
    )

    SECTIONS.forEach(({ id }) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })

    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  return (
    <aside
      aria-label="Section progress"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
    >
      <span className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-white/35">
        {String(progress).padStart(2, '0')}%
      </span>

      <div className="flex flex-col items-end gap-2 border-r border-white/10 pr-2.5">
        {SECTIONS.map((section) => {
          const isActive = activeId === section.id

          return (
            <a
              key={section.id}
              href={`#${section.id}`}
              aria-label={`Jump to ${section.label}`}
              className="group flex items-center gap-2 py-0.5"
            >
              <span
                className={`font-mono text-[9px] uppercase tracking-[0.2em] transition-opacity duration-200 ${
                  isActive
                    ? 'text-[#e5232d] opacity-100'
                    : 'text-white/40 opacity-0 group-hover:opacity-100'
                }`}
              >
                {section.code}
              </span>
              <span
                className={`block transition-all duration-300 ${
                  isActive
                    ? 'h-[2px] w-4 bg-[#e5232d]'
                    : 'h-[1px] w-2 bg-white/25 group-hover:w-3 group-hover:bg-white/70'
                }`}
              />
            </a>
          )
        })}
      </div>
    </aside>
  )
}
