import { NextRequest, NextResponse } from 'next/server';

// In-memory rate limit store (for development)
// In production, use Redis
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export async function rateLimit(
  request: NextRequest,
  config: RateLimitConfig
): Promise<NextResponse | null> {
  const ip = request.ip || request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  const key = `rate-limit:${ip}:${request.nextUrl.pathname}`;

  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetAt) {
    // Create new record
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + config.windowMs,
    });
    return null;
  }

  if (record.count >= config.maxRequests) {
    // Rate limit exceeded
    const retryAfter = Math.ceil((record.resetAt - now) / 1000);

    return NextResponse.json(
      {
        success: false,
        error: 'Too many requests. Please try again later.',
        retryAfter,
      },
      {
        status: 429,
        headers: {
          'Retry-After': retryAfter.toString(),
          'X-RateLimit-Limit': config.maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': new Date(record.resetAt).toISOString(),
        },
      }
    );
  }

  // Increment count
  record.count += 1;
  rateLimitStore.set(key, record);

  return null;
}

// Clean up expired records periodically
if (typeof window === 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      if (now > record.resetAt) {
        rateLimitStore.delete(key);
      }
    }
  }, 60000); // Clean every minute
}

// Predefined rate limit configurations
export const rateLimitConfig = {
  api: { windowMs: 60000, maxRequests: 100 }, // 100 requests per minute
  auth: { windowMs: 300000, maxRequests: 5 }, // 5 requests per 5 minutes
  ai: { windowMs: 3600000, maxRequests: 50 }, // 50 requests per hour
  export: { windowMs: 300000, maxRequests: 10 }, // 10 requests per 5 minutes
  upload: { windowMs: 60000, maxRequests: 20 }, // 20 requests per minute
};

// Redis-based rate limiter (for production)
export async function rateLimitWithRedis(
  request: NextRequest,
  config: RateLimitConfig,
  redisClient?: any
): Promise<NextResponse | null> {
  if (!redisClient) {
    // Fallback to in-memory
    return rateLimit(request, config);
  }

  const ip = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
  const key = `rate-limit:${ip}:${request.nextUrl.pathname}`;

  try {
    const current = await redisClient.incr(key);

    if (current === 1) {
      await redisClient.expire(key, Math.ceil(config.windowMs / 1000));
    }

    if (current > config.maxRequests) {
      const ttl = await redisClient.ttl(key);

      return NextResponse.json(
        {
          success: false,
          error: 'Too many requests. Please try again later.',
          retryAfter: ttl,
        },
        {
          status: 429,
          headers: {
            'Retry-After': ttl.toString(),
            'X-RateLimit-Limit': config.maxRequests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(Date.now() + ttl * 1000).toISOString(),
          },
        }
      );
    }

    return null;
  } catch (error) {
    console.error('Rate limit error:', error);
    // On error, allow the request
    return null;
  }
}
