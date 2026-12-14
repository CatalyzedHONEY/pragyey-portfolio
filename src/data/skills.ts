export interface SkillEntry {
  name: string
  proficiency?: string
}

export interface SkillCategory {
  category: string
  skills: SkillEntry[]
}

export const skills: SkillCategory[] = []
