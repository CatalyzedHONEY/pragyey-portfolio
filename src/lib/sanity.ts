
import { createClient } from '@sanity/client'
import { createImageUrlBuilder } from '@sanity/image-url'

export interface SanityImage {
  asset?: {
    _ref?: string
  }
}

export const sanityClient = createClient({
  projectId: 'qpi7p311',
  dataset: 'production',
  apiVersion: '2025-02-19',
  useCdn: false,
  perspective: 'published',
})

const builder = createImageUrlBuilder(sanityClient)

export function urlFor(source: Parameters<typeof builder.image>[0]) {
  return builder.image(source).auto('format')
}

export function safeImageUrl(
  source: SanityImage | undefined | null,
  width: number,
  height?: number,
) {
  if (!source?.asset?._ref) return undefined

  try {
    const chain = urlFor(source).width(width)
    return (height ? chain.height(height) : chain).url()
  } catch {
    return undefined
  }
}
