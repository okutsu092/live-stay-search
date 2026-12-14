import type { Metadata } from 'next'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import VenueDetailClient from './VenueDetailClient'
import type { Hotel, Venue } from './VenueDetailClient'
import { createPublicServerClient } from '@/lib/supabase-server'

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

const getVenue = cache(async (id: string): Promise<Venue | null> => {
  if (!/^\d+$/.test(id)) {
    return null
  }

  const venueId = Number(id)

  if (!Number.isSafeInteger(venueId) || venueId <= 0) {
    return null
  }

  const supabase = createPublicServerClient()

  const { data, error } = await supabase
    .from('venues')
    .select('id, name, prefecture, address, nearest_station_access, official_url, max_capacity, venue_image_url')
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

  return {
    title: {
      absolute: `${venue.name}周辺のホテル検索｜ライブ遠征に便利な宿泊先`,
    },
    description:
      `${venue.name}周辺のホテルを検索。` +
      '1km・3km・5km以内のホテルを距離・楽天トラベルの参考料金・口コミ評価で比較。会場情報も確認できます。',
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

  const [venueResult, hotelResult] = await Promise.all([
    supabase
      .from('venues')
      .select('id, name, prefecture, address, nearest_station_access, official_url, max_capacity, venue_image_url')
      .order('name')
      .returns<Venue[]>(),
    supabase.rpc('search_hotels_near_venue_with_reviews', {
      venue_name: venue.name,
      radius_meters: initialRadius,
    }),
  ])
  const { data: venueData, error: venueError } = venueResult
  const { data: hotelData, error: hotelError } = hotelResult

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

  const initialHotels = hotelData as Hotel[]
  const nearbyHotelCount = initialHotels.filter((hotel) => hotel.distance_km <= 1).length
  const nearbyAnswer = `${venue.name}から1km以内に、このサイトの掲載ホテルが${nearbyHotelCount}件あります。候補が少ない場合は3km・5kmへ検索範囲を広げてください。距離は徒歩での移動時間ではありません。`
  const relatedVenues = venue.prefecture?.trim()
    ? (venueData ?? []).filter((item) => item.id !== venue.id && item.prefecture === venue.prefecture).slice(0, 6)
    : []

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

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${venue.name}から近いホテルはありますか？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: nearbyAnswer,
        },
      },
      {
        '@type': 'Question',
        name: 'ライブ終了後に泊まるホテルはどう選べばいいですか？',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '終演後は会場周辺や公共交通機関が混雑する場合があります。移動の負担を抑えたい場合は会場から近いホテルを優先し、料金を抑えたい場合は検索範囲を広げて比較するのがおすすめです。',
        },
      },
      {
        '@type': 'Question',
        name: `${venue.name}周辺で安いホテルを探すには？`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'ホテルごとの最低料金を確認しながら、会場からの距離や口コミ評価・口コミ件数もあわせて比較してください。公演日や週末は料金が変動しやすいため、実際の料金は予約サイトで最新情報をご確認ください。',
        },
      },
    ],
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
        initialVenueId={venue.id}
        key={`${venue.id}-${initialRadius}`}
        venues={venueData ?? []}
        initialSelectedVenue={venue.name}
        initialHotels={initialHotels}
        initialRadius={initialRadius}
      />

      {/* 公式サイト：ホテル一覧とFAQの間 */}
      <section
        aria-labelledby="venue-official-heading"
        className="mx-auto w-full max-w-7xl px-4 pt-8"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2
            id="venue-official-heading"
            className="text-xl font-bold text-slate-900"
          >
            {venue.name}公式サイト
          </h2>
          {venue.official_url?.trim() && /^https?:\/\//i.test(venue.official_url.trim()) ? (
            <a
              href={venue.official_url.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block max-w-full break-all text-sm font-semibold leading-7 text-blue-700 underline underline-offset-4 transition hover:text-blue-900"
            >
              {venue.official_url.trim()}
              <span className="sr-only">（新しいタブで開きます）</span>
            </a>
          ) : (
            <p className="mt-4 text-sm leading-7 text-slate-600">
              {venue.name}公式サイトの情報は準備中です。
            </p>
          )}
        </div>
      </section>

      {/* 会場別FAQ：画面上にも表示 */}
      <section
        id="venue-faq"
        className="scroll-mt-24 mx-auto w-full max-w-7xl px-4 py-8"
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <h2 className="text-xl font-bold text-slate-900">
              {venue.name}周辺のホテルに関するよくある質問
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <h3 className="font-bold text-slate-900">
                  {venue.name}から近いホテルはありますか？
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  {nearbyAnswer}
                </p>
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  ライブ終了後に泊まるホテルはどう選べばいいですか？
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  終演後は会場周辺や公共交通機関が混雑する場合があります。
                  移動の負担を抑えたい場合は会場から近いホテルを優先し、
                  料金を抑えたい場合は検索範囲を広げて比較するのがおすすめです。
                </p>
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  {venue.name}周辺で安いホテルを探すには？
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  ホテルごとの最低料金を確認しながら、
                  会場からの距離や口コミ評価・口コミ件数もあわせて比較してください。
                  公演日や週末は料金が変動しやすいため、
                  実際の料金は予約サイトで最新情報をご確認ください。
                </p>
              </div>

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
              ※ 表示される宿泊料金は最低料金の目安です。
              宿泊日・人数・プラン・空室状況によって料金は変動します。
              実際の宿泊料金や空室状況は、各予約サイトで最新情報をご確認ください。
            </p>
          </div>
        </div>
      </section>
      {relatedVenues.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 lg:px-8" aria-labelledby="related-venues-heading">
          <h2 id="related-venues-heading" className="text-xl font-black text-slate-900 sm:text-2xl">{venue.prefecture}のその他のライブ・イベント会場</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedVenues.map((item) => (
              <li key={item.id}>
                <a href={`/venues/${item.id}`} className="flex h-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50">
                  <span>{item.name}周辺のホテル</span><span aria-hidden="true" className="text-blue-700">→</span>
                </a>
              </li>
            ))}
          </ul>
          <a href="/venues" className="mt-5 inline-block text-sm font-bold text-blue-700 underline underline-offset-4">すべての会場を見る →</a>
        </section>
      )}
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
