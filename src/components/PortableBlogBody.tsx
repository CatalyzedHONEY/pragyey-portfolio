import { safeHttpUrl } from '../lib/formatDate'
import type { SanityBlogBlock } from '../lib/queries'
import { safeImageUrl } from '../lib/sanity'

export default function PortableBlogBody({
  blocks,
}: {
  blocks: SanityBlogBlock[]
}) {
  if (!blocks || blocks.length === 0) {
    return (
      <p className="text-sm italic text-white/50">
        No body paragraphs published yet.
      </p>
    )
  }

  return (
    <div className="space-y-5 text-base leading-8 text-white/80">
      {blocks.map((block, index) => {
        const key = block._key || `blk-${index}`

        if (block._type === 'image') {
          const imgUrl = safeImageUrl(block, 1200)
          if (!imgUrl) return null
          return (
            <figure key={key} className="my-8 overflow-hidden border border-white/10">
              <img src={imgUrl} alt="" className="w-full object-cover" />
            </figure>
          )
        }

        const markMap = new Map(
          (block.markDefs ?? []).map((def) => [def._key, def]),
        )

        const content = (block.children ?? []).map((span, sIdx) => {
          const spanKey = span._key || `${key}-s-${sIdx}`
          let node: React.ReactNode = span.text ?? ''
          const marks = span.marks ?? []

          for (const mark of marks) {
            if (mark === 'strong') {
              node = <strong className="font-semibold text-white">{node}</strong>
            } else if (mark === 'em') {
              node = <em className="italic text-white/90">{node}</em>
            } else if (mark === 'code') {
              node = (
                <code className="border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-xs text-[#ccff00]">
                  {node}
                </code>
              )
            } else {
              const def = markMap.get(mark)
              const href = safeHttpUrl(def?.href)
              if (href) {
                node = (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[#8b5cf6] underline-offset-4 transition hover:text-[#00d4ff]"
                  >
                    {node}
                  </a>
                )
              }
            }
          }

          return <span key={spanKey}>{node}</span>
        })

        if (block.style === 'h2') {
          return (
            <h2
              key={key}
              className="artist-display pt-4 text-2xl font-bold text-white md:text-3xl"
            >
              {content}
            </h2>
          )
        }

        if (block.style === 'h3') {
          return (
            <h3
              key={key}
              className="artist-display pt-2 text-xl font-semibold text-white/95"
            >
              {content}
            </h3>
          )
        }

        if (block.style === 'blockquote') {
          return (
            <blockquote
              key={key}
              className="editorial-font border-l-2 border-[#ff3b6b] bg-white/[0.03] py-3 pl-5 pr-4 text-2xl italic text-white/90"
            >
              {content}
            </blockquote>
          )
        }

        return <p key={key}>{content}</p>
      })}
    </div>
  )
}
