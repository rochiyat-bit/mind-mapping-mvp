import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { User } from '@/models';
import { registerSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, rateLimitConfig.auth);
    if (rateLimitResult) return rateLimitResult;

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);

    const validatedData = registerSchema.parse(sanitizedBody);

    // Check if user already exists
    const existingUser = await User.findOne({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: 'User with this email already exists',
        },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12);

    // Create user
    const user = await User.create({
      email: validatedData.email,
      name: validatedData.name,
      password: hashedPassword,
      role: 'user',
      emailVerified: false,
      preferences: {
        defaultView: 'mindmap',
        theme: 'light',
        autoSave: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Registration successful. You can now login.',
        userId: user.id,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);

    if (error.name === 'ZodError') {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
