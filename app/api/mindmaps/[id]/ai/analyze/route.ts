import { NextRequest, NextResponse } from 'next/server';
import { MindMap, Node, Edge } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { aiAnalyzeSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { canAccessMindMap } from '@/lib/auth/permissions';
import { analyzeMindMap } from '@/lib/ai/anthropic';

// POST /api/mindmaps/[id]/ai/analyze - Analyze mind map with AI
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Rate limiting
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
    const validated = aiAnalyzeSchema.parse(sanitizedBody);

    // Get mind map with nodes and edges
    const mindMap = await MindMap.findByPk(mindMapId, {
      include: [
        {
          model: Node,
          as: 'nodes',
          attributes: ['id', 'content', 'type', 'metadata'],
        },
        {
          model: Edge,
          as: 'edges',
          attributes: ['sourceNodeId', 'targetNodeId', 'label'],
        },
      ],
    });

    if (!mindMap) {
      return createErrorResponse('Mind map not found', 404);
    }

    // Prepare mind map data for analysis
    const mindMapData = {
      title: mindMap.title,
      description: mindMap.description,
      nodes: mindMap.nodes,
      edges: mindMap.edges,
    };

    // Analyze with AI
    const result = await analyzeMindMap(mindMapData, validated.analysisType);

    return createSuccessResponse({
      analysis: result.analysis,
      suggestions: result.suggestions,
      insights: result.insights,
      message: 'Analysis completed successfully',
    });
  } catch (error: any) {
    console.error('Error analyzing mind map:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse(error.message || 'Failed to analyze mind map', 500);
  }
}
