import { NextRequest, NextResponse } from 'next/server';
import { validateEmailStrict } from '@/lib/email-validator';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ isValid: false, message: 'Email is required' }, { status: 400 });
    }

    const result = await validateEmailStrict(email);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Email validation API error:', error);
    return NextResponse.json({ isValid: false, message: 'Validation failed' }, { status: 500 });
  }
}
