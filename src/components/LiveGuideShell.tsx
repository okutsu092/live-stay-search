import type { ReactNode } from 'react'

type Props = {
  title: string
  description: string
  articleTitle?: string
  children: ReactNode
}

export default function LiveGuideShell({ title, description, articleTitle, children }: Props) {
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
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 text-xs text-slate-500 sm:px-6 sm:text-sm lg:px-8">
          <li><a href="/" className="hover:text-indigo-600">トップページ</a></li>
          <li aria-hidden="true">/</li>
          {articleTitle ? (
            <>
              <li><a href="/live-guide" className="hover:text-indigo-600">ライブ参加に役立つ情報</a></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-slate-800">{articleTitle}</li>
            </>
          ) : <li aria-current="page" className="font-medium text-slate-800">ライブ参加に役立つ情報</li>}
        </ol>
      </nav>
      {articleTitle ? (
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-4xl px-4 pb-6 pt-7 sm:px-6 sm:pb-8 sm:pt-10">
            <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
            <p className="mt-4 text-base leading-7 text-slate-600">{description}</p>
          </div>
        </section>
      ) : (
      <section className="relative isolate overflow-hidden bg-slate-950">
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: "url('/hero-concert.png')" }} />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-blue-950/60" />
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-8 sm:gap-6 sm:px-6 sm:py-12 lg:px-8">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">{title}</h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-100 sm:text-base">{description}</p>
          </div>
        </div>
      </section>
      )}
      {children}
      <footer className="mt-8 bg-slate-950 px-4 py-8 text-center text-sm text-slate-400">
        <a href="/" className="font-bold text-white transition hover:text-sky-300">ライブ会場ホテルサーチ</a>
        <nav aria-label="フッターナビゲーション" className="mt-4 flex flex-wrap justify-center gap-4">
          <a href="/venues" className="hover:text-white">会場一覧</a>
          <a href="/live-guide" className="hover:text-white">ライブ参加ガイド</a>
          <a href="/faq" className="hover:text-white">よくある質問</a>
        </nav>
        <p className="mt-4">© ライブ会場ホテルサーチ</p>
      </footer>
    </main>
  )
}
