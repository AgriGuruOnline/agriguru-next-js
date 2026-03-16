import { NextResponse } from 'next/server';

export async function GET() {
  const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_URL || 'https://cms-api.agriguruonline.cloud';
  const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';

  try {
    const [settingsRes, homeRes, categoriesRes] = await Promise.all([
      fetch(`${CMS_API_URL}/sitesettings?source=web`, { next: { revalidate: 60 } }), // Cache 60s
      fetch(`${CMS_API_URL}/dashboard?is_active=true&lang_code=en&source=web`, { next: { revalidate: 60 } }), // Cache 60s
      fetch(`${TRED_API_URL}/category?is_active=true&order_by=name&order_direction=desc&source=web`, { next: { revalidate: 3600 } }) // Cache 1hr
    ]);

    const [settings, home, categories] = await Promise.all([
      settingsRes.json(),
      homeRes.json(),
      categoriesRes.json()
    ]);

    return NextResponse.json({
      settings: settings?.data || settings,
      home: home?.data || home,
      categories: categories?.data?.categories || categories?.data || []
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30'
      }
    });
  } catch (error) {
    console.error('Failed to fetch internal global data', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
