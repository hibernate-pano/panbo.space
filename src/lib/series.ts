import type { PostEntry } from './posts'
import { getAllPosts, getReadingTime, toPostPath } from './posts'

/**
 * A series is a curated reading path across posts that share the `series`
 * frontmatter field. The registry below holds the editorial framing (title,
 * tagline, chapter role) and the rest — chapters, order, reading time — is
 * derived from the posts themselves so the two can never drift apart.
 */
export type SeriesDef = {
  name: string
  slug: string
  href: string
  eyebrow: string
  /** Short role label per chapter, keyed by post slug. */
  parts: Record<string, string>
}

export const seriesRegistry: Record<string, SeriesDef> = {
  代谢健康: {
    name: '代谢健康',
    slug: 'health',
    href: '/health',
    eyebrow: '专题 · 运动与健康',
    parts: {
      '从胰岛素抵抗到2型糖尿病': '认识它',
      '2型糖尿病的治疗地图': '治疗它',
      '缓解与长期维持': '缓解它',
      '2型糖尿病的运动处方': '动起来',
      '运动与健康相互促进': '双向路',
      '血糖指标怎么看': '看懂它',
    },
  },
}

export type SeriesChapter = {
  post: PostEntry
  order: number
  part: string
  minutes: number
  href: string
}

export type SeriesView = {
  def: SeriesDef
  chapters: SeriesChapter[]
}

export const getSeriesDefByName = (name?: string): SeriesDef | null =>
  name ? (seriesRegistry[name] ?? null) : null

export const getSeriesPosts = (posts: PostEntry[], name: string): PostEntry[] =>
  posts
    .filter((post) => post.data.series === name)
    .sort((left, right) => {
      const leftOrder = left.data.seriesOrder ?? Number.MAX_SAFE_INTEGER
      const rightOrder = right.data.seriesOrder ?? Number.MAX_SAFE_INTEGER
      if (leftOrder !== rightOrder) return leftOrder - rightOrder
      return left.data.publishedAt.getTime() - right.data.publishedAt.getTime()
    })

export const getSeriesForPost = async (
  post: PostEntry,
): Promise<{ def: SeriesDef; chapters: SeriesChapter[]; index: number } | null> => {
  const def = getSeriesDefByName(post.data.series)
  if (!def) return null

  const all = await getAllPosts()
  const seriesPosts = getSeriesPosts(all, def.name)
  const chapters = seriesPosts.map((entry, i) => ({
    post: entry,
    order: i + 1,
    part: def.parts[entry.data.slug] ?? '章节',
    minutes: getReadingTime(entry.body ?? ''),
    href: toPostPath(entry),
  }))
  const index = chapters.findIndex((chapter) => chapter.post.data.slug === post.data.slug)

  return { def, chapters, index }
}

/** Every registered series that actually has posts, for the home page. */
export const getAllSeries = async (): Promise<SeriesView[]> => {
  const posts = await getAllPosts()
  const views: SeriesView[] = []

  for (const def of Object.values(seriesRegistry)) {
    const seriesPosts = getSeriesPosts(posts, def.name)
    if (seriesPosts.length === 0) continue
    views.push({
      def,
      chapters: seriesPosts.map((entry, i) => ({
        post: entry,
        order: i + 1,
        part: def.parts[entry.data.slug] ?? '章节',
        minutes: getReadingTime(entry.body ?? ''),
        href: toPostPath(entry),
      })),
    })
  }

  return views
}

export const getSeriesBySlug = async (slug: string): Promise<SeriesView | null> => {
  const def = Object.values(seriesRegistry).find((entry) => entry.slug === slug)
  if (!def) return null
  const all = await getAllSeries()
  return all.find((view) => view.def.slug === def.slug) ?? null
}
