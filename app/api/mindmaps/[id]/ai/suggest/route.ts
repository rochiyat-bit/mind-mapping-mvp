import { NextRequest, NextResponse } from 'next/server';
import { MindMap, Node, AiSuggestion } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { aiSuggestSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { canAccessMindMap } from '@/lib/auth/permissions';
import { generateNodeSuggestions } from '@/lib/ai/anthropic';

// POST /api/mindmaps/[id]/ai/suggest - Generate AI suggestions for a node
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Rate limiting (stricter for AI endpoints)
    const rateLimitResult = await rateLimit(request, rateLimitConfig.ai);
    if (rateLimitResult) return rateLimitResult;

    // Check authentication
    const { error, session } = await requireAuth(request);
    if (error) return error;

    const mindMapId = params.id;

    // Check access permission
    const hasAccess = await canAccessMindMap(session!.user.id, mindMapId);
    if (!hasAccess) {
      return createErrorResponse('You do not have access to this mind map', 403);
    }

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);
    const validated = aiSuggestSchema.parse(sanitizedBody);

    // Verify node exists
    const node = await Node.findOne({
      where: {
        id: validated.nodeId,
        mindMapId,
      },
    });

    if (!node) {
      return createErrorResponse('Node not found', 404);
    }

    // Get mind map for context
    const mindMap = await MindMap.findByPk(mindMapId);
    if (!mindMap) {
      return createErrorResponse('Mind map not found', 404);
    }

    // Build context from mind map
    const context = `
Mind Map: ${mindMap.title}
Description: ${mindMap.description || 'N/A'}
Current Node: ${node.content}
Node Type: ${node.type}
${validated.prompt ? `User Prompt: ${validated.prompt}` : ''}
    `.trim();

    // Generate suggestions using AI
    const result = await generateNodeSuggestions(
      node.content,
      context,
      validated.count || 3
    );

    // Save AI suggestion to database
    await AiSuggestion.create({
      mindMapId,
      nodeId: validated.nodeId,
      userId: session!.user.id,
      promptText: validated.prompt,
      suggestions: result.suggestions,
      provider: validated.provider || 'anthropic',
      model: 'claude-sonnet-4-20250514',
      accepted: false,
      acceptedSuggestions: [],
      tokensUsed: result.tokensUsed,
    });

    return createSuccessResponse({
      suggestions: result.suggestions,
      tokensUsed: result.tokensUsed,
      message: 'Suggestions generated successfully',
    });
  } catch (error: any) {
    console.error('Error generating AI suggestions:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    if (error.message.includes('API key')) {
      return createErrorResponse('AI service not configured', 503);
    }

    return createErrorResponse(error.message || 'Failed to generate suggestions', 500);
  }
}
