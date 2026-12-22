// 主要3エリアのパイロット。会場名はDBから取得するため、名称変更にも追従。
export type AreaSlug = 'ariake-odaiba' | 'suidobashi-korakuen' | 'shin-yokohama'

export type AreaSummary = {
  slug: AreaSlug
  name: string
  prefecture: string
  summary: string
  venueIds: readonly number[]
}

export const AREAS: readonly AreaSummary[] = [
  {
    slug: 'ariake-odaiba',
    name: '有明・お台場',
    prefecture: '東京都',
    summary: '有明、国際展示場、青海・お台場のライブ・イベント遠征',
    venueIds: [5, 6, 13, 12, 34, 14, 7],
  },
  {
    slug: 'suidobashi-korakuen',
    name: '水道橋・後楽園',
    prefecture: '東京都',
    summary: '東京ドームシティ周辺のコンサート・観劇遠征',
    venueIds: [1, 10, 60, 74, 61],
  },
  {
    slug: 'shin-yokohama',
    name: '新横浜',
    prefecture: '神奈川県',
    summary: '横浜アリーナ・日産スタジアムへのライブ遠征',
    venueIds: [3, 37],
  },
]

export function areaHref(area: AreaSummary): string {
  return `/areas/${area.slug}`
}

export function getArea(slug: string): AreaSummary | undefined {
  return AREAS.find((area) => area.slug === slug)
}

export function getAreasForVenue(venueId: number): AreaSummary[] {
  return AREAS.filter((area) => area.venueIds.includes(venueId))
}

export function getAvailableAreas(venueIds: ReadonlySet<number>): AreaSummary[] {
  return AREAS.filter((area) => area.venueIds.some((id) => venueIds.has(id)))
}
