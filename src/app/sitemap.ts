import type { MetadataRoute } from 'next'
import { createPublicServerClient } from '@/lib/supabase-server'
import { areaHref, getAvailableAreas } from '@/lib/areas'
import { guideArticles, guideHref } from '@/lib/live-guide'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://live-stay-search.vercel.app'
  const supabase = createPublicServerClient()

  const { data: venues, error } = await supabase
    .from('venues')
    .select('id')
    .order('id')
    .returns<{ id: number }[]>()

  if (error) {
    console.error('サイトマップ用の会場取得に失敗:', error.message)
    throw new Error('サイトマップを生成できませんでした。')
  }

  const venueUrls: MetadataRoute.Sitemap = (venues ?? []).map(
    (venue) => ({
      url: `${baseUrl}/venues/${venue.id}`,
    })
  )

  const areaUrls: MetadataRoute.Sitemap = getAvailableAreas(
    new Set((venues ?? []).map((venue) => venue.id))
  ).map((area) => ({ url: `${baseUrl}${areaHref(area)}` }))

  return [
    {
      url: `${baseUrl}/`,
    },
    {
      url: `${baseUrl}/venues`,
    },
    {
      url: `${baseUrl}/faq`,
    },
    {
      url: `${baseUrl}/live-guide`,
    },
    ...guideArticles.map((article) => ({ url: baseUrl + guideHref(article.slug) })),
    ...areaUrls,
    ...venueUrls,
  ]
}
