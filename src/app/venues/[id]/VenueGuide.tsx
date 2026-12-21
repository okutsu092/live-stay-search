
import type { Hotel } from './VenueDetailClient'
import {
  getVenueGuide,
  type VenueGuideData,
} from '@/data/venue-guides'

type Props = {
  venueId: number
  venueName: string
  hotels: Hotel[]
  radiusMeters: number
  guide?: VenueGuideData
}

// 検索結果と同じホテルデータのアフィリエイトURLをそのまま使用する。
function HotelNameLink({ hotel }: { hotel: Hotel }) {
  return hotel.affiliate_url ? (
    <a
      href={hotel.affiliate_url}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className="break-words text-blue-700 underline decoration-blue-200 underline-offset-4 transition hover:text-blue-900 hover:decoration-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      {hotel.hotel_name}
    </a>
  ) : (
    <>{hotel.hotel_name}</>
  )
}

function HotelBookingLink({ hotel }: { hotel: Hotel }) {
  if (!hotel.affiliate_url) {
    return (
      <p className="mt-3 text-xs font-semibold text-slate-500">
        予約情報準備中
      </p>
    )
  }

  return (
    <a
      href={hotel.affiliate_url}
      target="_blank"
      rel="sponsored noopener noreferrer"
      aria-label={`${hotel.hotel_name}の空室・料金を見る（別タブで開きます）`}
      className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-blue-700 px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
    >
      空室・料金を見る →
    </a>
  )
}

export default function VenueGuide({
  venueId,
  venueName,
  hotels,
  radiusMeters,
  guide: suppliedGuide,
}: Props) {
  const guide = suppliedGuide ?? getVenueGuide(venueId)

  // 距離の近い順に並べる
  const sortedHotels = [...hotels].sort(
    (a, b) => a.distance_km - b.distance_km
  )

  // 口コミ評価のあるホテルを評価順に並べる
  const ratedHotels = hotels
    .filter(
      (hotel) =>
        hotel.review_average !== null &&
        hotel.review_average !== undefined &&
        hotel.review_average > 0
    )
    .sort((a, b) => {
      const ratingDifference =
        (b.review_average ?? 0) - (a.review_average ?? 0)

      if (ratingDifference !== 0) {
        return ratingDifference
      }

      return (b.review_count ?? 0) - (a.review_count ?? 0)
    })
    .slice(0, 5)

  const formatPrice = (price: number | null) => {
    if (price == null || !Number.isFinite(price) || price <= 0) {
      return '料金は予約サイトで確認'
    }

    return `${price.toLocaleString('ja-JP')}円〜`
  }

  const formatDistance = (distance: number) => {
    return `${distance.toFixed(2)}km`
  }

  const distanceGroups = [
    {
      label: '1km以内',
      distance: 1,
      description: '会場から近く、移動の負担を抑えたい方向け',
    },
    {
      label: '3km以内',
      distance: 3,
      description: '近さとホテルの選択肢を両立したい方向け',
    },
    {
      label: '5km以内',
      distance: 5,
      description: 'ホテルの選択肢を広げて比較したい方向け',
    },
  ]

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-10">

        {/* 距離別ホテル比較 */}
        <section aria-labelledby="venue-distance-heading">
          <div className="mb-5">
            <p className="text-sm font-bold tracking-widest text-blue-700">
              HOTEL DISTANCE GUIDE
            </p>

            <h2
              id="venue-distance-heading"
              className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl"
            >
              {venueName}周辺のホテルを距離で比較
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              会場からホテルまでの距離を目安に、宿泊先を比較できます。
              現在の検索範囲は
              <strong className="mx-1 text-slate-900">
                {radiusMeters / 1000}km
              </strong>
              です。
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {distanceGroups.map(
              (group: (typeof distanceGroups)[number]) => {
                const isOutsideRadius = group.distance * 1000 > radiusMeters
                const count = hotels.filter(
                  (hotel) => hotel.distance_km <= group.distance
                ).length

                return (
                  <div
                    key={group.distance}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <p className="text-sm font-bold text-slate-500">
                      {group.label}
                    </p>

                    {isOutsideRadius ? (
                      <a
                        href={group.distance === 5
                          ? `/venues/${venueId}#hotel-results`
                          : `/venues/${venueId}?radius=${group.distance * 1000}#hotel-results`}
                        className="mt-2 inline-flex rounded-xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                      >
                        {group.label}で検索 →
                      </a>
                    ) : (
                      <p className="mt-2 text-3xl font-black text-slate-900">
                        {count}
                        <span className="ml-1 text-base font-bold">件</span>
                      </p>
                    )}

                    <p className="mt-3 text-xs leading-6 text-slate-500">
                      {group.description}
                    </p>
                  </div>
                )
              }
            )}
          </div>
        </section>

        {/* 会場周辺のホテル */}
        <section aria-labelledby="nearby-hotels-heading">
          <div className="mb-5">
            <p className="text-sm font-bold tracking-widest text-blue-700">
              NEARBY HOTELS
            </p>

            <h2
              id="nearby-hotels-heading"
              className="mt-2 text-2xl font-black text-slate-900"
            >
              {venueName}から近いホテル
            </h2>
          </div>

          {sortedHotels.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              現在の検索範囲内に掲載ホテルがありません。
              検索範囲を広げてお探しください。
            </div>
          ) : (
            <div className="space-y-3">
              {sortedHotels.slice(0, 5).map((hotel) => (
                <div
                  key={hotel.hotel_id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="font-bold leading-6 text-slate-900">
                      <HotelNameLink hotel={hotel} />
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {hotel.address}
                    </p>

                    <p className="mt-2 text-sm font-bold text-blue-700">
                      会場から約{formatDistance(hotel.distance_km)}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <p className="text-sm font-bold text-slate-900">
                      {formatPrice(hotel.price_min)}
                    </p>

                    {hotel.review_average !== null &&
                      hotel.review_average !== undefined && (
                        <p className="mt-1 text-xs text-amber-600">
                          ★ {hotel.review_average.toFixed(1)}
                          {hotel.review_count !== null &&
                            hotel.review_count !== undefined && (
                              <span className="ml-1 text-slate-500">
                                （{hotel.review_count}件）
                              </span>
                            )}
                        </p>
                      )}
                    <HotelBookingLink hotel={hotel} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 口コミ評価の高いホテル */}
        <section aria-labelledby="rated-hotels-heading">
          <div className="mb-5">
            <p className="text-sm font-bold tracking-widest text-blue-700">
              HIGHLY RATED HOTELS
            </p>

            <h2
              id="rated-hotels-heading"
              className="mt-2 text-2xl font-black text-slate-900"
            >
              口コミ評価の高いホテル
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              掲載ホテルの口コミ評価を比較できます。
              評価だけでなく、口コミ件数も参考にしてください。
            </p>
          </div>

          {ratedHotels.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              現在、口コミ評価を確認できるホテルはありません。
            </div>
          ) : (
            <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
              {ratedHotels.map((hotel) => (
                <div
                  key={hotel.hotel_id}
                  className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="font-bold leading-6 text-slate-900">
                    <HotelNameLink hotel={hotel} />
                  </h3>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xl font-black text-amber-600">
                      ★ {hotel.review_average?.toFixed(1)}
                    </span>

                    <span className="text-xs text-slate-500">
                      {hotel.review_count != null ? `口コミ ${hotel.review_count}件` : '口コミ件数未掲載'}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-bold text-slate-700">
                    {formatPrice(hotel.price_min)}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    会場から約{formatDistance(hotel.distance_km)}
                  </p>
                  <div className="mt-auto">
                    <HotelBookingLink hotel={hotel} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 会場別ライブガイド */}
        {guide && (
          <section
            aria-labelledby="venue-guide-heading"
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          >
            <div className="mb-6">
              <p className="text-sm font-bold tracking-widest text-blue-700">
                LIVE VENUE GUIDE
              </p>

              <h2
                id="venue-guide-heading"
                className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl"
              >
                {guide.seo?.guideHeading ?? `${venueName}周辺のライブ遠征ガイド`}
              </h2>

              <p className="mt-4 text-sm leading-8 text-slate-600">
                {guide.intro}
              </p>
            </div>

            {/* エリア情報 */}
            {guide.areas.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-extrabold text-slate-900">
                  {guide.seo?.areaHeading ?? '周辺エリアの特徴'}
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  宿泊エリアの候補を紹介しています。実際の掲載ホテルは検索範囲内の施設のみ表示され、エリアによっては候補がない場合もあります。
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {guide.areas.map(
                    (area: VenueGuideData['areas'][number], index) => (
                      <article
                        key={`${area.name}-${index}`}
                        className="rounded-2xl bg-slate-50 p-5"
                      >
                        <h4 className="font-bold text-slate-900">
                          {area.name}
                        </h4>

                        <p className="mt-2 text-sm font-bold text-blue-700">
                          {area.suitableFor}
                        </p>

                        <p className="mt-3 text-sm leading-7 text-slate-600">
                          {area.description}
                        </p>
                      </article>
                    )
                  )}
                </div>
              </div>
            )}

            {/* 宿泊のポイント */}
            {guide.tips.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-extrabold text-slate-900">
                  ホテル選びのポイント
                </h3>

                <div className="mt-4 space-y-3">
                  {guide.tips.map(
                    (tip: VenueGuideData['tips'][number], index) => (
                      <article
                        key={`${tip.title}-${index}`}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <h4 className="font-bold text-slate-900">
                          {tip.title}
                        </h4>

                        <p className="mt-2 text-sm leading-7 text-slate-600">
                          {tip.description}
                        </p>
                      </article>
                    )
                  )}
                </div>
              </div>
            )}

            {/* 会場固有のFAQ：重点会場のみ表示 */}
            {guide.faqs && guide.faqs.length > 0 && (
              <section
                aria-labelledby="venue-specific-faq-heading"
                className="mt-8 border-t border-slate-200 pt-6"
              >
                <h3
                  id="venue-specific-faq-heading"
                  className="text-lg font-extrabold text-slate-900"
                >
                  {venueName}のライブ遠征に関する質問
                </h3>
                <div className="mt-4 space-y-3">
                  {guide.faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="group rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-bold leading-6 text-slate-900 [&::-webkit-details-marker]:hidden">
                        <span>{faq.question}</span>
                        <span
                          aria-hidden="true"
                          className="shrink-0 text-lg leading-none text-blue-700 transition-transform group-open:rotate-45"
                        >
                          ＋
                        </span>
                      </summary>
                      <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-7 text-slate-600">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
                <a
                  href="#hotel-results"
                  className="mt-5 inline-flex items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
                >
                  {venueName}周辺のホテルを比較する
                  <span aria-hidden="true" className="ml-2">↑</span>
                </a>
              </section>
            )}

            {/* 参考情報 */}
            {guide.sources.length > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-6">
                <h3 className="text-sm font-bold text-slate-900">
                  参考情報
                </h3>

                <ul className="mt-3 space-y-2">
                  {guide.sources.map(
                    (
                      source: VenueGuideData['sources'][number],
                      index
                    ) => (
                      <li key={`${source.url}-${index}`}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-blue-700 underline underline-offset-4 hover:text-blue-900"
                        >
                          {source.label}
                        </a>
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

            <p className="mt-6 text-right text-xs text-slate-400">
              情報確認日：{guide.checkedOn}
            </p>
          </section>
        )}
      </div>
    </section>
  )
}
