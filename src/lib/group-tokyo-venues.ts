// 東京都議会の区市町村一覧に基づく行政区分順。
// https://www.gikai.metro.tokyo.lg.jp/link/ward_municipality.html

const TOKYO_WARDS = [
  '千代田区', '中央区', '港区', '新宿区', '文京区', '台東区',
  '墨田区', '江東区', '品川区', '目黒区', '大田区', '世田谷区',
  '渋谷区', '中野区', '杉並区', '豊島区', '北区', '荒川区',
  '板橋区', '練馬区', '足立区', '葛飾区', '江戸川区',
] as const

const TOKYO_OUTSIDE_WARDS = [
  '八王子市', '立川市', '武蔵野市', '三鷹市', '青梅市', '府中市',
  '昭島市', '調布市', '町田市', '小金井市', '小平市', '日野市',
  '東村山市', '国分寺市', '国立市', '福生市', '狛江市', '東大和市',
  '清瀬市', '東久留米市', '武蔵村山市', '多摩市', '稲城市', '羽村市',
  'あきる野市', '西東京市',
  '西多摩郡', '瑞穂町', '日の出町', '檜原村', '奥多摩町',
  '大島町', '利島村', '新島村', '神津島村', '三宅村', '御蔵島村',
  '八丈町', '青ヶ島村', '小笠原村',
] as const

const AREA_ORDER = [...TOKYO_WARDS, '23区外', '住所未確認'] as const

type TokyoAreaLabel = (typeof AREA_ORDER)[number]
type AddressedVenue = { address?: string | null | undefined }

export type TokyoVenueGroup<T> = {
  label: TokyoAreaLabel
  venues: T[]
}

// 郵便番号・都名・空白を取り除き、住所先頭の自治体名により分類する。
// 建物名などに区名が含まれているだけでは区として判定しない。
export function classifyTokyoAddress(
  address: string | null | undefined
): TokyoAreaLabel {
  const normalized = (address ?? '')
    .normalize('NFKC')
    .replace(/\s+/gu, '')
    .replace(/^日本[、,]/u, '')
    .replace(/^〒?\d{3}[-‐‑‒–—―−ー]?\d{4}[、,]?/u, '')
    .replace(/^東京(?:都)?/u, '')

  const ward = TOKYO_WARDS.find((name) => normalized.startsWith(name))
  if (ward) return ward

  if (TOKYO_OUTSIDE_WARDS.some((name) => normalized.startsWith(name))) {
    return '23区外'
  }

  // 住所が欠けている場合、根拠なく23区外に分類しない。
  return '住所未確認'
}

// 既存の都道府県分類は変更せず、東京都の一覧だけを2段階にする。
// 元の配列の順序、会場情報、idはそのまま保持。
export function groupTokyoVenues<T extends AddressedVenue>(
  prefecture: string | null | undefined,
  venues: readonly T[]
): TokyoVenueGroup<T>[] | null {
  const label = prefecture?.normalize('NFKC').replace(/\s+/gu, '')
  if (label !== '東京' && label !== '東京都') return null

  const buckets = new Map<TokyoAreaLabel, T[]>()

  for (const venue of venues) {
    const area = classifyTokyoAddress(venue.address)
    const bucket = buckets.get(area)
    if (bucket) {
      bucket.push(venue)
    } else {
      buckets.set(area, [venue])
    }
  }

  return AREA_ORDER
    .filter((area) => buckets.has(area))
    .map((area) => ({ label: area, venues: buckets.get(area) ?? [] }))
}