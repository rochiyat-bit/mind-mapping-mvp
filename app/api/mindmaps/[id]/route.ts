import { NextRequest, NextResponse } from 'next/server';
import { MindMap, Node, Edge, Collaborator } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { updateMindMapSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import {
  canAccessMindMap,
  canEditMindMap,
  canDeleteMindMap,
  getUserPermissions,
} from '@/lib/auth/permissions';

// GET /api/mindmaps/[id] - Get single mind map
export async function GET(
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

    // Check access permission
    const hasAccess = await canAccessMindMap(session!.user.id, mindMapId);
    if (!hasAccess) {
      return createErrorResponse('You do not have access to this mind map', 403);
    }

    // Get mind map with all related data
    const mindMap = await MindMap.findByPk(mindMapId, {
      include: [
        {
          model: Node,
          as: 'nodes',
        },
        {
          model: Edge,
          as: 'edges',
        },
        {
          model: Collaborator,
          as: 'collaborators',
          where: { status: 'active' },
          required: false,
        },
      ],
    });

    if (!mindMap) {
      return createErrorResponse('Mind map not found', 404);
    }

    // Increment view count
    await mindMap.increment('viewCount');

    // Get user permissions
    const permissions = await getUserPermissions(session!.user.id, mindMapId);

    return createSuccessResponse({
      mindMap,
      nodes: mindMap.nodes,
      edges: mindMap.edges,
      collaborators: mindMap.collaborators,
      permissions,
    });
  } catch (error: any) {
    console.error('Error fetching mind map:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

// PATCH /api/mindmaps/[id] - Update mind map
export async function PATCH(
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

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);
    const validated = updateMindMapSchema.parse(sanitizedBody);

    // Get mind map
    const mindMap = await MindMap.findByPk(mindMapId);
    if (!mindMap) {
      return createErrorResponse('Mind map not found', 404);
    }

    // Update mind map
    await mindMap.update({
      ...validated,
      lastEditedAt: new Date(),
    });

    return createSuccessResponse({
      mindMap,
      message: 'Mind map updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating mind map:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse('Internal server error', 500);
  }
}

// DELETE /api/mindmaps/[id] - Delete mind map
export async function DELETE(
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

    // Check delete permission
    const canDelete = await canDeleteMindMap(session!.user.id, mindMapId);
    if (!canDelete) {
      return createErrorResponse('You do not have permission to delete this mind map', 403);
    }

    // Get mind map
    const mindMap = await MindMap.findByPk(mindMapId);
    if (!mindMap) {
      return createErrorResponse('Mind map not found', 404);
    }

    // Delete mind map (cascade will delete all related data)
    await mindMap.destroy();

    return createSuccessResponse({
      message: 'Mind map deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting mind map:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
