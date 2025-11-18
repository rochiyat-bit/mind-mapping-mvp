import { NextRequest, NextResponse } from 'next/server';
import { Collaborator, User, MindMap } from '@/models';
import { requireAuth, createErrorResponse, createSuccessResponse } from '@/lib/auth/middleware';
import { shareCollaboratorSchema } from '@/lib/validation/schemas';
import { rateLimit, rateLimitConfig } from '@/lib/security/rateLimit';
import { sanitizeUserInput } from '@/lib/security/sanitize';
import { canInviteCollaborators, getDefaultPermissions } from '@/lib/auth/permissions';

// GET /api/mindmaps/[id]/collaborators - Get all collaborators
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

    // Verify mind map exists and user has access
    const mindMap = await MindMap.findByPk(mindMapId);
    if (!mindMap) {
      return createErrorResponse('Mind map not found', 404);
    }

    // Check if user is owner or collaborator
    if (mindMap.userId !== session!.user.id) {
      const isCollaborator = await Collaborator.findOne({
        where: {
          mindMapId,
          userId: session!.user.id,
          status: 'active',
        },
      });

      if (!isCollaborator) {
        return createErrorResponse('You do not have access to this mind map', 403);
      }
    }

    // Get all collaborators with user details
    const collaborators = await Collaborator.findAll({
      where: { mindMapId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'avatar'],
        },
        {
          model: User,
          as: 'inviter',
          attributes: ['id', 'name', 'email'],
        },
      ],
    });

    return createSuccessResponse({ collaborators });
  } catch (error: any) {
    console.error('Error fetching collaborators:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

// POST /api/mindmaps/[id]/collaborators - Invite collaborator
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

    // Check invite permission
    const canInvite = await canInviteCollaborators(session!.user.id, mindMapId);
    if (!canInvite) {
      return createErrorResponse('You do not have permission to invite collaborators', 403);
    }

    // Parse and validate request body
    const body = await request.json();
    const sanitizedBody = sanitizeUserInput(body);
    const validated = shareCollaboratorSchema.parse(sanitizedBody);

    // Find user by email
    const user = await User.findOne({
      where: { email: validated.email },
    });

    if (!user) {
      return createErrorResponse('User not found with this email', 404);
    }

    // Check if user is the owner
    const mindMap = await MindMap.findByPk(mindMapId);
    if (mindMap?.userId === user.id) {
      return createErrorResponse('Cannot add owner as collaborator', 400);
    }

    // Check if user is already a collaborator
    const existingCollaborator = await Collaborator.findOne({
      where: {
        mindMapId,
        userId: user.id,
      },
    });

    if (existingCollaborator) {
      if (existingCollaborator.status === 'active') {
        return createErrorResponse('User is already a collaborator', 400);
      } else if (existingCollaborator.status === 'pending') {
        return createErrorResponse('User already has a pending invitation', 400);
      } else {
        // Reactivate revoked collaborator
        await existingCollaborator.update({
          status: 'pending',
          role: validated.role,
          permissions: validated.permissions || getDefaultPermissions(validated.role),
          invitedBy: session!.user.id,
          invitedAt: new Date(),
        });

        return createSuccessResponse({
          collaborator: existingCollaborator,
          message: 'Invitation sent successfully',
        });
      }
    }

    // Create new collaborator
    const collaborator = await Collaborator.create({
      mindMapId,
      userId: user.id,
      role: validated.role,
      invitedBy: session!.user.id,
      invitedAt: new Date(),
      permissions: validated.permissions || getDefaultPermissions(validated.role),
      status: 'pending',
    });

    // TODO: Send email notification

    return createSuccessResponse(
      {
        collaborator,
        message: 'Invitation sent successfully',
      },
      201
    );
  } catch (error: any) {
    console.error('Error inviting collaborator:', error);

    if (error.name === 'ZodError') {
      return createErrorResponse('Validation failed', 400);
    }

    return createErrorResponse('Internal server error', 500);
  }
}
