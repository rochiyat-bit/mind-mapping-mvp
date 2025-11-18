import { MindMap, Collaborator } from '@/models';

/**
 * Check if user can access a mind map
 */
export async function canAccessMindMap(
  userId: string,
  mindMapId: string
): Promise<boolean> {
  try {
    const mindMap = await MindMap.findByPk(mindMapId);

    if (!mindMap) return false;

    // Owner can always access
    if (mindMap.userId === userId) return true;

    // Public maps can be accessed by anyone
    if (mindMap.isPublic) return true;

    // Check if user is a collaborator
    const collaborator = await Collaborator.findOne({
      where: {
        mindMapId,
        userId,
        status: 'active',
      },
    });

    return !!collaborator;
  } catch (error) {
    console.error('Error checking mind map access:', error);
    return false;
  }
}

/**
 * Check if user can edit a mind map
 */
export async function canEditMindMap(
  userId: string,
  mindMapId: string
): Promise<boolean> {
  try {
    const mindMap = await MindMap.findByPk(mindMapId);

    if (!mindMap) return false;

    // Owner can always edit
    if (mindMap.userId === userId) return true;

    // Check collaborator permissions
    const collaborator = await Collaborator.findOne({
      where: {
        mindMapId,
        userId,
        status: 'active',
      },
    });

    if (!collaborator) return false;

    // Check if user has edit permission
    return (
      collaborator.permissions.canEdit ||
      collaborator.role === 'editor' ||
      collaborator.role === 'admin'
    );
  } catch (error) {
    console.error('Error checking mind map edit permission:', error);
    return false;
  }
}

/**
 * Check if user can delete a mind map
 */
export async function canDeleteMindMap(
  userId: string,
  mindMapId: string
): Promise<boolean> {
  try {
    const mindMap = await MindMap.findByPk(mindMapId);

    if (!mindMap) return false;

    // Only owner can delete
    if (mindMap.userId === userId) return true;

    // Check if user is an admin collaborator with delete permission
    const collaborator = await Collaborator.findOne({
      where: {
        mindMapId,
        userId,
        status: 'active',
        role: 'admin',
      },
    });

    return collaborator?.permissions.canDelete || false;
  } catch (error) {
    console.error('Error checking mind map delete permission:', error);
    return false;
  }
}

/**
 * Check if user can invite collaborators
 */
export async function canInviteCollaborators(
  userId: string,
  mindMapId: string
): Promise<boolean> {
  try {
    const mindMap = await MindMap.findByPk(mindMapId);

    if (!mindMap) return false;

    // Owner can always invite
    if (mindMap.userId === userId) return true;

    // Check collaborator permissions
    const collaborator = await Collaborator.findOne({
      where: {
        mindMapId,
        userId,
        status: 'active',
      },
    });

    if (!collaborator) return false;

    return (
      collaborator.permissions.canInvite ||
      collaborator.role === 'admin'
    );
  } catch (error) {
    console.error('Error checking invite permission:', error);
    return false;
  }
}

/**
 * Check if user can export a mind map
 */
export async function canExportMindMap(
  userId: string,
  mindMapId: string
): Promise<boolean> {
  try {
    const mindMap = await MindMap.findByPk(mindMapId);

    if (!mindMap) return false;

    // Owner can always export
    if (mindMap.userId === userId) return true;

    // Public maps can be exported by anyone who can access them
    if (mindMap.isPublic) return true;

    // Check collaborator permissions
    const collaborator = await Collaborator.findOne({
      where: {
        mindMapId,
        userId,
        status: 'active',
      },
    });

    if (!collaborator) return false;

    return collaborator.permissions.canExport !== false;
  } catch (error) {
    console.error('Error checking export permission:', error);
    return false;
  }
}

/**
 * Check if user can comment on a mind map
 */
export async function canCommentOnMindMap(
  userId: string,
  mindMapId: string
): Promise<boolean> {
  try {
    const mindMap = await MindMap.findByPk(mindMapId);

    if (!mindMap) return false;

    // Owner can always comment
    if (mindMap.userId === userId) return true;

    // Check if user has access
    const hasAccess = await canAccessMindMap(userId, mindMapId);
    if (!hasAccess) return false;

    // Check collaborator permissions
    const collaborator = await Collaborator.findOne({
      where: {
        mindMapId,
        userId,
        status: 'active',
      },
    });

    if (!collaborator) {
      // Public maps allow comments from anyone with access
      return mindMap.isPublic;
    }

    return collaborator.permissions.canComment !== false;
  } catch (error) {
    console.error('Error checking comment permission:', error);
    return false;
  }
}

/**
 * Get user permissions for a mind map
 */
export async function getUserPermissions(
  userId: string,
  mindMapId: string
): Promise<{
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canInvite: boolean;
  canExport: boolean;
  canComment: boolean;
  isOwner: boolean;
  role?: string;
}> {
  try {
    const mindMap = await MindMap.findByPk(mindMapId);

    if (!mindMap) {
      return {
        canView: false,
        canEdit: false,
        canDelete: false,
        canInvite: false,
        canExport: false,
        canComment: false,
        isOwner: false,
      };
    }

    const isOwner = mindMap.userId === userId;

    if (isOwner) {
      return {
        canView: true,
        canEdit: true,
        canDelete: true,
        canInvite: true,
        canExport: true,
        canComment: true,
        isOwner: true,
        role: 'owner',
      };
    }

    const collaborator = await Collaborator.findOne({
      where: {
        mindMapId,
        userId,
        status: 'active',
      },
    });

    if (!collaborator && !mindMap.isPublic) {
      return {
        canView: false,
        canEdit: false,
        canDelete: false,
        canInvite: false,
        canExport: false,
        canComment: false,
        isOwner: false,
      };
    }

    if (!collaborator && mindMap.isPublic) {
      return {
        canView: true,
        canEdit: false,
        canDelete: false,
        canInvite: false,
        canExport: true,
        canComment: true,
        isOwner: false,
      };
    }

    return {
      canView: true,
      canEdit: collaborator!.permissions.canEdit,
      canDelete: collaborator!.permissions.canDelete,
      canInvite: collaborator!.permissions.canInvite,
      canExport: collaborator!.permissions.canExport,
      canComment: collaborator!.permissions.canComment,
      isOwner: false,
      role: collaborator!.role,
    };
  } catch (error) {
    console.error('Error getting user permissions:', error);
    return {
      canView: false,
      canEdit: false,
      canDelete: false,
      canInvite: false,
      canExport: false,
      canComment: false,
      isOwner: false,
    };
  }
}

/**
 * Get default permissions for a role
 */
export function getDefaultPermissions(role: 'viewer' | 'editor' | 'admin') {
  switch (role) {
    case 'viewer':
      return {
        canEdit: false,
        canDelete: false,
        canInvite: false,
        canExport: true,
        canComment: true,
      };
    case 'editor':
      return {
        canEdit: true,
        canDelete: false,
        canInvite: false,
        canExport: true,
        canComment: true,
      };
    case 'admin':
      return {
        canEdit: true,
        canDelete: true,
        canInvite: true,
        canExport: true,
        canComment: true,
      };
  }
}
