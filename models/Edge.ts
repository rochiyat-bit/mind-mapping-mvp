import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface EdgeAttributes {
  id: string;
  mindMapId: string;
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
  createdAt: Date;
  updatedAt: Date;
}

interface EdgeCreationAttributes
  extends Optional<EdgeAttributes, 'id' | 'label' | 'createdAt' | 'updatedAt'> {}

class Edge
  extends Model<EdgeAttributes, EdgeCreationAttributes>
  implements EdgeAttributes
{
  public id!: string;
  public mindMapId!: string;
  public sourceNodeId!: string;
  public targetNodeId!: string;
  public label?: string;
  public style!: {
    strokeColor: string;
    strokeWidth: number;
    strokeStyle: 'solid' | 'dashed' | 'dotted';
    animated: boolean;
    arrowType: 'arrow' | 'arrowclosed' | 'none';
  };
  public type!: 'default' | 'straight' | 'step' | 'smoothstep' | 'bezier';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Edge.init(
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
    sourceNodeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'nodes',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    targetNodeId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'nodes',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    label: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    style: {
      type: DataTypes.JSONB,
      defaultValue: {
        strokeColor: '#b1b1b7',
        strokeWidth: 2,
        strokeStyle: 'solid',
        animated: false,
        arrowType: 'arrowclosed',
      },
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('default', 'straight', 'step', 'smoothstep', 'bezier'),
      defaultValue: 'smoothstep',
      allowNull: false,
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
    tableName: 'edges',
    timestamps: true,
    indexes: [
      {
        fields: ['mindMapId'],
      },
      {
        fields: ['sourceNodeId', 'targetNodeId'],
      },
    ],
  }
);

export default Edge;
