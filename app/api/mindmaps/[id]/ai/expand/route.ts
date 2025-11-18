import { NextRequest, NextResponse } from 'next/server';
import { MindMap, Node, Edge, AiSuggestion } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { aiExpandSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { canEditMindMap } from '@/lib/auth/permissions';
import { expandNode } from '@/lib/ai/anthropic';

// POST /api/mindmaps/[id]/ai/expand - Expand a node with AI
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

    // Check edit permission
    const canEdit = await canEditMindMap(session!.user.id, mindMapId);
    if (!canEdit) {
      return createErrorResponse('You do not have permission to edit this mind map', 403);
    }

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);
    const validated = aiExpandSchema.parse(sanitizedBody);

    // Verify node exists
    const parentNode = await Node.findOne({
      where: {
        id: validated.nodeId,
        mindMapId,
      },
    });

    if (!parentNode) {
      return createErrorResponse('Node not found', 404);
    }

    // Get mind map for context
    const mindMap = await MindMap.findByPk(mindMapId);
    if (!mindMap) {
      return createErrorResponse('Mind map not found', 404);
    }

    // Build context
    const context = `
Mind Map: ${mindMap.title}
Description: ${mindMap.description || 'N/A'}
Current Node: ${parentNode.content}
Node Type: ${parentNode.type}
    `.trim();

    // Generate expansion using AI
    const result = await expandNode(
      parentNode.content,
      context,
      validated.depth || 1,
      validated.count || 3
    );

    // Create nodes and edges in database
    const createdNodes: any[] = [];
    const createdEdges: any[] = [];
    const nodeIdMap: Map<number, string> = new Map();

    // Calculate position offset based on parent node
    const baseX = parentNode.position.x;
    const baseY = parentNode.position.y;
    const horizontalSpacing = 200;
    const verticalSpacing = 100;

    for (let i = 0; i < result.nodes.length; i++) {
      const aiNode = result.nodes[i];

      // Calculate position
      const level = aiNode.level;
      const nodesAtLevel = result.nodes.filter((n) => n.level === level);
      const indexAtLevel = nodesAtLevel.indexOf(aiNode);

      const x = baseX + (level * horizontalSpacing);
      const y = baseY + (indexAtLevel - nodesAtLevel.length / 2) * verticalSpacing;

      // Create node
      const newNode = await Node.create({
        mindMapId,
        parentNodeId: aiNode.parentIndex !== null ? nodeIdMap.get(aiNode.parentIndex) : validated.nodeId,
        content: aiNode.content,
        type: level === 1 ? 'branch' : 'leaf',
        position: { x, y },
        style: {
          backgroundColor: '#ffffff',
          textColor: '#000000',
          borderColor: '#d1d5db',
          borderWidth: 2,
          shape: 'rounded',
          fontSize: 14,
        },
        metadata: aiNode.metadata || {},
        orderIndex: i,
        createdBy: session!.user.id,
      });

      createdNodes.push(newNode);
      nodeIdMap.set(i, newNode.id);

      // Create edge from parent
      const sourceId = aiNode.parentIndex !== null ? nodeIdMap.get(aiNode.parentIndex) : validated.nodeId;

      if (sourceId) {
        const edge = await Edge.create({
          mindMapId,
          sourceNodeId: sourceId,
          targetNodeId: newNode.id,
          style: {
            strokeColor: '#b1b1b7',
            strokeWidth: 2,
            strokeStyle: 'solid',
            animated: false,
            arrowType: 'arrowclosed',
          },
          type: 'smoothstep',
        });

        createdEdges.push(edge);
      }
    }

    // Save AI usage
    await AiSuggestion.create({
      mindMapId,
      nodeId: validated.nodeId,
      userId: session!.user.id,
      promptText: `Expand node: ${parentNode.content}`,
      suggestions: result.nodes.map((n) => ({
        content: n.content,
        confidence: 0.8,
      })),
      provider: validated.provider || 'anthropic',
      model: 'claude-sonnet-4-20250514',
      accepted: true,
      acceptedSuggestions: result.nodes.map((n) => n.content),
      tokensUsed: result.tokensUsed,
    });

    // Update mind map last edited time
    await mindMap.update({ lastEditedAt: new Date() });

    return createSuccessResponse({
      nodes: createdNodes,
      edges: createdEdges,
      tokensUsed: result.tokensUsed,
      message: `Successfully created ${createdNodes.length} nodes`,
    });
  } catch (error: any) {
    console.error('Error expanding node:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse(error.message || 'Failed to expand node', 500);
  }
}
