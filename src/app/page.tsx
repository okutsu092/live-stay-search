import type { Metadata } from 'next'
import HomeClient from './HomeClient'
import type { Venue } from './HomeClient'
import { createPublicServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: {
    absolute:
      'ライブ遠征のホテル検索｜ライブ・イベント会場周辺の宿泊先を比較',
  },
  description:
    'ライブ・コンサート遠征に便利なホテルを会場別に検索。1km・3km・5km以内の宿泊施設を会場からの距離・楽天トラベルの参考料金・口コミ評価で比較できます。',
  alternates: {
    canonical: 'https://live-stay-search.vercel.app/',
  },
}

export default async function HomePage() {
  const supabase = createPublicServerClient()

  const { data: venueData, error: venueError } = await supabase
    .from('venues')
    .select(
      'id, name, prefecture, address, max_capacity, is_featured, featured_capacity_comparable, venue_image_url'
    )
    .order('name')
    .returns<Venue[]>()

  if (venueError) {
    console.error('会場一覧の取得に失敗:', venueError.message)
    throw new Error('会場情報を取得できませんでした。')
  }

  const venues = venueData ?? []

  return (
    <HomeClient
      venues={venues}
      initialSelectedVenue={venues[0]?.name ?? ''}
      initialHotels={[]}
      initialRadius={5000}
    />
  )
}
