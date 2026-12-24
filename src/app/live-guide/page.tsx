import type { Metadata } from 'next'

const BASE_URL = 'https://live-stay-search.vercel.app'

export const metadata: Metadata = {
  title: { absolute: 'ライブ参加に役立つ情報｜交通・持ち物・開演までの準備' },
  description: 'ライブやコンサートに参加する前の交通手段、開演までの過ごし方、持ち物をまとめたガイド。宿泊が必要な方は会場周辺のホテルも検索できます。',
  alternates: { canonical: `${BASE_URL}/live-guide` },
}

// 現在は通常の公式サイトURL。アフィリエイトURL取得後、ここだけ差し替える。
// アフィリエイトリンクへ変更する際は rel に sponsored を追加し、広告である旨を明示する。
const SHOP_LINKS = {
  rakuten: 'https://www.rakuten.co.jp/',
  amazon: 'https://www.amazon.co.jp/',
  bus: 'https://travel.rakuten.co.jp/bus/',
}

export default function LiveGuidePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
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
          <li><a href="/" className="hover:text-indigo-600">トップページ</a></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-slate-800">ライブ参加に役立つ情報</li>
        </ol>
      </nav>

      <section className="relative isolate overflow-hidden bg-slate-950">
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: "url('/hero-concert.png')" }} />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-blue-950/55" />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">ライブ参加に役立つ情報</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-100">会場への移動、開演までの過ごし方、当日の持ち物をまとめて確認しましょう。</p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <nav aria-label="ガイドの目次" className="flex flex-wrap gap-2">
          {[
            { href: '#transport', label: '交通・移動' },
            { href: '#before-live', label: '開演までの過ごし方' },
            { href: '#goods', label: '持ち物・便利グッズ' },
          ].map((item) => (
            <a key={item.href} href={item.href} className="rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-bold text-blue-700 hover:bg-blue-50">{item.label}</a>
          ))}
        </nav>

        <section id="transport" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-extrabold sm:text-2xl">🚆 ライブ会場への交通・移動</h2>
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600">
            <div>
              <h3 className="font-bold text-slate-900">会場へのアクセスを確認する</h3>
              <p>会場の最寄り駅だけでなく、駅からの移動方法や入退場口を公式案内で確認しておきましょう。公演当日は通常と異なる案内になることもあります。</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">新幹線・高速バスで移動する</h3>
              <p>公演の開演・終演予定を基準に、乗り継ぎ時間を含めて交通手段を検討します。予約商品の変更・取消条件や、乗り場も事前に確認してください。</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">日帰りの場合は帰りの交通手段も確認する</h3>
              <p>終演時間は予定から変わる場合があります。終電や最終便に間に合うか、会場から駅までの混雑時間も含めて余裕を持って計画しましょう。</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="/venues" className="rounded-full bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700">会場・アクセスを確認する →</a>
            <a href={SHOP_LINKS.bus} target="_blank" rel="noopener noreferrer" className="rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">楽天トラベルの高速バスを見る ↗</a>
          </div>
        </section>

        <section id="before-live" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-extrabold sm:text-2xl">☕ 開演までの過ごし方</h2>
          <div className="mt-5 space-y-4 text-sm leading-7 text-slate-600">
            <div>
              <h3 className="font-bold text-slate-900">待ち合わせ・食事</h3>
              <p>駅周辺や会場近くで待ち時間を過ごす場所を探しておくと安心です。営業時間と公演当日の混雑を考え、候補を複数用意しましょう。</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">荷物の預け先</h3>
              <p>会場の持ち込み規定を確認し、必要に応じて駅のコインロッカーや手荷物預かりサービスを検討しましょう。空き状況や預けられるサイズは各サービスで確認してください。</p>
            </div>
            <div>
              <h3 className="font-bold text-slate-900">物販・入場の時間</h3>
              <p>公式の物販開始時刻、入場案内、電子チケットの表示方法を事前に確認し、余裕を持って会場に到着できるようにしましょう。</p>
            </div>
          </div>
          <a href="/#venue-areas" className="mt-5 inline-flex rounded-full bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700">エリアから会場を探す →</a>
        </section>

        <section id="goods" className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-extrabold sm:text-2xl">🎒 ライブの持ち物・便利グッズ</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">公演・会場の持ち込み規定に合わせて準備しましょう。</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              { icon: '🔭', name: '双眼鏡', detail: '座席からステージまでの距離や、会場の持ち込みルールに合わせて選びましょう。' },
              { icon: '🔋', name: 'モバイルバッテリー', detail: '電子チケットや乗換案内を利用するスマホの充電対策に。' },
              { icon: '👜', name: 'コンパクトなバッグ', detail: '荷物の量や会場の持ち込みサイズの制限を確認しましょう。' },
              { icon: '☔', name: '雨・暑さ・寒さ対策グッズ', detail: '屋外の待ち時間や季節に応じて準備しましょう。' },
            ].map((item) => (
              <li key={item.name} className="rounded-xl bg-slate-50 p-4">
                <h3 className="font-extrabold text-slate-900"><span aria-hidden="true">{item.icon} </span>{item.name}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={SHOP_LINKS.rakuten} target="_blank" rel="noopener noreferrer" className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-800 hover:bg-red-100">楽天市場で探す ↗</a>
            <a href={SHOP_LINKS.amazon} target="_blank" rel="noopener noreferrer" className="rounded-full border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-bold text-amber-900 hover:bg-amber-100">Amazonで探す ↗</a>
          </div>
        </section>

        <section className="rounded-2xl bg-indigo-50 p-5 sm:p-7">
          <h2 className="text-lg font-extrabold text-slate-900">宿泊が必要な方は会場周辺のホテルを検索</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">会場からの距離・参考料金・口コミを比較してホテルを探せます。</p>
          <a href="/#hotel-search" className="mt-4 inline-flex rounded-full bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-indigo-700">ホテル検索 →</a>
        </section>
      </div>

      <footer className="bg-slate-950 px-4 py-8 text-center text-sm text-slate-400">
        <a href="/" className="font-bold text-white hover:text-sky-300">ライブ会場ホテルサーチ</a>
        <p className="mt-3">© ライブ会場ホテルサーチ</p>
      </footer>
    </main>
  )
}
