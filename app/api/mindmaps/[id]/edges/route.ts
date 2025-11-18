import { NextRequest, NextResponse } from 'next/server';
import { Edge, Node, MindMap } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { createEdgeSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { canEditMindMap } from '@/lib/auth/permissions';

// POST /api/mindmaps/[id]/edges - Create new edge
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, rateLimitConfig.api);
    if (rateLimitResult) return rateLimitResult;

    // Check authentication
    const { error, session } = await requireAuth(request);
    if (error) return error;

    const mindMapId = params.id;

    // Check edit permission
    const canEdit = await canEditMindMap(session!.user.id, mindMapId);
    if (!canEdit) {
      return createErrorResponse('You do not have permission to edit this mind map', 403);
    }

    // Verify mind map exists
    const mindMap = await MindMap.findByPk(mindMapId);
    if (!mindMap) {
      return createErrorResponse('Mind map not found', 404);
    }

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);
    const validated = createEdgeSchema.parse(sanitizedBody);

    // Verify source and target nodes exist
    const sourceNode = await Node.findOne({
      where: {
        id: validated.sourceNodeId,
        mindMapId,
      },
    });

    const targetNode = await Node.findOne({
      where: {
        id: validated.targetNodeId,
        mindMapId,
      },
    });

    if (!sourceNode || !targetNode) {
      return createErrorResponse('Source or target node not found', 404);
    }

    // Check if edge already exists
    const existingEdge = await Edge.findOne({
      where: {
        mindMapId,
        sourceNodeId: validated.sourceNodeId,
        targetNodeId: validated.targetNodeId,
      },
    });

    if (existingEdge) {
      return createErrorResponse('Edge already exists between these nodes', 400);
    }

    // Create edge
    const edge = await Edge.create({
      mindMapId,
      sourceNodeId: validated.sourceNodeId,
      targetNodeId: validated.targetNodeId,
      label: validated.label,
      style: validated.style || {
        strokeColor: '#b1b1b7',
        strokeWidth: 2,
        strokeStyle: 'solid',
        animated: false,
        arrowType: 'arrowclosed',
      },
      type: validated.type || 'smoothstep',
    });

    // Update mind map last edited time
    await mindMap.update({ lastEditedAt: new Date() });

    return createSuccessResponse(
      {
        edge,
        message: 'Edge created successfully',
      },
      201
    );
  } catch (error: any) {
    console.error('Error creating edge:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse('Internal server error', 500);
  }
}
