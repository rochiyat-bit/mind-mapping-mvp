import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface NodeAttributes {
  id: string;
  mindMapId: string;
  parentNodeId?: string;
  content: string;
  type: 'root' | 'branch' | 'leaf' | 'note';
  position: {
    x: number;
    y: number;
  };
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
  orderIndex: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

interface NodeCreationAttributes
  extends Optional<
    NodeAttributes,
    'id' | 'parentNodeId' | 'orderIndex' | 'createdAt' | 'updatedAt'
  > {}

class Node
  extends Model<NodeAttributes, NodeCreationAttributes>
  implements NodeAttributes
{
  public id!: string;
  public mindMapId!: string;
  public parentNodeId?: string;
  public content!: string;
  public type!: 'root' | 'branch' | 'leaf' | 'note';
  public position!: {
    x: number;
    y: number;
  };
  public style!: {
    backgroundColor: string;
    textColor: string;
    borderColor: string;
    borderWidth: number;
    shape: 'rectangle' | 'circle' | 'diamond' | 'rounded';
    fontSize: number;
    width?: number;
    height?: number;
  };
  public metadata!: {
    icon?: string;
    emoji?: string;
    image?: string;
    link?: string;
    notes?: string;
    priority?: 'low' | 'medium' | 'high';
    completed?: boolean;
    dueDate?: Date;
  };
  public orderIndex!: number;
  public createdBy!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Node.init(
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
    parentNodeId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'nodes',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    content: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('root', 'branch', 'leaf', 'note'),
      allowNull: false,
    },
    position: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    style: {
      type: DataTypes.JSONB,
      defaultValue: {
        backgroundColor: '#ffffff',
        textColor: '#000000',
        borderColor: '#d1d5db',
        borderWidth: 2,
        shape: 'rounded',
        fontSize: 14,
      },
      allowNull: false,
    },
    metadata: {
      type: DataTypes.JSONB,
      defaultValue: {},
      allowNull: false,
    },
    orderIndex: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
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
    tableName: 'nodes',
    timestamps: true,
    indexes: [
      {
        fields: ['mindMapId'],
      },
      {
        fields: ['parentNodeId'],
      },
      {
        fields: ['createdBy'],
      },
    ],
  }
);

export default Node;
