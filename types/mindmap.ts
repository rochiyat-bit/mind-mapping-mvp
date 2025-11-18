export interface NodeData {
  id: string;
  content: string;
  type: 'root' | 'branch' | 'leaf' | 'note';
  style: {
    backgroundColor: string;
    textColor: string;
    borderColor: string;
    borderWidth: number;
    shape: 'rectangle' | 'circle' | 'diamond' | 'rounded';
    fontSize: number;
    width?: number;
    height?: number;
  };
  metadata: {
    icon?: string;
    emoji?: string;
    image?: string;
    link?: string;
    notes?: string;
    priority?: 'low' | 'medium' | 'high';
    completed?: boolean;
    dueDate?: Date;
  };
}

export interface EdgeData {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  label?: string;
  style: {
    strokeColor: string;
    strokeWidth: number;
    strokeStyle: 'solid' | 'dashed' | 'dotted';
    animated: boolean;
    arrowType: 'arrow' | 'arrowclosed' | 'none';
  };
  type: 'default' | 'straight' | 'step' | 'smoothstep' | 'bezier';
}

export interface MindMapData {
  id: string;
  title: string;
  description?: string;
  settings: {
    defaultNodeColor: string;
    defaultNodeShape: 'rectangle' | 'circle' | 'diamond' | 'rounded';
    layout: 'tree' | 'radial' | 'mindmap' | 'org-chart';
    theme: string;
    gridEnabled: boolean;
    snapToGrid: boolean;
  };
  nodes: NodeData[];
  edges: EdgeData[];
}

export interface ActiveUser {
  id: string;
  name: string;
  avatar?: string;
  cursor: { x: number; y: number };
  color: string;
}

export interface UserPermissions {
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canInvite: boolean;
  canExport: boolean;
  canComment: boolean;
  isOwner: boolean;
  role?: string;
}
