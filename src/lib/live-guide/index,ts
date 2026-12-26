import { goodsArticles } from './goods'
import { journeyArticles } from './journey'
import { seasonArticles } from './season'
import type { GuideCategory } from './types'

export const GUIDE_SITE_URL = 'https://live-stay-search.vercel.app'
export const guideArticles = [...goodsArticles, ...journeyArticles, ...seasonArticles]

export const guideCategories: { id: GuideCategory; icon: string; title: string; description: string }[] = [
  { id: 'transport', icon: '🚆', title: 'ライブ会場への交通・移動', description: '往復の交通手段や荷物、宿泊先の選び方を考える。' },
  { id: 'before-live', icon: '☕', title: '開演までの過ごし方', description: '待ち時間や食事、荷物の預け方を事前に準備。' },
  { id: 'goods', icon: '🎒', title: 'ライブの持ち物・便利グッズ', description: '必要な持ち物とグッズの比較・選び方。' },
  { id: 'season', icon: '☀️', title: '季節別のライブ対策', description: '暑さや寒さ、雨などの天候に備える。' },
  { id: 'viewing', icon: '🎫', title: '座席・ライブの楽しみ方', description: '座席やステージ構成に合わせた準備。' },
]

export const guideHref = (slug: string) => '/live-guide/' + slug
export const getGuideArticle = (slug: string) => guideArticles.find((article) => article.slug === slug)

// 記事用のオリジナル生成イメージ。実在する施設・製品の写真ではありません。
const guideImageAlt: Record<string, string> = {
  binoculars: 'ライブ会場を背景にした双眼鏡',
  'mobile-battery': 'スマートフォンとモバイルバッテリー',
  bags: 'タオルとペンライトを入れた小型バッグ',
  checklist: 'ライブの持ち物を並べたイメージ',
  transport: '駅のホームと列車',
  'before-live': '開演前に休憩するカフェのイメージ',
  luggage: 'キャリーケースとコインロッカー',
  hotels: '遠征先のホテル客室のイメージ',
  'summer-live': '屋外ライブの暑さ対策グッズ',
  'winter-live': '冬のライブに向けた防寒着と小物',
  seats: '架空の屋内ライブ会場の座席とステージ',
}

export function guidePhoto(slug: string) {
  return {
    src: '/guide-images/' + slug + '.webp',
    alt: guideImageAlt[slug] ?? 'ライブ参加ガイドのイメージ',
    width: 744,
    height: 496,
  }
}
