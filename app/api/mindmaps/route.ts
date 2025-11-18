import { NextRequest, NextResponse } from 'next/server';
import { MindMap, Node, Edge, Collaborator } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { createMindMapSchema, mindMapQuerySchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { Op } from 'sequelize';

// GET /api/mindmaps - Get all mind maps for current user
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, rateLimitConfig.api);
    if (rateLimitResult) return rateLimitResult;

    // Check authentication
    const { error, session } = await requireAuth(request);
    if (error) return error;

    // Parse query params
    const searchParams = request.nextUrl.searchParams;
    const queryParams = {
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '20',
      search: searchParams.get('search') || undefined,
      tags: searchParams.get('tags')?.split(',') || undefined,
      status: searchParams.get('status') || undefined,
      sort: searchParams.get('sort') || 'lastEdited',
    };

    const validated = mindMapQuerySchema.parse(queryParams);

    // Build where clause
    const where: any = {
      [Op.or]: [
        { userId: session!.user.id },
        {
          '$collaborators.userId$': session!.user.id,
          '$collaborators.status$': 'active',
        },
      ],
    };

    if (validated.search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${validated.search}%` } },
        { description: { [Op.iLike]: `%${validated.search}%` } },
      ];
    }

    if (validated.tags) {
      where.tags = { [Op.contains]: validated.tags };
    }

    if (validated.status) {
      where.status = validated.status;
    }

    // Determine sort order
    let order: any = [['lastEditedAt', 'DESC']];
    switch (validated.sort) {
      case 'newest':
        order = [['createdAt', 'DESC']];
        break;
      case 'oldest':
        order = [['createdAt', 'ASC']];
        break;
      case 'mostViewed':
        order = [['viewCount', 'DESC']];
        break;
    }

    // Calculate pagination
    const offset = (validated.page - 1) * validated.limit;

    // Query mind maps
    const { count, rows } = await MindMap.findAndCountAll({
      where,
      include: [
        {
          model: Collaborator,
          as: 'collaborators',
          attributes: ['userId', 'status'],
          required: false,
        },
      ],
      order,
      limit: validated.limit,
      offset,
      distinct: true,
    });

    return createSuccessResponse({
      mindMaps: rows,
      pagination: {
        total: count,
        page: validated.page,
        limit: validated.limit,
        totalPages: Math.ceil(count / validated.limit),
      },
    });
  } catch (error: any) {
    console.error('Error fetching mind maps:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Invalid query parameters', 400);
    }

    return createErrorResponse('Internal server error', 500);
  }
}

// POST /api/mindmaps - Create new mind map
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, rateLimitConfig.api);
    if (rateLimitResult) return rateLimitResult;

    // Check authentication
    const { error, session } = await requireAuth(request);
    if (error) return error;

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);
    const validated = createMindMapSchema.parse(sanitizedBody);

    // Create mind map
    const mindMap = await MindMap.create({
      userId: session!.user.id,
      title: validated.title,
      description: validated.description,
      isPublic: validated.isPublic || false,
      isTemplate: false,
      viewCount: 0,
      forkCount: 0,
      settings: validated.settings || {
        defaultNodeColor: '#ffffff',
        defaultNodeShape: 'rounded',
        layout: 'mindmap',
        theme: 'light',
        gridEnabled: true,
        snapToGrid: true,
      },
      tags: validated.tags || [],
      status: 'draft',
      lastEditedAt: new Date(),
    });

    // If creating from template, copy nodes and edges
    if (validated.templateId) {
      // Implementation for template copying would go here
      // For now, we'll create a default root node
    }

    // Create default root node
    await Node.create({
      mindMapId: mindMap.id,
      content: validated.title,
      type: 'root',
      position: { x: 400, y: 300 },
      style: {
        backgroundColor: '#ffffff',
        textColor: '#000000',
        borderColor: '#3b82f6',
        borderWidth: 2,
        shape: 'rounded',
        fontSize: 16,
      },
      metadata: {},
      orderIndex: 0,
      createdBy: session!.user.id,
    });

    return createSuccessResponse(
      {
        mindMap,
        message: 'Mind map created successfully',
      },
      201
    );
  } catch (error: any) {
    console.error('Error creating mind map:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse('Internal server error', 500);
  }
}
