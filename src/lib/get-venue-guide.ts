import { cache } from 'react'
import {
  getVenueGuide,
  type VenueGuideData,
} from '@/data/venue-guides'
import { createPublicServerClient } from '@/lib/supabase-server'

type JsonRecord = Record<string, unknown>

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function hasStrings<K extends string>(
  value: unknown,
  keys: readonly K[]
): value is Record<K, string> {
  return isRecord(value) && keys.every((key) => isNonEmptyString(value[key]))
}

function isArrayOf<T>(
  value: unknown,
  check: (item: unknown) => item is T
): value is T[] {
  return Array.isArray(value) && value.length > 0 && value.every(check)
}

function isSource(value: unknown): value is { label: string; url: string } {
  if (!hasStrings(value, ['label', 'url'])) return false

  // 公開コンテンツから任意のプロトコルへ遷移させない。
  try {
    const url = new URL(value.url)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}

export function parseVenueGuide(
  content: unknown,
  checkedOn: unknown
): VenueGuideData | undefined {
  if (
    !isRecord(content) ||
    !isNonEmptyString(content.intro) ||
    typeof checkedOn !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(checkedOn) ||
    !isArrayOf(content.areas, (item): item is VenueGuideData['areas'][number] =>
      hasStrings(item, ['name', 'suitableFor', 'description'])
    ) ||
    !isArrayOf(content.tips, (item): item is VenueGuideData['tips'][number] =>
      hasStrings(item, ['title', 'description'])
    ) ||
    !isArrayOf(content.sources, isSource)
  ) {
    return undefined
  }

  const seo = content.seo
  if (
    !hasStrings(seo, ['title', 'description', 'heroDescription', 'guideHeading', 'areaHeading'])
  ) {
    return undefined
  }

  const faqs = content.faqs
  if (
    !isArrayOf(faqs, (item): item is NonNullable<VenueGuideData['faqs']>[number] =>
      hasStrings(item, ['question', 'answer'])
    )
  ) {
    return undefined
  }

  return {
    seo,
    intro: content.intro,
    areas: content.areas,
    tips: content.tips,
    faqs,
    sources: content.sources,
    checkedOn,
  }
}

// metadata とページ本体で同じ取得結果を利用する。
// DBの取得に失敗しても、ホテル検索や既存ガイドの表示は継続する。
export const getServerVenueGuide = cache(
  async (venueId: number): Promise<VenueGuideData | undefined> => {
    const fallback = getVenueGuide(venueId)

    try {
      const supabase = createPublicServerClient()
      const { data, error } = await supabase
        .from('venue_guides')
        .select('content, checked_on')
        .eq('venue_id', venueId)
        .eq('published', true)
        .maybeSingle()

      if (error) {
        console.warn('会場ガイドの取得に失敗:', venueId, error.message)
        return fallback
      }

      if (!data) return fallback

      const row = data as { content: unknown; checked_on: unknown }
      const guide = parseVenueGuide(row.content, row.checked_on)
      if (!guide) {
        console.warn('会場ガイドの形式が不正:', venueId)
        return fallback
      }

      return guide
    } catch (error) {
      console.warn('会場ガイドの取得に失敗:', venueId, error)
      return fallback
    }
  }
)