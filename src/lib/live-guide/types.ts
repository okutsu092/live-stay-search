export type GuideCategory = 'goods' | 'transport' | 'before-live' | 'season' | 'viewing'
export type GuideTable = { title: string; columns: string[]; rows: string[][]; note?: string }
export type GuideSection = { icon: string; title: string; paragraphs: string[]; table?: GuideTable; example?: { title: string; text: string }; caution?: string }
export type GuideProvider = 'rakuten' | 'amazon'
export type GuideLink =
  | { label: string; url: string; affiliateKey?: never; provider?: never }
  | { label: string; affiliateKey: string; provider: GuideProvider; url?: never }

export type GuideArticle = {
  slug: string
  category: GuideCategory
  icon: string
  shortTitle: string
  title: string
  description: string
  summary: string[]
  comparisonTitle: string
  comparison: { icon: string; title: string; tag: string; detail: string }[]
  sections: GuideSection[]
  checks: string[]
  faq: { q: string; a: string }[]
  products?: { icon: string; title: string; linkKey: string; detail: string }[]
  links?: GuideLink[]
  sources: { label: string; url: string }[]
  related: string[]
}
