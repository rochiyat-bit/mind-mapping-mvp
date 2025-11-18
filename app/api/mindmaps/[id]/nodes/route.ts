import { NextRequest, NextResponse } from 'next/server';
import { Node, MindMap } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { createNodeSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { canEditMindMap } from '@/lib/auth/permissions';

// POST /api/mindmaps/[id]/nodes - Create new node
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
    const validated = createNodeSchema.parse(sanitizedBody);

    // If parent node specified, verify it exists
    if (validated.parentNodeId) {
      const parentNode = await Node.findOne({
        where: {
          id: validated.parentNodeId,
          mindMapId,
        },
      });

      if (!parentNode) {
        return createErrorResponse('Parent node not found', 404);
      }
    }

    // Get max order index
    const maxOrderNode = await Node.findOne({
      where: { mindMapId },
      order: [['orderIndex', 'DESC']],
    });

    const orderIndex = maxOrderNode ? maxOrderNode.orderIndex + 1 : 0;

    // Create node
    const node = await Node.create({
      mindMapId,
      parentNodeId: validated.parentNodeId,
      content: validated.content,
      type: validated.type,
      position: validated.position,
      style: validated.style || {
        backgroundColor: '#ffffff',
        textColor: '#000000',
        borderColor: '#d1d5db',
        borderWidth: 2,
        shape: 'rounded',
        fontSize: 14,
      },
      metadata: validated.metadata || {},
      orderIndex,
      createdBy: session!.user.id,
    });

    // Update mind map last edited time
    await mindMap.update({ lastEditedAt: new Date() });

    return createSuccessResponse(
      {
        node,
        message: 'Node created successfully',
      },
      201
    );
  } catch (error: any) {
    console.error('Error creating node:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse('Internal server error', 500);
  }
}
