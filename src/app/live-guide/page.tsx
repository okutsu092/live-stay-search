import type { Metadata } from 'next'
import LiveGuideShell from '@/components/LiveGuideShell'
import { GUIDE_SITE_URL, guideArticles, guideCategories, guideHref, guidePhoto } from '@/lib/live-guide'

const title = 'ライブ参加に役立つ情報'
const description = 'ライブの持ち物、交通手段、開演までの過ごし方、双眼鏡やモバイルバッテリーの選び方など、ライブに参加する前に役立つガイドをまとめました。'

export const metadata: Metadata = {
  title: { absolute: title + '｜ライブ会場ホテルサーチ' },
  description,
  alternates: { canonical: GUIDE_SITE_URL + '/live-guide' },
}

export default function LiveGuidePage() {
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'トップページ', item: GUIDE_SITE_URL },
      { '@type': 'ListItem', position: 2, name: title, item: GUIDE_SITE_URL + '/live-guide' },
    ],
  }

  return (
    <LiveGuideShell title={title} description={description}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, '\\u003c') }} />
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <nav aria-label="記事カテゴリ" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {guideCategories.map((category) => (
            <a key={category.id} href={'#' + category.id} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs font-bold leading-5 text-slate-800 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 sm:text-sm">
              {category.title}
            </a>
          ))}
        </nav>
        {guideCategories.map((category) => (
          <section key={category.id} id={category.id} className="mt-9 scroll-mt-24">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-11 w-1 shrink-0 rounded-full bg-indigo-600" />
              <div>
                <h2 className="text-xl font-black text-slate-900 sm:text-2xl">{category.title}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">{category.description}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
              {guideArticles.filter((article) => article.category === category.id).map((article) => (
                <a key={article.slug} href={guideHref(article.slug)} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-lg">
                  <div className="aspect-[3/2] overflow-hidden bg-slate-100">
                    <img {...guidePhoto(article.slug)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <h3 className="font-extrabold leading-6 text-slate-900">{article.shortTitle}</h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">{article.description}</p>
                    <span className="mt-auto pt-4 text-sm font-bold text-indigo-700">詳しく見る <span aria-hidden="true">→</span></span>
                  </div>
                </a>
              ))}
            </div>
          </section>
        ))}
        <p className="mt-5 text-xs text-slate-500">掲載画像は記事内容を説明するAI生成イメージです。</p>
        <section className="mt-10 rounded-2xl bg-indigo-950 p-6 text-white sm:p-8">
          <h2 className="text-xl font-black">遠征で宿泊する方へ</h2>
          <p className="mt-2 text-sm leading-7 text-indigo-100">ライブ会場周辺のホテルを距離・料金・口コミで比較できます。</p>
          <a href="/#hotel-search" className="mt-5 inline-flex rounded-full bg-white px-6 py-3 font-bold text-indigo-900 transition hover:bg-indigo-50">ホテル検索 →</a>
        </section>
      </div>
    </LiveGuideShell>
  )
}
