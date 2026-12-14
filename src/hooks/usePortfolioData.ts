
import { useEffect, useSyncExternalStore } from 'react'
import { profile as fallbackProfile } from '../data/profile'
import { safeHttpUrl } from '../lib/formatDate'
import { getProfile, type SanityProfile } from '../lib/queries'
import { safeImageUrl } from '../lib/sanity'

export interface PortfolioProfileData {
  fullName: string
  firstName: string
  lastName: string
  role: string
  tagline: string
  introduction: string
  portrait: string
  email: string
  github: string
  linkedin: string
  resume: string
  location: string
  availability: string
}

const defaultProfile: PortfolioProfileData = {
  fullName: fallbackProfile.name,
  firstName: fallbackProfile.firstName,
  lastName: fallbackProfile.lastName,
  role: fallbackProfile.role,
  tagline: fallbackProfile.tagline,
  introduction: fallbackProfile.introduction,
  portrait: '',
  email: fallbackProfile.email,
  github: fallbackProfile.github,
  linkedin: fallbackProfile.linkedin,
  resume: fallbackProfile.resume,
  location: '',
  availability: '',
}

function mapProfile(
  data: SanityProfile | null,
  previous: PortfolioProfileData,
): PortfolioProfileData {
  if (!data) {
    return {
      ...previous,
      portrait: fallbackProfile.portrait,
    }
  }

  const fullName = data.fullName?.trim() || previous.fullName
  const nameParts = fullName.split(/\s+/).filter(Boolean)

  return {
    fullName,
    firstName: nameParts[0] || previous.firstName,
    lastName: nameParts.slice(1).join(' ') || previous.lastName,
    role: data.role?.trim() || previous.role,
    tagline: data.tagline?.trim() || previous.tagline,
    introduction: data.bio?.trim() || previous.introduction,
    portrait: safeImageUrl(data.portrait, 900) || fallbackProfile.portrait,
    email: data.email?.trim() ?? previous.email,
    github: safeHttpUrl(data.github) ?? '',
    linkedin: safeHttpUrl(data.linkedin) ?? '',
    resume: safeHttpUrl(data.resumeUrl) ?? '',
    location: data.location?.trim() || '',
    availability: data.availability?.trim() || '',
  }
}

let cachedProfile: PortfolioProfileData = defaultProfile
let inflight: Promise<void> | null = null
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return cachedProfile
}

function loadProfileOnce() {
  if (inflight) return

  inflight = getProfile()
    .then((data) => {
      cachedProfile = mapProfile(data, defaultProfile)
      listeners.forEach((listener) => listener())
    })
    .catch((error) => {
      console.error('Unable to load Sanity profile:', error)
      cachedProfile = { ...defaultProfile, portrait: fallbackProfile.portrait }
      listeners.forEach((listener) => listener())
      inflight = null
    })
}

export function usePortfolioProfile() {
  const profile = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  useEffect(() => {
    loadProfileOnce()
  }, [])

  return profile
}
