import type { Metadata } from 'next'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import VenueDetailClient from './VenueDetailClient'
import VenueGuide from './VenueGuide'
import type { Hotel, Venue } from './VenueDetailClient'
import { createPublicServerClient } from '@/lib/supabase-server'
import { getServerVenueGuide } from '@/lib/get-venue-guide'
import AreaLinks from '@/components/AreaLinks'
import { getAreasForVenue } from '@/lib/areas'

export const dynamic = 'force-dynamic'

const BASE_URL = 'https://live-stay-search.vercel.app'

type VenuePageProps = {
  params: Promise<{
    id: string
  }>
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
}

const VENUE_COLUMNS =
  'id, name, prefecture, address, nearest_station_access, official_url, max_capacity, venue_image_url'

// 確認済みの特殊料金、または追加確認が必要な料金だけを
// 表示・集計・価格順の並び替えから除外する。
// DBの値とアフィリエイトURLは変更しない。
const EXCLUDED_PRICES = new Map<number, number>([
  [172447, 1],
  [192788, 300],
  [167195, 600],
  [52127, 900],
])

function normalizeHotelPrice(hotel: Hotel): Hotel {
  const price = hotel.price_min
  if (
    price == null ||
    !Number.isFinite(price) ||
    price <= 0 ||
    EXCLUDED_PRICES.get(hotel.hotel_id) === price
  ) {
    return { ...hotel, price_min: null }
  }

  return hotel
}

// 重点会場から同じ都道府県の関連会場へ優先的にリンクする。
// 実際に取得した会場データに存在するIDだけを使用する。
const RELATED_VENUE_PRIORITY: Record<number, number[]> = {
  1: [60, 10, 2, 71, 30, 23],
  2: [1, 60, 71, 10, 30, 23],
  3: [37, 15, 17, 16, 72, 36],
  4: [11, 28],
  5: [6, 14, 12, 13, 34, 9],
  6: [5, 14, 12, 13, 9, 34],
  13: [5, 6, 14, 12, 9, 34],
  15: [17, 18, 16, 3, 72, 36],
  17: [15, 18, 16, 36, 3, 37],
  19: [29, 27],
  23: [30, 24, 38, 1, 2, 10],
  28: [4, 11],
  29: [19, 27],
  30: [23, 38, 2, 1, 10, 71],
  32: [33, 66, 23, 30],
  33: [32, 66, 23, 30, 1, 2],
  36: [72, 17, 15, 18, 3, 37],
  37: [3, 15, 17, 36, 16, 72],
  38: [30, 23, 2, 1],
}

function getRelatedVenues(venue: Venue, venues: Venue[]): Venue[] {
  const prefecture = venue.prefecture?.trim()
  if (!prefecture) return []

  const priority = RELATED_VENUE_PRIORITY[venue.id] ?? [1, 2, 3, 15, 19, 37, 30, 33, 28, 36, 29, 5, 23, 17, 4]
  const samePrefecture = venues.filter(
    (item) => item.id !== venue.id && item.prefecture?.trim() === prefecture
  )

  return [...samePrefecture]
    .sort((a, b) => {
      const indexA = priority.indexOf(a.id)
      const indexB = priority.indexOf(b.id)
      const rankA = indexA === -1 ? priority.length : indexA
      const rankB = indexB === -1 ? priority.length : indexB
      return rankA - rankB || a.name.localeCompare(b.name, 'ja')
    })
    .slice(0, 6)
}

const getVenue = cache(async (id: string): Promise<Venue | null> => {
  if (!/^\d+$/.test(id)) return null

  const venueId = Number(id)
  if (!Number.isSafeInteger(venueId) || venueId <= 0) return null

  const supabase = createPublicServerClient()

  const { data, error } = await supabase
    .from('venues')
    .select(VENUE_COLUMNS)
    .eq('id', venueId)
    .limit(1)
    .returns<Venue[]>()

  if (error) {
    console.error('会場情報の取得に失敗:', error.message)
    throw new Error('会場情報を取得できませんでした。')
  }

  return data?.[0] ?? null
})

export async function generateMetadata({
  params,
}: VenuePageProps): Promise<Metadata> {
  const { id } = await params
  const venue = await getVenue(id)

  if (!venue) {
    notFound()
  }

  const seo = (await getServerVenueGuide(venue.id))?.seo

  return {
    title: {
      absolute: seo
        ? `${seo.title}｜ライブ会場ホテルサーチ`
        : `${venue.name}周辺のホテル検索｜ライブ会場ホテルサーチ`,
    },
    description:
      seo?.description ??
      (`${venue.name}周辺のホテルをライブ・イベント遠征向けに検索。` +
        '会場から1km・3km・5km以内の掲載ホテルを距離・参考料金・口コミ評価で比較できます。'),
    alternates: {
      canonical: `${BASE_URL}/venues/${venue.id}`,
    },
  }
}

export default async function VenuePage({
  params,
  searchParams,
}: VenuePageProps) {
  const { id } = await params
  const query = await searchParams
  const venue = await getVenue(id)

  if (!venue) {
    notFound()
  }

  const radiusParam = Array.isArray(query.radius)
    ? query.radius[0]
    : query.radius

  const requestedRadius = Number(radiusParam)
  const initialRadius = [1000, 3000, 5000].includes(requestedRadius)
    ? requestedRadius
    : 5000

  const supabase = createPublicServerClient()

  // 会場一覧・ホテル一覧・ガイドを並行取得する。
  const [
    { data: venueData, error: venueError },
    { data: hotelData, error: hotelError },
    guide,
  ] = await Promise.all([
    supabase
      .from('venues')
      .select(VENUE_COLUMNS)
      .order('name')
      .returns<Venue[]>(),
    supabase.rpc('search_hotels_near_venue_with_reviews', {
      venue_name: venue.name,
      radius_meters: initialRadius,
    }),
    getServerVenueGuide(venue.id),
  ])

  if (venueError) {
    console.error('会場一覧の取得に失敗:', venueError.message)
    throw new Error('会場一覧を取得できませんでした。')
  }

  if (hotelError) {
    console.error('ホテル検索に失敗:', hotelError.message)
    throw new Error('ホテル情報を取得できませんでした。')
  }

  if (!Array.isArray(hotelData)) {
    throw new Error('ホテル検索の結果が配列ではありません。')
  }

  const initialHotels = (hotelData as Hotel[]).map(normalizeHotelPrice)
  const relatedVenues = getRelatedVenues(venue, venueData ?? [])

  const nearestHotel =
    initialHotels.length > 0
      ? [...initialHotels].sort(
          (a, b) => a.distance_km - b.distance_km
        )[0]
      : null

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'トップページ',
        item: BASE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: '会場一覧',
        item: `${BASE_URL}/venues`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: venue.name,
        item: `${BASE_URL}/venues/${venue.id}`,
      },
    ],
  }

  const breadcrumbJsonLdString = JSON.stringify(breadcrumbJsonLd).replace(
    /</g,
    '\\u003c'
  )

  // FAQの表示文と構造化データは同じ文章を使用する。
  const faqs = [
    {
      question: `${venue.name}から近いホテルはありますか？`,
      answer: `このページでは、${venue.name}から1km・3km・5km以内の掲載ホテルを検索できます。会場に近いホテルを探したい場合は、まず1km以内から確認し、候補が少ない場合は3km・5kmへ検索範囲を広げてください。`,
    },
    {
      question: 'ライブ終了後に泊まるホテルはどう選べばいいですか？',
      answer: '終演後は会場周辺や公共交通機関が混雑する場合があります。移動の負担を抑えたい場合は会場から近いホテルを優先し、料金を抑えたい場合は検索範囲を広げて比較するのがおすすめです。',
    },
    {
      question: `${venue.name}周辺で安いホテルを探すには？`,
      answer: 'ホテルごとの参考最低料金を確認しながら、会場からの距離や口コミ評価・口コミ件数もあわせて比較してください。公演日や週末は料金が変動しやすいため、実際の料金は予約サイトで最新情報をご確認ください。',
    },
  ]

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }

  const faqJsonLdString = JSON.stringify(faqJsonLd).replace(
    /</g,
    '\\u003c'
  )

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: breadcrumbJsonLdString,
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: faqJsonLdString,
        }}
      />

      <VenueDetailClient
        key={`${venue.id}-${initialRadius}`}
        venues={venueData ?? []}
        initialVenueId={venue.id}
        initialSelectedVenue={venue.name}
        heroDescription={guide?.seo?.heroDescription}
        initialHotels={initialHotels}
        initialRadius={initialRadius}
      />

      <VenueGuide
        venueId={venue.id}
        venueName={venue.name}
        hotels={initialHotels}
        radiusMeters={initialRadius}
        guide={guide}
      />

      {/* 会場別FAQ */}
      <section
        id="venue-faq"
        className="scroll-mt-24 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <h2 className="text-xl font-bold text-slate-900">
              {venue.name}周辺のホテルに関するよくある質問
            </h2>

            <div className="mt-5 space-y-5">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="font-bold text-slate-900">
                    {faq.question}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    {faq.answer}
                  </p>
                </div>
              ))}

              {nearestHotel && (
                <div>
                  <h3 className="font-bold text-slate-900">
                    現在の検索結果で会場から近いホテルは？
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    現在の検索結果では、
                    <strong className="mx-1 text-slate-900">
                      {nearestHotel.hotel_name}
                    </strong>
                    が会場から約
                    <strong className="mx-1 text-slate-900">
                      {nearestHotel.distance_km}km
                    </strong>
                    の位置にあります。
                    検索範囲を変更すると表示されるホテルも変わります。
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-5 text-sm leading-7 text-slate-600">
            <p>
              ※ 表示される宿泊料金は掲載データによる参考最低料金です。
              一部の条件付き料金や確認が必要な料金は、料金の表示・集計対象から除外しています。
              宿泊日・人数・プラン・空室状況によって料金は変動します。
              実際の宿泊料金や空室状況は、各予約サイトで最新情報をご確認ください。
            </p>
          </div>
        </div>
      </section>

      {/* 対象会場から宿泊エリアガイドへ。対象外の会場は追加表示なし。 */}
      <AreaLinks areas={getAreasForVenue(venue.id)} heading="周辺の宿泊エリアガイド" />

      {/* 同じ都道府県の会場への内部リンク */}
      <section
        aria-labelledby="related-venues-heading"
        className="mx-auto w-full max-w-7xl px-4 pb-12 pt-2 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 id="related-venues-heading" className="text-xl font-black text-slate-900 sm:text-2xl">
            {relatedVenues.length > 0
              ? `${venue.prefecture}のその他のライブ・イベント会場`
              : 'その他のライブ・イベント会場'}
          </h2>

          {relatedVenues.length > 0 && (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedVenues.map((related) => (
                <li key={related.id}>
                  <a
                    href={`/venues/${related.id}`}
                    className="group flex h-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-4 text-sm font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <span>{related.name}周辺のホテル</span>
                    <span aria-hidden="true" className="shrink-0 text-blue-700 transition group-hover:translate-x-1">
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}

          <a
            href="/venues"
            className="mt-5 inline-flex rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
          >
            ライブ・イベント会場一覧を見る →
          </a>
        </div>
      </section>

      <footer className="bg-slate-950 px-4 py-8 text-center text-sm text-slate-400">
        <a
          href="/"
          className="font-bold text-white transition hover:text-sky-300"
        >
          ライブ会場ホテルサーチ
        </a>
        <p className="mt-3">© ライブ会場ホテルサーチ</p>
      </footer>
    </>
  )
}
