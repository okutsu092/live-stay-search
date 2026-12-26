import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import LiveGuideShell from '@/components/LiveGuideShell'
import { GUIDE_SITE_URL, getGuideArticle, guideArticles, guideHref, guidePhoto } from '@/lib/live-guide'
import type { GuideArticle, GuideProvider, GuideTable } from '@/lib/live-guide/types'
import { createPublicServerClient } from '@/lib/supabase-server'

// SupabaseのURL変更を次のページ読み込みで反映する。
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
 const { slug } = await params
 const article = getGuideArticle(slug)
 if (!article) notFound()
 return {
   title: { absolute: article.title + '｜ライブ会場ホテルサーチ' },
   description: article.description,
   alternates: { canonical: GUIDE_SITE_URL + guideHref(slug) },
   openGraph: { title: article.title, description: article.description, url: GUIDE_SITE_URL + guideHref(slug), images: [{ url: GUIDE_SITE_URL + guidePhoto(slug).src, width: 744, height: 496, alt: guidePhoto(slug).alt }] },
 }
}

function DetailTable({ table }: { table: GuideTable }) {
 return (
   <figure className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
     <figcaption className="bg-slate-100 px-4 py-3 text-sm font-bold leading-6 text-slate-900">{table.title}</figcaption>
     <div className="overflow-x-auto">
       <table className="w-full border-collapse text-left text-xs leading-6 sm:text-sm">
         <thead className="bg-indigo-50 text-indigo-950">
           <tr>{table.columns.map((column) => <th key={column} scope="col" className="px-3 py-3 font-bold sm:px-4">{column}</th>)}</tr>
         </thead>
         <tbody>
           {table.rows.map((row, i) => (
             <tr key={i} className="border-t border-slate-100 odd:bg-white even:bg-slate-50">
               {row.map((cell, j) => j === 0
                 ? <th key={j} scope="row" className="px-3 py-3 align-top font-semibold text-slate-900 sm:px-4">{cell}</th>
                 : <td key={j} className="px-3 py-3 align-top text-slate-700 sm:px-4">{cell}</td>)}
             </tr>
           ))}
         </tbody>
       </table>
     </div>
     {table.note && <p className="border-t border-slate-100 px-4 py-3 text-xs leading-6 text-slate-600">{table.note}</p>}
   </figure>
 )
}

// 固定の比較図。実際の双眼鏡の見え方をシミュレートするものではありません。
function MagnificationFigure() {
 const views = [{ label: '8倍', scale: 1 }, { label: '10倍', scale: 1.25 }, { label: '12倍', scale: 1.5 }]
 return (
   <figure className="mt-6 rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
     <figcaption className="font-bold text-slate-900">倍率による拡大の違い（概念図）</figcaption>
     <div className="mt-4 grid grid-cols-3 gap-2">
       {views.map((view) => (
         <div key={view.label} className="overflow-hidden rounded-xl bg-slate-950 text-white">
           <div className="aspect-[3/2] overflow-hidden">
             <img src="/guide-images/binocular-stage.webp" alt="" width={744} height={496} loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ transform: 'scale(' + view.scale + ')', transformOrigin: 'center 65%' }} />
           </div>
           <p className="px-1 py-2 text-center text-sm font-bold">{view.label}</p>
         </div>
       ))}
     </div>
     <p className="mt-3 text-xs leading-6 text-slate-600">8倍を基準に同じAI生成画像を1.25倍・1.5倍に拡大した大きさの比較です。製品の実際の視野、見え方、明るさ、解像度を再現するものではありません。</p>
   </figure>
 )
}

function BatteryFigure() {
 const levels = [{ label: '5,000mAh', wh: '18.5Wh', width: '25%' }, { label: '10,000mAh', wh: '37Wh', width: '50%' }, { label: '20,000mAh', wh: '74Wh', width: '100%' }]
 return (
   <figure className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
     <figcaption className="font-bold text-slate-900">内蔵電池のエネルギー量を比較（3.7Vで計算）</figcaption>
     <div className="mt-4 space-y-4">
       {levels.map((level) => (
         <div key={level.label}>
           <div className="mb-1 flex justify-between gap-2 text-sm font-bold text-slate-700"><span>{level.label}</span><span>{level.wh}</span></div>
           <div className="h-4 rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-indigo-600" style={{ width: level.width }} /></div>
         </div>
       ))}
     </div>
     <p className="mt-3 text-xs leading-6 text-slate-600">内蔵セルの公称電圧を3.7Vと仮定した計算例。実際に端末へ供給できる量は変換損失などにより小さくなります。</p>
   </figure>
 )
}

type AffiliateRow = {
 link_key: string
 rakuten_url: string | null
 amazon_url: string | null
}

type AffiliateDestinations = Record<GuideProvider, string | null>
type AffiliateMap = Map<string, AffiliateDestinations>
type DisplayGuideLink = { label: string; url: string; sponsored: boolean; provider?: GuideProvider }

// URLは管理者がSupabaseで登録したものをそのまま使用する。
// 日本向けの公式ストアと一般的な公式短縮リンクのみ許可。
const providerHosts: Record<GuideProvider, string[]> = {
 rakuten: ['rakuten.co.jp', 'r10.to'],
 amazon: ['amazon.co.jp', 'amzn.to', 'amzn.asia'],
}

function safeAffiliateUrl(value: string | null, provider: GuideProvider): string | null {
 if (typeof value !== 'string' || !value.trim()) return null
 const raw = value.trim()
 try {
   const url = new URL(raw)
   if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
   const host = url.hostname.toLowerCase()
   const allowed = providerHosts[provider].some(domain =>
     host === domain || host.endsWith('.' + domain)
   )
   return allowed ? raw : null
 } catch {
   return null
 }
}

async function getAffiliateLinks(article: GuideArticle): Promise<AffiliateMap> {
 const keys = [
   ...(article.products ?? []).map(product => product.linkKey),
   ...(article.links ?? []).flatMap(link => link.affiliateKey ? [link.affiliateKey] : []),
 ]
 const result: AffiliateMap = new Map()
 // 非収益記事はDBへの追加問い合わせをしない。
 if (keys.length === 0) return result

 try {
   const supabase = createPublicServerClient()
   const { data, error } = await supabase
     .from('guide_affiliate_links')
     .select('link_key, rakuten_url, amazon_url')
     .eq('article_slug', article.slug)
     .eq('is_active', true)
     .in('link_key', keys)
     .returns<AffiliateRow[]>()

   if (error) {
     console.error('ガイドの広告リンク取得に失敗:', error.code)
     return result
   }

   for (const row of data ?? []) {
     result.set(row.link_key, {
       rakuten: safeAffiliateUrl(row.rakuten_url, 'rakuten'),
       amazon: safeAffiliateUrl(row.amazon_url, 'amazon'),
     })
   }
 } catch {
   // リンク取得失敗時にも記事本文・ホテル検索は通常通り表示する。
   console.error('ガイドの広告リンク取得に失敗')
 }

 return result
}

function resolveGuideLinks(article: GuideArticle, affiliateLinks: AffiliateMap): DisplayGuideLink[] {
 const links: DisplayGuideLink[] = []

 for (const link of article.links ?? []) {
   if (link.affiliateKey && link.provider) {
     const url = affiliateLinks.get(link.affiliateKey)?.[link.provider]
     if (url) links.push({ label: link.label, url, sponsored: true, provider: link.provider })
   } else if (link.url) {
     links.push({ label: link.label, url: link.url, sponsored: false })
   }
 }

 return links
}

function AffiliateNotice() {
 return (
   <p className="mt-3 text-xs leading-6 text-slate-500">
     広告・PR：商品購入・予約により当サイトが紹介料を受け取る場合があります。
   </p>
 )
}

const shopButtonBase = 'inline-flex min-h-14 w-full items-center justify-center gap-1 rounded-xl px-3 py-3 text-center font-extrabold leading-6 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2'

function shopButtonClass(provider: GuideProvider) {
 return shopButtonBase + (provider === 'rakuten'
   ? ' bg-red-700 text-white hover:bg-red-800'
   : ' bg-amber-400 text-slate-950 hover:bg-amber-500')
}

function hasProductLinks(article: GuideArticle, affiliateLinks: AffiliateMap) {
 return (article.products ?? []).some(product => {
   const urls = affiliateLinks.get(product.linkKey)
   return Boolean(urls?.rakuten || urls?.amazon)
 })
}

function BookingLinks({ links, isBus }: { links: DisplayGuideLink[]; isBus: boolean }) {
 if (!links.length) return null

 return (
   <aside id="booking-links" className="mt-6 scroll-mt-24 rounded-2xl border border-red-200 bg-red-50 p-5 shadow-sm sm:p-6">
     <h3 className="text-xl font-black leading-7 text-slate-900">
       {isBus ? '高速バスの空席・料金をチェック' : '予約先で料金・空き状況を確認する'}
     </h3>
     <p className="mt-2 text-sm leading-7 text-slate-700">
       {isBus ? '出発地・目的地・乗車日を指定して、利用できる高速バスを比較しましょう。' : '利用する日程や条件を指定して、予約先で最新情報を確認できます。'}
     </p>
     <AffiliateNotice />
     <div className="mt-4 grid gap-3">
       {links.map(link => (
         <a key={link.label} href={link.url} target="_blank" rel="sponsored noopener noreferrer" className={shopButtonClass(link.provider ?? 'rakuten') + ' text-base sm:text-lg'}>
           {link.label}<span aria-hidden="true">→</span>
         </a>
       ))}
     </div>
   </aside>
 )
}

function ProductLinks({ article, affiliateLinks }: { article: GuideArticle; affiliateLinks: AffiliateMap }) {
 if (!article.products?.length) return null
 const hasLinks = hasProductLinks(article, affiliateLinks)

 return (
   <section id="product-links" className="mt-9 scroll-mt-24 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 shadow-sm sm:p-6">
     <h2 className="text-xl font-black text-indigo-950 sm:text-2xl">タイプ別に商品を探す</h2>
     <p className="mt-2 text-sm leading-7 text-slate-600">紹介した選び方を参考に、各ショップで仕様・価格・レビューを確認できます。</p>
     {hasLinks ? <AffiliateNotice /> : (
       <p className="mt-3 text-xs text-slate-500">現在、商品へのリンクは掲載していません。</p>
     )}
     <div className="mt-4 grid gap-3 sm:grid-cols-2">
       {article.products.map((product) => {
         const urls = affiliateLinks.get(product.linkKey)
         const rakuten = urls?.rakuten
         const amazon = urls?.amazon

         return (
           <div key={product.linkKey} className="flex flex-col rounded-xl border border-indigo-100 bg-white p-4 shadow-sm sm:p-5">
             <div className="flex items-start gap-3">
               <div>
                 <h3 className="text-base font-extrabold leading-6 text-slate-900 sm:text-lg">{product.title}</h3>
                 <p className="mt-1 text-sm leading-6 text-slate-600">{product.detail}</p>
               </div>
             </div>
             {(rakuten || amazon) && (
               <div className={'mt-auto grid gap-2 pt-4 ' + (rakuten && amazon ? 'grid-cols-2' : 'grid-cols-1')}>
                 {rakuten && <a href={rakuten} target="_blank" rel="sponsored noopener noreferrer" className={shopButtonClass('rakuten') + ' flex-col text-sm'}><span>楽天市場</span><span className="text-xs">商品を見る →</span></a>}
                 {amazon && <a href={amazon} target="_blank" rel="sponsored noopener noreferrer" className={shopButtonClass('amazon') + ' flex-col text-sm'}><span>Amazon</span><span className="text-xs">商品を見る →</span></a>}
               </div>
             )}
           </div>
         )
       })}
     </div>
   </section>
 )
}

export default async function GuideArticlePage({ params }: Props) {
 const { slug } = await params
 const article = getGuideArticle(slug)
 if (!article) notFound()

 const affiliateLinks = await getAffiliateLinks(article)
 const guideLinks = resolveGuideLinks(article, affiliateLinks)
 const sponsoredLinks = guideLinks.filter(link => link.sponsored)
 const regularLinks = guideLinks.filter(link => !link.sponsored)
 const productsAvailable = hasProductLinks(article, affiliateLinks)
 const busSectionIndex = slug === 'transport' ? article.sections.findIndex(section => section.title.startsWith('高速バス：')) : -1

 const url = GUIDE_SITE_URL + guideHref(slug)
 const related = article.related.map((id) => guideArticles.find((item) => item.slug === id)).filter((item): item is GuideArticle => item !== undefined)
 const jsonLd = {
   '@context': 'https://schema.org',
   '@graph': [
     { '@type': 'Article', headline: article.title, description: article.description, mainEntityOfPage: url, image: [GUIDE_SITE_URL + guidePhoto(slug).src], inLanguage: 'ja' },
     { '@type': 'BreadcrumbList', itemListElement: [
       { '@type': 'ListItem', position: 1, name: 'トップページ', item: GUIDE_SITE_URL },
       { '@type': 'ListItem', position: 2, name: 'ライブ参加に役立つ情報', item: GUIDE_SITE_URL + '/live-guide' },
       { '@type': 'ListItem', position: 3, name: article.shortTitle, item: url },
     ] },
   ],
 }

 return (
   <LiveGuideShell title={article.title} description={article.description} articleTitle={article.shortTitle}>
     <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\u003c') }} />
     <article className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
       <figure className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
         <img {...guidePhoto(slug)} loading="eager" fetchPriority="high" decoding="async" className="max-h-[420px] w-full object-cover" />
         <figcaption className="px-4 py-2 text-right text-xs text-slate-500">イメージ画像（AI生成）</figcaption>
       </figure>
       <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5 sm:p-6">
         <h2 className="flex items-center gap-2 text-lg font-black text-indigo-950">まず押さえておきたいポイント</h2>
         <ul className="mt-4 space-y-3">
           {article.summary.map((point) => (
             <li key={point} className="flex gap-3 text-sm leading-7 text-slate-800 sm:text-base"><span aria-hidden="true" className="shrink-0 font-bold text-indigo-700">✓</span>{point}</li>
           ))}
         </ul>
         {(productsAvailable || sponsoredLinks.length > 0) && (
           <div className={'mt-4 grid gap-3 border-t border-indigo-200 pt-4' + (productsAvailable && sponsoredLinks.length > 0 ? ' sm:grid-cols-2' : '')}>
             {productsAvailable && <a href="#product-links" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-800">タイプ別に商品を探す <span aria-hidden="true">↓</span></a>}
             {sponsoredLinks.length > 0 && <a href="#booking-links" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-red-800">{slug === 'transport' ? '高速バスの空席・料金を確認' : '予約先を確認'} <span aria-hidden="true">↓</span></a>}
           </div>
         )}
       </section>
       <nav aria-label="記事の目次" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
         <h2 className="font-extrabold">この記事の内容</h2>
         <ol className="mt-3 space-y-2 text-sm leading-6 text-indigo-800">
           <li><a href="#comparison" className="hover:underline">{article.comparisonTitle}</a></li>
           {article.products?.length ? <li><a href="#product-links" className="hover:underline">タイプ別に商品を探す</a></li> : null}
           {article.sections.map((section, i) => (
             <li key={section.title}><a href={'#point-' + (i + 1)} className="hover:underline">{section.title}</a></li>
           ))}
           <li><a href="#checklist" className="hover:underline">確認チェックリスト</a></li>
           {sponsoredLinks.length > 0 && <li><a href="#booking-links" className="hover:underline">{slug === 'transport' ? '高速バスの空席・料金を確認' : '予約先を確認'}</a></li>}
           <li><a href="#article-faq" className="hover:underline">よくある質問</a></li>
         </ol>
       </nav>

       <section id="comparison" className="mt-9 scroll-mt-24">
         <h2 className="text-xl font-black leading-8 sm:text-2xl">{article.comparisonTitle}</h2>
         <div className="mt-4 grid gap-3 sm:grid-cols-2">
           {article.comparison.map((item) => (
             <div key={item.title} className="rounded-2xl border border-slate-200 border-t-4 border-t-indigo-500 bg-white p-5 shadow-sm">
               <div className="flex items-center gap-3">
                 <div className="min-w-0">
                   <h3 className="text-lg font-black leading-6">{item.title}</h3>
                   <p className="mt-1 text-xs font-bold leading-5 text-indigo-700">{item.tag}</p>
                 </div>
               </div>
               <p className="mt-3 text-sm leading-7 text-slate-700">{item.detail}</p>
             </div>
           ))}
         </div>
       </section>

       <ProductLinks article={article} affiliateLinks={affiliateLinks} />

       {article.sections.map((section, i) => (
         <section key={section.title} id={'point-' + (i + 1)} className="mt-9 scroll-mt-24 border-t border-slate-200 pt-7">
           <h2 className="flex items-start gap-3 text-xl font-black leading-8 sm:text-2xl">
             <span aria-hidden="true" className="mt-1 h-6 w-1 shrink-0 rounded-full bg-indigo-600" />
             <span>{section.title}</span>
           </h2>
           <div className="mt-4 space-y-4 text-[15px] leading-8 text-slate-700 sm:text-base">
             {section.paragraphs.map((paragraph, j) => <p key={j}>{paragraph}</p>)}
           </div>
           {section.table && <DetailTable table={section.table} />}
           {i === 0 && slug === 'binoculars' && <MagnificationFigure />}
           {i === 0 && slug === 'mobile-battery' && <BatteryFigure />}
           {section.example && (
             <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50 p-4 sm:p-5">
               <h3 className="flex items-start gap-2 font-bold leading-6 text-sky-950">{section.example.title}</h3>
               <p className="mt-2 text-sm leading-7 text-slate-700 sm:text-base">{section.example.text}</p>
             </div>
           )}
           {section.caution && (
             <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
               <p className="flex items-center gap-2 font-bold text-amber-950">注意点</p>
               <p className="mt-2 text-sm leading-7 text-slate-800">{section.caution}</p>
             </div>
           )}
           {i === busSectionIndex && <BookingLinks links={sponsoredLinks} isBus />}
         </section>
       ))}

       <section id="checklist" className="mt-9 scroll-mt-24 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
         <h2 className="flex items-center gap-2 text-xl font-black text-emerald-950">確認チェックリスト</h2>
         <ul className="mt-4 grid gap-2 sm:grid-cols-2">
           {article.checks.map((check) => (
             <li key={check} className="flex gap-2 rounded-lg bg-white/80 px-3 py-2 text-sm leading-6 text-slate-800"><span aria-hidden="true" className="shrink-0 font-bold text-emerald-700">□</span>{check}</li>
           ))}
         </ul>
       </section>

       {busSectionIndex === -1 && <BookingLinks links={sponsoredLinks} isBus={slug === 'transport'} />}

       {(productsAvailable || (busSectionIndex >= 0 && sponsoredLinks.length > 0)) && (
         <div className="mt-5 flex flex-wrap gap-3">
           {productsAvailable && <a href="#product-links" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo-700 px-5 py-3 font-extrabold text-white shadow-sm transition hover:bg-indigo-800">タイプ別に商品を探す ↑</a>}
           {busSectionIndex >= 0 && sponsoredLinks.length > 0 && <a href="#booking-links" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-red-700 px-5 py-3 font-extrabold text-white shadow-sm transition hover:bg-red-800">高速バスの空席・料金を確認 ↑</a>}
         </div>
       )}

       {regularLinks.length > 0 && (
         <div className="mt-6">
           <div className="mt-3 flex flex-wrap gap-3">
             {regularLinks.map((link) => (
               <a key={link.label} href={link.url} target={link.url.startsWith('https://') ? '_blank' : undefined} rel={link.url.startsWith('https://') ? 'noopener noreferrer' : undefined} className="rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm font-bold text-indigo-800 transition hover:bg-indigo-50">{link.label} →</a>
             ))}
           </div>
         </div>
       )}

       <section id="article-faq" className="mt-9 scroll-mt-24">
         <h2 className="text-xl font-black sm:text-2xl">よくある質問</h2>
         <div className="mt-4 space-y-3">
           {article.faq.map((item) => (
             <details key={item.q} className="group rounded-xl border border-slate-200 bg-white p-4">
               <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-bold leading-7"><span>{item.q}</span><span aria-hidden="true" className="text-lg text-indigo-600 transition group-open:rotate-45">＋</span></summary>
               <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-7 text-slate-700">{item.a}</p>
             </details>
           ))}
         </div>
       </section>

       {article.sources.length > 0 && (
       <section className="mt-9 rounded-xl border border-slate-200 bg-white p-5">
         <h2 className="font-bold">参考情報・公式案内</h2>
         <ul className="mt-3 space-y-2 text-sm leading-6">
           {article.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="break-words text-indigo-700 underline underline-offset-2">{source.label}</a></li>)}
         </ul>
       </section>
       )}

       <section className="mt-9">
         <h2 className="text-xl font-black">あわせて読みたい</h2>
         <div className="mt-4 grid gap-3 sm:grid-cols-3">
           {related.map((item) => (
             <a key={item.slug} href={guideHref(item.slug)} className="flex items-center gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white font-bold leading-6 text-slate-900 hover:border-indigo-300 hover:bg-indigo-50 sm:flex-col sm:items-start sm:gap-0">
               <img {...guidePhoto(item.slug)} alt="" loading="lazy" decoding="async" className="h-20 w-28 shrink-0 object-cover sm:aspect-[3/2] sm:h-auto sm:w-full" /><span className="p-3 text-sm">{item.shortTitle} →</span>
             </a>
           ))}
         </div>
         <a href="/live-guide" className="mt-4 inline-flex text-sm font-bold text-indigo-700 hover:underline">← ライブ参加ガイド一覧へ</a>
       </section>

       <aside className="mt-9 rounded-2xl bg-indigo-950 p-6 text-white">
         <h2 className="text-lg font-black">遠征で宿泊するなら、会場周辺のホテルを比較</h2>
         <p className="mt-2 text-sm leading-7 text-indigo-100">距離、料金、口コミを見ながらホテルを探せます。</p>
         <a href="/#hotel-search" className="mt-4 inline-flex rounded-full bg-white px-6 py-3 text-sm font-bold text-indigo-900 hover:bg-indigo-50">ホテル検索 →</a>
       </aside>
     </article>
   </LiveGuideShell>
 )
}
