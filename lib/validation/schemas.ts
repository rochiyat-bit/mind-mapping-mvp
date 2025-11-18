import { z } from 'zod';

// Auth schemas
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Mind Map schemas
export const createMindMapSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  description: z.string().max(1000, 'Description is too long').optional(),
  isPublic: z.boolean().optional().default(false),
  tags: z.array(z.string()).max(10, 'Maximum 10 tags allowed').optional(),
  templateId: z.string().uuid().optional(),
  settings: z
    .object({
      defaultNodeColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid hex color').optional(),
      defaultNodeShape: z.enum(['rectangle', 'circle', 'diamond', 'rounded']).optional(),
      layout: z.enum(['tree', 'radial', 'mindmap', 'org-chart']).optional(),
      theme: z.string().optional(),
      gridEnabled: z.boolean().optional(),
      snapToGrid: z.boolean().optional(),
    })
    .optional(),
});

export const updateMindMapSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  thumbnail: z.string().url().optional(),
  isPublic: z.boolean().optional(),
  settings: z
    .object({
      defaultNodeColor: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
      defaultNodeShape: z.enum(['rectangle', 'circle', 'diamond', 'rounded']).optional(),
      layout: z.enum(['tree', 'radial', 'mindmap', 'org-chart']).optional(),
      theme: z.string().optional(),
      gridEnabled: z.boolean().optional(),
      snapToGrid: z.boolean().optional(),
    })
    .optional(),
  tags: z.array(z.string()).max(10).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
});

// Node schemas
export const createNodeSchema = z.object({
  content: z.string().min(1, 'Content is required').max(500, 'Content is too long'),
  type: z.enum(['root', 'branch', 'leaf', 'note']),
  parentNodeId: z.string().uuid().optional(),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  style: z
    .object({
      backgroundColor: z.string().optional(),
      textColor: z.string().optional(),
      borderColor: z.string().optional(),
      borderWidth: z.number().optional(),
      shape: z.enum(['rectangle', 'circle', 'diamond', 'rounded']).optional(),
      fontSize: z.number().optional(),
      width: z.number().optional(),
      height: z.number().optional(),
    })
    .optional(),
  metadata: z
    .object({
      icon: z.string().optional(),
      emoji: z.string().optional(),
      image: z.string().url().optional(),
      link: z.string().url().optional(),
      notes: z.string().max(1000).optional(),
      priority: z.enum(['low', 'medium', 'high']).optional(),
      completed: z.boolean().optional(),
      dueDate: z.string().datetime().optional(),
    })
    .optional(),
});

export const updateNodeSchema = z.object({
  content: z.string().min(1).max(500).optional(),
  position: z
    .object({
      x: z.number(),
      y: z.number(),
    })
    .optional(),
  style: z
    .object({
      backgroundColor: z.string().optional(),
      textColor: z.string().optional(),
      borderColor: z.string().optional(),
      borderWidth: z.number().optional(),
      shape: z.enum(['rectangle', 'circle', 'diamond', 'rounded']).optional(),
      fontSize: z.number().optional(),
      width: z.number().optional(),
      height: z.number().optional(),
    })
    .optional(),
  metadata: z
    .object({
      icon: z.string().optional(),
      emoji: z.string().optional(),
      image: z.string().url().optional(),
      link: z.string().url().optional(),
      notes: z.string().max(1000).optional(),
      priority: z.enum(['low', 'medium', 'high']).optional(),
      completed: z.boolean().optional(),
      dueDate: z.string().datetime().optional(),
    })
    .optional(),
});

// Edge schemas
export const createEdgeSchema = z.object({
  sourceNodeId: z.string().uuid('Invalid source node ID'),
  targetNodeId: z.string().uuid('Invalid target node ID'),
  label: z.string().max(100).optional(),
  style: z
    .object({
      strokeColor: z.string().optional(),
      strokeWidth: z.number().optional(),
      strokeStyle: z.enum(['solid', 'dashed', 'dotted']).optional(),
      animated: z.boolean().optional(),
      arrowType: z.enum(['arrow', 'arrowclosed', 'none']).optional(),
    })
    .optional(),
  type: z.enum(['default', 'straight', 'step', 'smoothstep', 'bezier']).optional(),
});

export const updateEdgeSchema = z.object({
  label: z.string().max(100).optional(),
  style: z
    .object({
      strokeColor: z.string().optional(),
      strokeWidth: z.number().optional(),
      strokeStyle: z.enum(['solid', 'dashed', 'dotted']).optional(),
      animated: z.boolean().optional(),
      arrowType: z.enum(['arrow', 'arrowclosed', 'none']).optional(),
    })
    .optional(),
  type: z.enum(['default', 'straight', 'step', 'smoothstep', 'bezier']).optional(),
});

// Collaborator schemas
export const shareCollaboratorSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['viewer', 'editor', 'admin']),
  message: z.string().max(500).optional(),
  permissions: z
    .object({
      canEdit: z.boolean().optional(),
      canDelete: z.boolean().optional(),
      canInvite: z.boolean().optional(),
      canExport: z.boolean().optional(),
      canComment: z.boolean().optional(),
    })
    .optional(),
});

export const updateCollaboratorSchema = z.object({
  role: z.enum(['viewer', 'editor', 'admin']).optional(),
  permissions: z
    .object({
      canEdit: z.boolean().optional(),
      canDelete: z.boolean().optional(),
      canInvite: z.boolean().optional(),
      canExport: z.boolean().optional(),
      canComment: z.boolean().optional(),
    })
    .optional(),
});

// Comment schemas
export const createCommentSchema = z.object({
  content: z.string().min(1, 'Comment content is required').max(2000),
  nodeId: z.string().uuid().optional(),
  parentCommentId: z.string().uuid().optional(),
  mentions: z.array(z.string().uuid()).optional(),
});

export const updateCommentSchema = z.object({
  content: z.string().min(1).max(2000).optional(),
  resolved: z.boolean().optional(),
});

// AI schemas
export const aiSuggestSchema = z.object({
  nodeId: z.string().uuid('Invalid node ID'),
  prompt: z.string().min(1, 'Prompt is required').max(500, 'Prompt is too long'),
  count: z.number().min(1).max(10).optional().default(3),
  provider: z.enum(['anthropic', 'openai']).optional().default('anthropic'),
});

export const aiExpandSchema = z.object({
  nodeId: z.string().uuid('Invalid node ID'),
  depth: z.number().min(1).max(3).optional().default(1),
  count: z.number().min(1).max(5).optional().default(3),
  provider: z.enum(['anthropic', 'openai']).optional().default('anthropic'),
});

export const aiAnalyzeSchema = z.object({
  analysisType: z.enum(['structure', 'gaps', 'improvements', 'summary']),
});

// Template schemas
export const createTemplateSchema = z.object({
  mindMapId: z.string().uuid('Invalid mind map ID'),
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(1000),
  category: z.enum(['business', 'education', 'personal', 'project', 'strategy', 'other']),
  isPublic: z.boolean().optional().default(true),
  isPremium: z.boolean().optional().default(false),
  tags: z.array(z.string()).max(10).optional(),
});

// Export schemas
export const exportMindMapSchema = z.object({
  format: z.enum(['json', 'png', 'svg', 'pdf', 'markdown', 'html']),
  options: z
    .object({
      includeImages: z.boolean().optional(),
      quality: z.enum(['low', 'medium', 'high']).optional(),
      orientation: z.enum(['landscape', 'portrait']).optional(),
    })
    .optional(),
});

// Query params schemas
export const paginationSchema = z.object({
  page: z.coerce.number().min(1).optional().default(1),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
});

export const mindMapQuerySchema = paginationSchema.extend({
  search: z.string().optional(),
  tags: z.string().or(z.array(z.string())).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  sort: z.enum(['newest', 'oldest', 'mostViewed', 'lastEdited']).optional().default('lastEdited'),
});

export const templateQuerySchema = paginationSchema.extend({
  category: z.string().optional(),
  search: z.string().optional(),
  sort: z.enum(['popular', 'newest', 'rating']).optional().default('popular'),
});

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateMindMapInput = z.infer<typeof createMindMapSchema>;
export type UpdateMindMapInput = z.infer<typeof updateMindMapSchema>;
export type CreateNodeInput = z.infer<typeof createNodeSchema>;
export type UpdateNodeInput = z.infer<typeof updateNodeSchema>;
export type CreateEdgeInput = z.infer<typeof createEdgeSchema>;
export type UpdateEdgeInput = z.infer<typeof updateEdgeSchema>;
export type ShareCollaboratorInput = z.infer<typeof shareCollaboratorSchema>;
export type UpdateCollaboratorInput = z.infer<typeof updateCollaboratorSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;
export type AiSuggestInput = z.infer<typeof aiSuggestSchema>;
export type AiExpandInput = z.infer<typeof aiExpandSchema>;
export type AiAnalyzeInput = z.infer<typeof aiAnalyzeSchema>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type ExportMindMapInput = z.infer<typeof exportMindMapSchema>;
export type PaginationQuery = z.infer<typeof paginationSchema>;
export type MindMapQuery = z.infer<typeof mindMapQuerySchema>;
export type TemplateQuery = z.infer<typeof templateQuerySchema>;
