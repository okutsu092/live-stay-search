'use client'

import { useEffect, useMemo, useState } from 'react'
import type { Venue } from '@/app/HomeClient'
import { groupVenuesByPrefecture } from '@/lib/group-venues'
import { groupTokyoVenues } from '@/lib/group-tokyo-venues'

function VenueLinks({ venues }: { venues: { id: number; name: string }[] }) {
  return (
    <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {venues.map((venue) => (
        <li key={venue.id}>
          <a href={`/venues/${venue.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800">
            <span>{venue.name}周辺のホテル</span><span aria-hidden="true">→</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function FeaturedVenueCards({ venues }: { venues: Venue[] }) {
  if (!venues.length) return null

  return (
    <section aria-labelledby="featured-venues-heading" className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="featured-venues-heading" className="text-lg font-black tracking-tight text-slate-900 sm:text-2xl">
            主要ライブ・イベント会場周辺のホテルを探す
          </h2>
          <a href="/venues" className="hidden text-sm font-bold text-blue-700 hover:text-blue-900 md:inline-flex">
            全会場を見る →
          </a>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-2 sm:gap-4 xl:grid-cols-4">
          {venues.map((venue, index) => (
            <li key={venue.id} className={`min-w-0 ${index >= 9 ? 'hidden md:block' : ''}`}>
              <a href={`/venues/${venue.id}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:border-blue-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-2xl text-slate-400">♪</span>
                  {/* 既存の画像URLを使用。未登録・読み込み失敗時は共通画像またはアイコン。 */}
                  <img
                    src={venue.venue_image_url?.trim() || '/hero-concert.png'}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    onError={(event) => {
                      const img = event.currentTarget
                      if (!img.src.endsWith('/hero-concert.png')) {
                        img.src = '/hero-concert.png'
                      } else {
                        img.style.visibility = 'hidden'
                      }
                    }}
                  />
                </div>
                <div className="flex flex-1 flex-col p-2 sm:p-3">
                  <span className="text-[10px] font-medium leading-4 text-slate-500 sm:text-xs">{venue.prefecture ?? ''}</span>
                  <h3 className="mt-1 break-words text-xs font-extrabold leading-snug text-slate-900 sm:text-base">{venue.name}</h3>
                  <span className="mt-auto flex items-center justify-between gap-1 pt-2 text-[10px] font-bold leading-4 text-blue-700 sm:text-sm">
                    <span>ホテルを見る</span><span aria-hidden="true">→</span>
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <a href="/venues" className="mx-auto mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100 md:hidden">
          すべての会場を見る <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  )
}

export function VenueAreaList({ venues, compact = true }: { venues: Venue[]; compact?: boolean }) {
  const groups = useMemo(() => groupVenuesByPrefecture(venues), [venues])
  const [activeRegion, setActiveRegion] = useState<number | null>(null)
  const [activeWard, setActiveWard] = useState<number | null>(null)

  // 既存の都道府県・区アンカーへの直接アクセスにも対応。
  useEffect(() => {
    if (!compact) return
    function revealHash() {
      const match = /^#venue-area-(\d+)(?:-tokyo-(\d+))?$/.exec(window.location.hash)
      if (!match) return
      setActiveRegion(Number(match[1]))
      setActiveWard(match[2] === undefined ? null : Number(match[2]))
    }
    revealHash()
    window.addEventListener('hashchange', revealHash)
    return () => window.removeEventListener('hashchange', revealHash)
  }, [compact])

  useEffect(() => {
    if (!compact || activeRegion === null) return
    const expected = `#venue-area-${activeRegion}${activeWard === null ? '' : `-tokyo-${activeWard}`}`
    if (window.location.hash !== expected) return
    const frame = requestAnimationFrame(() => document.getElementById(expected.slice(1))?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [compact, activeRegion, activeWard])

  return (
    <section id="venue-areas" aria-labelledby="venue-areas-heading" className="scroll-mt-28 border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8">
        <h2 id="venue-areas-heading" className="text-xl font-black text-slate-900 sm:text-2xl">エリアから会場を探す</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">都道府県を選んで、会場周辺のホテルを探せます。</p>
        <nav aria-label="都道府県別会場" className={compact ? 'mt-4 grid grid-cols-2 gap-2 md:flex md:flex-wrap' : 'mt-4 flex flex-wrap gap-2'}>
          {groups.map((group, index) => (
            <div key={group.prefecture}>
              {compact && (
                <button
                  type="button"
                  aria-expanded={activeRegion === index}
                  aria-controls={`venue-area-${index}`}
                  onClick={() => {
                    setActiveRegion(activeRegion === index ? null : index)
                    setActiveWard(null)
                  }}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-1 rounded-xl border px-3 py-2 text-left text-sm font-extrabold transition md:hidden ${activeRegion === index ? 'border-blue-400 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-800'}`}
                >
                  <span>{group.prefecture}<span className="block text-xs font-medium text-slate-500">{group.venues.length}会場</span></span>
                  <span aria-hidden="true" className="text-blue-700">{activeRegion === index ? '−' : '＋'}</span>
                </button>
              )}
              <a href={`#venue-area-${index}`} className={`${compact ? 'hidden md:inline-flex' : 'inline-flex'} rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-700`}>
                {group.prefecture}（{group.venues.length}）
              </a>
            </div>
          ))}
        </nav>
        <div className="space-y-6 md:mt-8 md:space-y-8">
          {groups.map((group, index) => {
            const tokyoAreas = groupTokyoVenues(group.prefecture, group.venues)
            return (
              <section key={group.prefecture} id={`venue-area-${index}`} className={`scroll-mt-28 ${compact && activeRegion !== index ? 'hidden md:block' : 'mt-4 md:mt-0'}`}>
                <h3 className="border-b border-slate-200 pb-2 text-lg font-extrabold text-slate-900">{group.prefecture}</h3>
                {tokyoAreas ? (
                  <>
                    <nav aria-label="東京の区・23区外" className="mt-4 flex flex-wrap gap-2">
                      {tokyoAreas.map((area, areaIndex) => (
                        <div key={area.label}>
                          {compact && (
                            <button
                              type="button"
                              aria-expanded={activeWard === areaIndex && activeRegion === index}
                              aria-controls={`venue-area-${index}-tokyo-${areaIndex}`}
                              onClick={() => setActiveWard(activeWard === areaIndex ? null : areaIndex)}
                              className={`min-h-10 rounded-full border px-3 py-2 text-xs font-bold md:hidden ${activeWard === areaIndex ? 'border-blue-600 bg-blue-600 text-white' : 'border-blue-100 bg-white text-blue-700'}`}
                            >
                              {area.label}（{area.venues.length}）
                            </button>
                          )}
                          <a href={`#venue-area-${index}-tokyo-${areaIndex}`} className={`${compact ? 'hidden md:inline-flex' : 'inline-flex'} rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 sm:text-sm`}>
                            {area.label}（{area.venues.length}）
                          </a>
                        </div>
                      ))}
                    </nav>
                    <div className="space-y-6 md:mt-5">
                      {tokyoAreas.map((area, areaIndex) => (
                        <section
                          key={area.label}
                          id={`venue-area-${index}-tokyo-${areaIndex}`}
                          className={`scroll-mt-28 ${compact && activeWard !== areaIndex ? 'hidden md:block' : 'mt-4 md:mt-0'}`}
                        >
                          <div className="flex items-center gap-2 border-l-4 border-blue-600 pl-3">
                            <h4 className="text-base font-extrabold text-slate-900">{area.label}</h4>
                            <span className="text-xs font-semibold text-slate-500">{area.venues.length}会場</span>
                          </div>
                          <VenueLinks venues={area.venues} />
                        </section>
                      ))}
                    </div>
                  </>
                ) : (
                  <VenueLinks venues={group.venues} />
                )}
              </section>
            )
          })}
        </div>
        <div className="mt-5 text-center md:mt-8">
          <a href="/venues" className="inline-flex min-h-11 items-center justify-center rounded-full bg-slate-900 px-7 py-3 text-sm font-bold text-white transition hover:bg-slate-700">
            会場一覧を見る →
          </a>
        </div>
      </div>
    </section>
  )
}

const helpLinks = [
  { image: '/guide-images/transport.webp', title: 'ライブ会場への交通・移動', description: '新幹線・高速バス・終演後の移動', href: '/live-guide#transport' },
  { image: '/guide-images/before-live.webp', title: '開演までの過ごし方', description: '待ち時間・荷物・食事の準備', href: '/live-guide#before-live' },
  { image: '/guide-images/checklist.webp', title: 'ライブの持ち物・便利グッズ', description: '双眼鏡・モバイルバッテリーなど', href: '/live-guide#goods' },
]

export function LiveHelpLinks() {
  return (
    <section aria-labelledby="live-help-heading" className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="live-help-heading" className="text-xl font-black text-slate-900 sm:text-2xl">ライブ参加に役立つ情報</h2>
          <a
            href="/live-guide"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:w-auto"
          >
            全11記事を見る →
          </a>
        </div>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {helpLinks.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="group flex h-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-blue-300 hover:bg-blue-50">
                <img src={item.image} alt="" width={744} height={496} loading="lazy" decoding="async" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-extrabold leading-snug text-slate-900">{item.title}</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-600">{item.description}</span>
                </span>
                <span aria-hidden="true" className="shrink-0 font-bold text-blue-700">→</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
