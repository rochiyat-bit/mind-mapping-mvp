import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface CommentAttributes {
  id: string;
  mindMapId: string;
  nodeId?: string;
  userId: string;
  content: string;
  parentCommentId?: string;
  mentions: string[];
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface CommentCreationAttributes
  extends Optional<
    CommentAttributes,
    | 'id'
    | 'nodeId'
    | 'parentCommentId'
    | 'resolvedBy'
    | 'resolvedAt'
    | 'createdAt'
    | 'updatedAt'
  > {}

class Comment
  extends Model<CommentAttributes, CommentCreationAttributes>
  implements CommentAttributes
{
  public id!: string;
  public mindMapId!: string;
  public nodeId?: string;
  public userId!: string;
  public content!: string;
  public parentCommentId?: string;
  public mentions!: string[];
  public resolved!: boolean;
  public resolvedBy?: string;
  public resolvedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Comment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    mindMapId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'mind_maps',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    nodeId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'nodes',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    parentCommentId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'comments',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    mentions: {
      type: DataTypes.ARRAY(DataTypes.UUID),
      defaultValue: [],
      allowNull: false,
    },
    resolved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    resolvedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    resolvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'comments',
    timestamps: true,
    indexes: [
      {
        fields: ['mindMapId'],
      },
      {
        fields: ['nodeId'],
      },
      {
        fields: ['userId'],
      },
    ],
  }
);

export default Comment;
