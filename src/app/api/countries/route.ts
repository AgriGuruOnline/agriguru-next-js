import { NextResponse } from 'next/server';
import { apiService } from '@/services/apiService';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get('lang_code') || 'en';

  try {
    const countries = await apiService.getCountries(lang);
    return NextResponse.json(countries, {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=43200'
      }
    });
  } catch (error) {
    console.error('Failed to fetch countries', error);
    return NextResponse.json({ error: 'Failed to fetch countries' }, { status: 500 });
  }
}
