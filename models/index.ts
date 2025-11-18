import User from './User';
import MindMap from './MindMap';
import Node from './Node';
import Edge from './Edge';
import Collaborator from './Collaborator';
import Version from './Version';
import Template from './Template';
import Comment from './Comment';
import AiSuggestion from './AiSuggestion';
import ActivityLog from './ActivityLog';

// User relationships
User.hasMany(MindMap, { foreignKey: 'userId', as: 'mindMaps' });
User.hasMany(Collaborator, { foreignKey: 'userId', as: 'collaborations' });
User.hasMany(Template, { foreignKey: 'createdBy', as: 'templates' });

// MindMap relationships
MindMap.belongsTo(User, { foreignKey: 'userId', as: 'owner' });
MindMap.hasMany(Node, { foreignKey: 'mindMapId', as: 'nodes', onDelete: 'CASCADE' });
MindMap.hasMany(Edge, { foreignKey: 'mindMapId', as: 'edges', onDelete: 'CASCADE' });
MindMap.hasMany(Collaborator, { foreignKey: 'mindMapId', as: 'collaborators', onDelete: 'CASCADE' });
MindMap.hasMany(Version, { foreignKey: 'mindMapId', as: 'versions', onDelete: 'CASCADE' });
MindMap.hasMany(Comment, { foreignKey: 'mindMapId', as: 'comments', onDelete: 'CASCADE' });
MindMap.hasMany(ActivityLog, { foreignKey: 'mindMapId', as: 'activityLogs', onDelete: 'CASCADE' });

// Node relationships
Node.belongsTo(MindMap, { foreignKey: 'mindMapId', as: 'mindMap' });
Node.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
Node.belongsTo(Node, { foreignKey: 'parentNodeId', as: 'parent' });
Node.hasMany(Node, { foreignKey: 'parentNodeId', as: 'children', onDelete: 'CASCADE' });
Node.hasMany(Comment, { foreignKey: 'nodeId', as: 'comments', onDelete: 'CASCADE' });
Node.hasMany(AiSuggestion, { foreignKey: 'nodeId', as: 'aiSuggestions', onDelete: 'CASCADE' });

// Edge relationships
Edge.belongsTo(MindMap, { foreignKey: 'mindMapId', as: 'mindMap' });
Edge.belongsTo(Node, { foreignKey: 'sourceNodeId', as: 'sourceNode' });
Edge.belongsTo(Node, { foreignKey: 'targetNodeId', as: 'targetNode' });

// Collaborator relationships
Collaborator.belongsTo(MindMap, { foreignKey: 'mindMapId', as: 'mindMap' });
Collaborator.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Collaborator.belongsTo(User, { foreignKey: 'invitedBy', as: 'inviter' });

// Version relationships
Version.belongsTo(MindMap, { foreignKey: 'mindMapId', as: 'mindMap' });
Version.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Template relationships
Template.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

// Comment relationships
Comment.belongsTo(MindMap, { foreignKey: 'mindMapId', as: 'mindMap' });
Comment.belongsTo(Node, { foreignKey: 'nodeId', as: 'node' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Comment.belongsTo(Comment, { foreignKey: 'parentCommentId', as: 'parentComment' });
Comment.hasMany(Comment, { foreignKey: 'parentCommentId', as: 'replies', onDelete: 'CASCADE' });

// AiSuggestion relationships
AiSuggestion.belongsTo(MindMap, { foreignKey: 'mindMapId', as: 'mindMap' });
AiSuggestion.belongsTo(Node, { foreignKey: 'nodeId', as: 'node' });
AiSuggestion.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// ActivityLog relationships
ActivityLog.belongsTo(MindMap, { foreignKey: 'mindMapId', as: 'mindMap' });
ActivityLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

export {
  User,
  MindMap,
  Node,
  Edge,
  Collaborator,
  Version,
  Template,
  Comment,
  AiSuggestion,
  ActivityLog,
};

export const models = {
  User,
  MindMap,
  Node,
  Edge,
  Collaborator,
  Version,
  Template,
  Comment,
  AiSuggestion,
  ActivityLog,
};

export default models;
