import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AreaLinks from '@/components/AreaLinks'
import { AREA_GUIDES } from '@/data/area-guides'
import { AREAS, areaHref, getArea } from '@/lib/areas'
import { createPublicServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

const BASE_URL = 'https://live-stay-search.vercel.app'

type Props = {
  params: Promise<{ slug: string }>
}

type AreaVenue = {
  id: number
  name: string
  prefecture: string | null
  address: string | null
  venue_image_url: string | null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const area = getArea(slug)
  if (!area) notFound()

  const guide = AREA_GUIDES[area.slug]
  const url = `${BASE_URL}${areaHref(area)}`
  return {
    title: { absolute: `${guide.title}｜ライブ会場ホテルサーチ` },
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url,
      type: 'website',
      locale: 'ja_JP',
      siteName: 'ライブ会場ホテルサーチ',
    },
  }
}

export default async function AreaPage({ params }: Props) {
  const { slug } = await params
  const area = getArea(slug)
  if (!area) notFound()

  const guide = AREA_GUIDES[area.slug]
  const supabase = createPublicServerClient()
  const { data, error } = await supabase
    .from('venues')
    .select('id, name, prefecture, address, venue_image_url')
    .in('id', [...area.venueIds])
    .returns<AreaVenue[]>()

  if (error) {
    console.error('エリアの会場情報の取得に失敗:', error.message)
    throw new Error('会場情報を取得できませんでした。')
  }

  const venuesById = new Map<number, AreaVenue>(
    (data ?? []).map((venue) => [venue.id, venue] as const)
  )
  const venues = area.venueIds.flatMap((id) => {
    const venue = venuesById.get(id)
    return venue ? [venue] : []
  })
  if (!venues.length) notFound()

  const url = `${BASE_URL}${areaHref(area)}`
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'トップページ', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: `${area.name}のホテルガイド`, item: url },
    ],
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, '\\u003c') }}
      />

      {/* Shared header from the current TOP */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/70 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="/"
            className="min-w-0 shrink text-base font-extrabold tracking-tight sm:text-xl"
          >
            <span className="sm:hidden">🎵 ライブ会場ホテル</span>
            <span className="hidden sm:inline">🎵 ライブ会場ホテルサーチ</span>
          </a>

          {/* Desktop navigation */}
          <nav
            aria-label="メインナビゲーション"
            className="hidden items-center justify-end gap-2 md:flex"
          >
            <a
              href="/#hotel-search"
              className="inline-flex min-w-[180px] items-center justify-center rounded-full bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 hover:shadow-lg"
            >
              🔎 ホテル検索
            </a>

            <a
              href="/venues"
              className="rounded-full px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              ライブ・イベント会場一覧
            </a>

            <a
              href="/faq"
              className="rounded-full px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
            >
              よくある質問
            </a>
          </nav>

          {/* Mobile navigation */}
          <div className="flex shrink-0 items-center gap-2 md:hidden">
            <a
              href="/#hotel-search"
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-indigo-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm"
            >
              🔎 ホテル検索
            </a>

            <details className="relative">
              <summary
                aria-label="メニューを開く"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-xl font-bold text-slate-700 shadow-sm"
              >
                ☰
              </summary>

              <div className="absolute right-0 top-12 z-[60] w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <a
                  href="/venues"
                  className="block rounded-xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  ライブ・イベント会場一覧
                </a>

                <a
                  href="/faq"
                  className="block rounded-xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  よくある質問
                </a>
              </div>
            </details>
          </div>
        </div>
      </header>

      <div aria-hidden="true" className="h-[64px] sm:h-[68px]" />

      <nav aria-label="パンくずリスト" className="border-b border-slate-100 bg-white">
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 text-sm text-slate-500 sm:px-6 lg:px-8">
          <li><a href="/" className="transition hover:text-indigo-600">トップページ</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-slate-800">{area.name}のホテルガイド</li>
        </ol>
      </nav>

      <section className="relative isolate overflow-hidden bg-slate-950">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: "url('/hero-concert.png')" }}
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-blue-950/55" />

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="text-sm font-bold text-sky-300">{area.prefecture}のライブ・イベント遠征</p>
          <h1 className="mt-3 max-w-4xl text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            {area.name}のライブ遠征に便利なホテル
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-100 sm:text-lg">
            会場と利用する駅から宿泊先を選び、会場別ページでホテルの距離・参考料金・口コミを比較できます。
          </p>
          <a href="#area-venues" className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            会場からホテルを探す <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      <section id="area-venues" aria-labelledby="area-venues-heading" className="scroll-mt-28 mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="area-venues-heading" className="text-2xl font-black tracking-tight sm:text-3xl">
              {area.name}のライブ・イベント会場
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              参加する会場を選択して、周辺のホテルを1km・3km・5km以内で検索できます。
            </p>
          </div>
          <span className="rounded-full bg-blue-100 px-3 py-1.5 text-sm font-bold text-blue-800">掲載{venues.length}会場</span>
        </div>

        <ul className="mt-5 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {venues.map((venue) => (
            <li key={venue.id} className="min-w-0">
              <a
                href={`/venues/${venue.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-slate-200">
                  <img
                    src={venue.venue_image_url?.trim() || '/hero-concert.png'}
                    alt=""
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="break-words text-lg font-extrabold leading-snug text-slate-900">{venue.name}</h3>
                  {venue.address?.trim() && (
                    <p className="mt-2 break-words text-sm leading-6 text-slate-600">{venue.address}</p>
                  )}
                  <span className="mt-auto flex items-center justify-between gap-2 pt-4 text-sm font-bold text-blue-700">
                    周辺のホテルを見る <span aria-hidden="true" className="shrink-0 transition group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="stay-areas-heading" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
          <h2 id="stay-areas-heading" className="text-2xl font-black tracking-tight sm:text-3xl">
            {area.name}での宿泊エリアの選び方
          </h2>
          <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-700 sm:text-base">{guide.intro}</p>

          <div className="mt-6 grid items-stretch gap-4 md:grid-cols-3">
            {guide.stayAreas.map((stayArea) => {
              const related = stayArea.venueIds.flatMap((id) => {
                const venue = venuesById.get(id)
                return venue ? [venue] : []
              })
              return (
                <article key={stayArea.name} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <h3 className="text-lg font-extrabold text-slate-900">{stayArea.name}</h3>
                  <p className="mt-2 text-sm font-bold text-blue-700">{stayArea.suitableFor}</p>
                  <p className="mt-3 text-sm leading-7 text-slate-700">{stayArea.description}</p>
                  {related.length > 0 && (
                    <div className="mt-auto pt-4">
                      <p className="mb-2 text-xs font-bold text-slate-500">対象会場からホテルを探す</p>
                      <ul className="space-y-2">
                        {related.map((venue) => (
                          <li key={venue.id}>
                            <a href={`/venues/${venue.id}`} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50">
                              <span className="min-w-0 break-words">{venue.name}</span>
                              <span aria-hidden="true" className="shrink-0">→</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="area-tips-heading" className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
        <h2 id="area-tips-heading" className="text-2xl font-black tracking-tight sm:text-3xl">
          {area.name}への遠征前に確認したいこと
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {guide.tips.map((tip) => (
            <article key={tip.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-extrabold text-slate-900">{tip.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-700">{tip.description}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs leading-6 text-slate-500">
          ※ 会場別検索の距離は直線距離の目安です。実際の徒歩経路・所要時間は地図等でご確認ください。
          料金・空室状況は宿泊日やプランによって変わるため、予約サイトでご確認ください。
        </p>
      </section>

      <section aria-labelledby="area-faq-heading" className="mx-auto max-w-7xl px-4 pb-9 sm:px-6 sm:pb-12 lg:px-8">
        <h2 id="area-faq-heading" className="text-2xl font-black tracking-tight sm:text-3xl">
          {area.name}のホテル探しに関するよくある質問
        </h2>
        <div className="mt-5 space-y-3">
          {guide.faqs.map((faq) => (
            <details key={faq.question} className="group rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <summary className="cursor-pointer list-none font-bold text-slate-900">
                <span className="flex items-start justify-between gap-4">
                  <span>{faq.question}</span>
                  <span aria-hidden="true" className="shrink-0 text-xl leading-none text-indigo-600 transition group-open:rotate-45">＋</span>
                </span>
              </summary>
              <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-7 text-slate-700">{faq.answer}</p>
            </details>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">参照した公式情報</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {guide.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="break-words text-sm font-medium text-blue-700 underline decoration-blue-200 underline-offset-4 hover:text-blue-900">{source.label}</a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-slate-500">情報確認日：{guide.checkedOn}</p>
        </div>
      </section>

      <AreaLinks areas={AREAS.filter((item) => item.slug !== area.slug)} heading="他のライブ遠征エリアを見る" />

      <footer className="bg-slate-950 px-4 py-8 text-center text-sm text-slate-400">
        <a href="/" className="font-bold text-white transition hover:text-sky-300">ライブ会場ホテルサーチ</a>
        <p className="mt-3">© ライブ会場ホテルサーチ</p>
      </footer>
    </main>
  )
}
