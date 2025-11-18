import { NextRequest, NextResponse } from 'next/server';
import { Node, MindMap, Edge } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { updateNodeSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { canEditMindMap } from '@/lib/auth/permissions';

// PATCH /api/mindmaps/[id]/nodes/[nodeId] - Update node
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; nodeId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, rateLimitConfig.api);
    if (rateLimitResult) return rateLimitResult;

    // Check authentication
    const { error, session } = await requireAuth(request);
    if (error) return error;

    const { id: mindMapId, nodeId } = params;

    // Check edit permission
    const canEdit = await canEditMindMap(session!.user.id, mindMapId);
    if (!canEdit) {
      return createErrorResponse('You do not have permission to edit this mind map', 403);
    }

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);
    const validated = updateNodeSchema.parse(sanitizedBody);

    // Get node
    const node = await Node.findOne({
      where: {
        id: nodeId,
        mindMapId,
      },
    });

    if (!node) {
      return createErrorResponse('Node not found', 404);
    }

    // Update node
    await node.update(validated);

    // Update mind map last edited time
    await MindMap.update(
      { lastEditedAt: new Date() },
      { where: { id: mindMapId } }
    );

    return createSuccessResponse({
      node,
      message: 'Node updated successfully',
    });
  } catch (error: any) {
    console.error('Error updating node:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse('Internal server error', 500);
  }
}

// DELETE /api/mindmaps/[id]/nodes/[nodeId] - Delete node
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; nodeId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, rateLimitConfig.api);
    if (rateLimitResult) return rateLimitResult;

    // Check authentication
    const { error, session } = await requireAuth(request);
    if (error) return error;

    const { id: mindMapId, nodeId } = params;

    // Check edit permission
    const canEdit = await canEditMindMap(session!.user.id, mindMapId);
    if (!canEdit) {
      return createErrorResponse('You do not have permission to edit this mind map', 403);
    }

    // Parse query params
    const deleteChildren = request.nextUrl.searchParams.get('deleteChildren') !== 'false';

    // Get node
    const node = await Node.findOne({
      where: {
        id: nodeId,
        mindMapId,
      },
    });

    if (!node) {
      return createErrorResponse('Node not found', 404);
    }

    let deletedCount = 0;

    if (deleteChildren) {
      // Delete node and all children (cascade)
      const childNodes = await Node.findAll({
        where: { parentNodeId: nodeId },
      });

      // Recursively delete children
      for (const child of childNodes) {
        const count = await deleteNodeRecursively(child.id);
        deletedCount += count;
      }

      // Delete edges connected to this node
      await Edge.destroy({
        where: {
          mindMapId,
          sourceNodeId: nodeId,
        },
      });

      await Edge.destroy({
        where: {
          mindMapId,
          targetNodeId: nodeId,
        },
      });

      // Delete the node
      await node.destroy();
      deletedCount += 1;
    } else {
      // Just delete the node, orphan children
      await Node.update(
        { parentNodeId: null },
        { where: { parentNodeId: nodeId } }
      );

      // Delete edges
      await Edge.destroy({
        where: {
          mindMapId,
          sourceNodeId: nodeId,
        },
      });

      await Edge.destroy({
        where: {
          mindMapId,
          targetNodeId: nodeId,
        },
      });

      await node.destroy();
      deletedCount = 1;
    }

    // Update mind map last edited time
    await MindMap.update(
      { lastEditedAt: new Date() },
      { where: { id: mindMapId } }
    );

    return createSuccessResponse({
      message: 'Node deleted successfully',
      deletedNodesCount: deletedCount,
    });
  } catch (error: any) {
    console.error('Error deleting node:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

// Helper function to recursively delete nodes
async function deleteNodeRecursively(nodeId: string): Promise<number> {
  const childNodes = await Node.findAll({
    where: { parentNodeId: nodeId },
  });

  let count = 0;

  for (const child of childNodes) {
    count += await deleteNodeRecursively(child.id);
  }

  await Node.destroy({ where: { id: nodeId } });
  return count + 1;
}
