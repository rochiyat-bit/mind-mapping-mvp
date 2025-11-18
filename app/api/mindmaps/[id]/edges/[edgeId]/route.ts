import { NextRequest, NextResponse } from 'next/server';
import { Edge, MindMap } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { updateEdgeSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { canEditMindMap } from '@/lib/auth/permissions';

// PATCH /api/mindmaps/[id]/edges/[edgeId] - Update edge
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; edgeId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, rateLimitConfig.api);
    if (rateLimitResult) return rateLimitResult;

    // Check authentication
    const { error, session } = await requireAuth(request);
    if (error) return error;

    const { id: mindMapId, edgeId } = params;

    // Check edit permission
    const canEdit = await canEditMindMap(session!.user.id, mindMapId);
    if (!canEdit) {
      return createErrorResponse('You do not have permission to edit this mind map', 403);
    }

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);
    const validated = updateEdgeSchema.parse(sanitizedBody);

    // Get edge
    const edge = await Edge.findOne({
      where: {
        id: edgeId,
        mindMapId,
      },
    });

    if (!edge) {
      return createErrorResponse('Edge not found', 404);
    }

    // Update edge
    await edge.update(validated);

    // Update mind map last edited time
    await MindMap.update(
      { lastEditedAt: new Date() },
      { where: { id: mindMapId } }
    );

    return createSuccessResponse({
      edge,
      message: 'Edge updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating edge:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse('Internal server error', 500);
  }
}

// DELETE /api/mindmaps/[id]/edges/[edgeId] - Delete edge
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; edgeId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, rateLimitConfig.api);
    if (rateLimitResult) return rateLimitResult;

    // Check authentication
    const { error, session } = await requireAuth(request);
    if (error) return error;

    const { id: mindMapId, edgeId } = params;

    // Check edit permission
    const canEdit = await canEditMindMap(session!.user.id, mindMapId);
    if (!canEdit) {
      return createErrorResponse('You do not have permission to edit this mind map', 403);
    }

    // Get edge
    const edge = await Edge.findOne({
      where: {
        id: edgeId,
        mindMapId,
      },
    });

    if (!edge) {
      return createErrorResponse('Edge not found', 404);
    }

    // Delete edge
    await edge.destroy();

    // Update mind map last edited time
    await MindMap.update(
      { lastEditedAt: new Date() },
      { where: { id: mindMapId } }
    );

    return createSuccessResponse({
      message: 'Edge deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting edge:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
