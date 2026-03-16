import { NextRequest, NextResponse } from 'next/server';
import { validateEmailStrict } from '@/lib/email-validator';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fullName, email, phone, country, message, source, recaptchaToken } = body;

    // Strict Email Validation
    const emailValidation = await validateEmailStrict(email);
    if (!emailValidation.isValid) {
      return NextResponse.json(
        { success: false, message: emailValidation.message },
        { status: 400 }
      );
    }

    // Verify reCAPTCHA if secret key is present
    if (process.env.RECAPTCHA_SECRET_KEY && process.env.RECAPTCHA_SECRET_KEY !== 'your_secret_key_here') {
      try {
        const recaptchaResponse = await fetch(`https://www.google.com/recaptcha/api/siteverify?secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`, {
          method: 'POST',
        });
        const recaptchaData = await recaptchaResponse.json();

        if (!recaptchaData.success || recaptchaData.score < 0.5) {
          return NextResponse.json(
            { success: false, message: 'reCAPTCHA verification failed. Please try again.' },
            { status: 400 }
          );
        }
      } catch (error) {
        console.error('reCAPTCHA verification error:', error);
        // We might want to allow submission if the verification service is down,
        // or block it. Usually blocking is safer but for UX we might log and continue.
      }
    }

    // Here you would typically send the email or save to database
    // For now, we'll just log it and return success
    console.log('Contact form submission:', {
      fullName,
      email,
      phone,
      country,
      message,
      source,
      hasRecaptchaToken: !!recaptchaToken,
      timestamp: new Date().toISOString()
    });

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 500));

    return NextResponse.json({
      success: true,
      message: 'Thank you for your message! We will get back to you soon.'
    });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to send message. Please try again.' },
      { status: 500 }
    );
  }
}