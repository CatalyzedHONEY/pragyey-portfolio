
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

export interface SanityPersonalSettings {
  _id: string
  codename?: string
  headline?: string
  manifesto?: string
  currentMood?: string
  gateTitle?: string
  gateMessage?: string
  requirePasskey?: boolean
  permissionContactNote?: string
  spotifyProfileUrl?: string
}

export interface SanitySpotifyItem {
  _id: string
  title?: string
  artist?: string
  kind?: string
  spotifyUrl?: string
  coverImage?: SanityImage
  mood?: string
  note?: string
  order?: number
}

export interface SanityMovieEntry {
  _id: string
  title?: string
  director?: string
  year?: number
  poster?: SanityImage
  posterUrl?: string
  rating?: number
  status?: string
  watchedDate?: string
  takeaway?: string
  order?: number
}

export interface SanityMediaMoment {
  _id: string
  title?: string
  mediaType?: string
  image?: SanityImage
  videoUrl?: string
  videoClipUrl?: string
  capturedAt?: string
  location?: string
  caption?: string
  order?: number
}

export interface SanityGymEntry {
  _id: string
  title?: string
  date?: string
  split?: string
  metrics?: string
  story?: string
  photo?: SanityImage
  videoUrl?: string
  order?: number
}

export interface SanityBlogBlock {
  _key?: string
  _type: string
  style?: string
  listItem?: string
  children?: Array<{
    _key?: string
    _type?: string
    text?: string
    marks?: string[]
  }>
  markDefs?: Array<{
    _key: string
    _type: string
    href?: string
  }>
  asset?: {
    _ref?: string
  }
}

export interface SanityBlogPost {
  _id: string
  title?: string
  slug?: string
  publishedAt?: string
  tag?: string
  coverImage?: SanityImage
  excerpt?: string
  body?: SanityBlogBlock[]
  featured?: boolean
}

export interface SanityPersonalInterest {
  _id: string
  title?: string
  category?: string
  description?: string
  externalUrl?: string
  order?: number
}

export interface PersonalParadigmBundle {
  settings: SanityPersonalSettings | null
  spotify: SanitySpotifyItem[]
  movies: SanityMovieEntry[]
  media: SanityMediaMoment[]
  gym: SanityGymEntry[]
  blogs: SanityBlogPost[]
  interests: SanityPersonalInterest[]
}

export async function getPersonalParadigmBundle() {
  return sanityClient.fetch<PersonalParadigmBundle>(`{
    "settings": *[_type == "personalSettings"] | order(_updatedAt desc)[0] {
      _id,
      codename,
      headline,
      manifesto,
      currentMood,
      gateTitle,
      gateMessage,
      requirePasskey,
      permissionContactNote,
      spotifyProfileUrl
    },
    "spotify": *[_type == "spotifyItem"] | order(order asc, _createdAt desc) {
      _id,
      title,
      artist,
      kind,
      spotifyUrl,
      coverImage,
      mood,
      note,
      order
    },
    "movies": *[_type == "movieEntry"] | order(order asc, watchedDate desc) {
      _id,
      title,
      director,
      year,
      poster,
      posterUrl,
      rating,
      status,
      watchedDate,
      takeaway,
      order
    },
    "media": *[_type == "mediaMoment"] | order(order asc, capturedAt desc) {
      _id,
      title,
      mediaType,
      image,
      videoUrl,
      "videoClipUrl": videoClip.asset->url,
      capturedAt,
      location,
      caption,
      order
    },
    "gym": *[_type == "gymEntry"] | order(order asc, date desc) {
      _id,
      title,
      date,
      split,
      metrics,
      story,
      photo,
      videoUrl,
      order
    },
    "blogs": *[_type == "blogPost"] | order(featured desc, publishedAt desc, _createdAt desc) {
      _id,
      title,
      "slug": slug.current,
      publishedAt,
      tag,
      coverImage,
      excerpt,
      body,
      featured
    },
    "interests": *[_type == "personalInterest"] | order(order asc, _createdAt desc) {
      _id,
      title,
      category,
      description,
      externalUrl,
      order
    }
  }`)
}
