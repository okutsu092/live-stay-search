// HomeClient（クライアント）と会場・エリアページ（サーバー）で共用。
import { AREAS, areaHref, type AreaSummary } from '@/lib/areas'

type Props = {
  areas?: readonly AreaSummary[]
  heading?: string
}

export default function AreaLinks({
  areas = AREAS,
  heading = 'ライブ遠征の宿泊エリアから探す',
}: Props) {
  if (areas.length === 0) return null

  return (
    <section
      id="area-guide"
      aria-labelledby="area-guide-heading"
      className="scroll-mt-28 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
    >
      <h2 id="area-guide-heading" className="text-xl font-black text-slate-900 sm:text-2xl">
        {heading}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {areas.map((area) => (
          <a
            key={area.slug}
            href={areaHref(area)}
            className="group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:p-5"
          >
            <span className="text-xs font-semibold text-slate-500">{area.prefecture}</span>
            <h3 className="mt-1 text-lg font-black text-slate-900">{area.name}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{area.summary}</p>
            <span className="mt-auto flex items-center justify-between gap-3 pt-4 text-sm font-bold text-blue-700">
              会場・宿泊エリアを見る
              <span aria-hidden="true" className="shrink-0 transition group-hover:translate-x-1">→</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  )
}
