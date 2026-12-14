import { useRef, useState } from 'react'
import { useSkills } from '../hooks/useSkills'
import { useSectionReveal } from '../hooks/useSectionReveal'

export default function Skills() {
  const rootRef = useRef<HTMLElement>(null)
  const { skills, settled } = useSkills()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  useSectionReveal(rootRef, settled ? skills.length + 1 : 0)

  const categories = ['All', ...skills.map((group) => group.category)]
  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : 'All'
  const visibleGroups =
    activeCategory === 'All'
      ? skills
      : skills.filter((group) => group.category === activeCategory)

  return (
    <section
      ref={rootRef}
      id="skills"
      className="scroll-mt-28 border-b border-white/10 py-28 md:py-36"
    >
      <div className="container">
        <div className="mb-12 flex items-center gap-4">
          <span className="text-xs tracking-[0.3em] text-[#e5232d]">
            04 / SKILLS
          </span>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <div className="mb-12 flex flex-wrap items-end justify-between gap-6" data-reveal="heading">
          <div>
            <p className="editorial-font text-3xl italic text-white/50">
              {settled && skills.length === 0
                ? 'Tools in progress.'
                : 'Craft & fluency.'}
            </p>
            <h2 className="display-font mt-5 text-6xl leading-[0.95] md:text-8xl">
              CAPABILITIES
              <span className="text-[#e5232d]">.</span>
            </h2>
          </div>

          {skills.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition ${
                    activeCategory === category
                      ? 'border-[#e5232d] bg-[#e5232d]/15 text-white'
                      : 'border-white/15 text-white/50 hover:border-white/35 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>

        {settled && skills.length === 0 ? (
          <div
            data-reveal-stagger
            className="border-t border-white/15 pt-12"
          >
            <p
              data-reveal="item"
              className="text-sm uppercase tracking-[0.22em] text-white/40"
            >
              Not yet catalogued
            </p>
            <p
              data-reveal="item"
              className="editorial-font mt-6 max-w-lg text-2xl italic text-white/60"
            >
              A verified skills inventory will appear here once confirmed.
              Nothing invented for presentation.
            </p>
          </div>
        ) : (
          <div data-reveal-stagger className="grid gap-12 md:grid-cols-2">
            {visibleGroups.map((group) => (
              <div
                key={group.category}
                data-reveal="item"
                className="border-t border-white/15 pt-8"
              >
                <h3 className="text-xs uppercase tracking-[0.22em] text-[#d6ad54]">
                  {group.category}
                </h3>
                <ul className="mt-6 space-y-3">
                  {group.skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex items-center justify-between gap-4 border-b border-white/10 pb-3 text-sm text-white/80"
                    >
                      <span>{skill.name}</span>
                      {skill.proficiency && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
                          {skill.proficiency}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
