import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './options';

export async function requireAuth(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return {
      error: NextResponse.json(
        {
          success: false,
          error: 'Unauthorized. Please login to continue.',
        },
        { status: 401 }
      ),
      session: null,
    };
  }

  return { error: null, session };
}

export async function requireRole(request: NextRequest, roles: string[]) {
  const { error, session } = await requireAuth(request);

  if (error) {
    return { error, session: null };
  }

  if (!roles.includes(session!.user.role)) {
    return {
      error: NextResponse.json(
        {
          success: false,
          error: 'Forbidden. You do not have permission to access this resource.',
        },
        { status: 403 }
      ),
      session: null,
    };
  }

  return { error: null, session };
}

export async function getSession() {
  return getServerSession(authOptions);
}

export function createErrorResponse(message: string, status: number = 400) {
  return NextResponse.json(
    {
      success: false,
      error: message,
    },
    { status }
  );
}

export function createSuccessResponse(data: any, status: number = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status }
  );
}
