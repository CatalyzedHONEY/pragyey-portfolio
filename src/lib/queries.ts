
import { sanityClient, type SanityImage } from './sanity'

export interface SanityProfile {
  _id: string
  fullName?: string
  role?: string
  tagline?: string
  bio?: string
  portrait?: SanityImage
  email?: string
  github?: string
  linkedin?: string
  resumeUrl?: string
  location?: string
  availability?: string
}

export interface SanityProject {
  _id: string
  title?: string
  slug?: string
  shortDescription?: string
  description?:
    | Array<{
        _type?: string
        children?: Array<{ text?: string }>
      }>
    | string
  coverImage?: SanityImage
  screenshots?: SanityImage[]
  technologies?: string[]
  githubUrl?: string
  liveDemoUrl?: string
  featured?: boolean
  order?: number
  status?: string
}

export interface SanitySkill {
  _id: string
  name?: string
  category?: string
  proficiency?: string
  icon?: string
  order?: number
}

export interface SanityEducation {
  _id: string
  institution?: string
  degree?: string
  fieldOfStudy?: string
  startDate?: string
  endDate?: string
  currentlyPursuing?: boolean
  semester?: string
  gpa?: string
  description?: string
  order?: number
}

export interface SanityExperience {
  _id: string
  organization?: string
  role?: string
  employmentType?: string
  startDate?: string
  endDate?: string
  currentlyWorking?: boolean
  description?: string
  technologies?: string[]
  order?: number
}

export interface SanityAchievement {
  _id: string
  title?: string
  issuer?: string
  date?: string
  description?: string
  credentialUrl?: string
  certificateImage?: SanityImage
  order?: number
}

export async function getProfile() {
  return sanityClient.fetch<SanityProfile | null>(`
    *[_type == "profile"] | order(_updatedAt desc)[0] {
      _id,
      fullName,
      role,
      tagline,
      bio,
      portrait,
      email,
      github,
      linkedin,
      "resumeUrl": resume.asset->url,
      location,
      availability
    }
  `)
}

export async function getProjects() {
  return sanityClient.fetch<SanityProject[]>(`
    *[_type == "project"] | order(order asc) {
      _id,
      title,
      "slug": slug.current,
      shortDescription,
      description,
      coverImage,
      screenshots,
      technologies,
      githubUrl,
      liveDemoUrl,
      featured,
      order,
      status
    }
  `)
}

export async function getSkills() {
  return sanityClient.fetch<SanitySkill[]>(`
    *[_type == "skill"] | order(order asc) {
      _id,
      name,
      category,
      proficiency,
      icon,
      order
    }
  `)
}

export async function getEducation() {
  return sanityClient.fetch<SanityEducation[]>(`
    *[_type == "education"] | order(order asc) {
      _id,
      institution,
      degree,
      fieldOfStudy,
      startDate,
      endDate,
      currentlyPursuing,
      semester,
      gpa,
      description,
      order
    }
  `)
}

export async function getExperience() {
  return sanityClient.fetch<SanityExperience[]>(`
    *[_type == "experience"] | order(order asc) {
      _id,
      organization,
      role,
      employmentType,
      startDate,
      endDate,
      currentlyWorking,
      description,
      technologies,
      order
    }
  `)
}

export async function getAchievements() {
  return sanityClient.fetch<SanityAchievement[]>(`
    *[_type == "achievement"] | order(order asc) {
      _id,
      title,
      issuer,
      date,
      description,
      credentialUrl,
      certificateImage,
      order
    }
  `)
}
