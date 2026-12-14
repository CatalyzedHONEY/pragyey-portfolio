
import { useEffect, useState } from 'react'
import type { SkillCategory } from '../data/skills'
import { getSkills } from '../lib/queries'

const CATEGORY_LABELS: Record<string, string> = {
  languages: 'Programming Languages',
  frontend: 'Frontend',
  backend: 'Backend',
  'ai-ml': 'AI / ML',
  tools: 'Tools',
  other: 'Other',
}

function formatCategoryLabel(raw: string | undefined) {
  const key = raw?.trim()
  if (!key) return 'General'
  return CATEGORY_LABELS[key] || key
}

export function useSkills() {
  const [skills, setSkills] = useState<SkillCategory[]>([])
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    let active = true

    getSkills()
      .then((data) => {
        if (!active) return

        const grouped = (data ?? []).reduce<SkillCategory[]>((result, skill) => {
          const name = skill.name?.trim()
          if (!name) return result

          const category = formatCategoryLabel(skill.category)
          const existing = result.find((item) => item.category === category)
          const proficiency = skill.proficiency?.trim() || undefined

          if (existing) {
            if (!existing.skills.some((entry) => entry.name === name)) {
              existing.skills.push({ name, proficiency })
            }
          } else {
            result.push({
              category,
              skills: [{ name, proficiency }],
            })
          }

          return result
        }, [])

        setSkills(grouped)
        setSettled(true)
      })
      .catch((error) => {
        console.error('Unable to load Sanity skills:', error)
        if (active) setSettled(true)
      })

    return () => {
      active = false
    }
  }, [])

  return { skills, settled }
}
