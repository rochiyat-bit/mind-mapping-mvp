import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface MindMapAttributes {
  id: string;
  userId: string;
  title: string;
  description?: string;
  thumbnail?: string;
  isPublic: boolean;
  isTemplate: boolean;
  viewCount: number;
  forkCount: number;
  settings: {
    defaultNodeColor: string;
    defaultNodeShape: 'rectangle' | 'circle' | 'diamond' | 'rounded';
    layout: 'tree' | 'radial' | 'mindmap' | 'org-chart';
    theme: string;
    gridEnabled: boolean;
    snapToGrid: boolean;
  };
  tags: string[];
  status: 'draft' | 'published' | 'archived';
  lastEditedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface MindMapCreationAttributes
  extends Optional<
    MindMapAttributes,
    | 'id'
    | 'description'
    | 'thumbnail'
    | 'viewCount'
    | 'forkCount'
    | 'createdAt'
    | 'updatedAt'
  > {}

class MindMap
  extends Model<MindMapAttributes, MindMapCreationAttributes>
  implements MindMapAttributes
{
  public id!: string;
  public userId!: string;
  public title!: string;
  public description?: string;
  public thumbnail?: string;
  public isPublic!: boolean;
  public isTemplate!: boolean;
  public viewCount!: number;
  public forkCount!: number;
  public settings!: {
    defaultNodeColor: string;
    defaultNodeShape: 'rectangle' | 'circle' | 'diamond' | 'rounded';
    layout: 'tree' | 'radial' | 'mindmap' | 'org-chart';
    theme: string;
    gridEnabled: boolean;
    snapToGrid: boolean;
  };
  public tags!: string[];
  public status!: 'draft' | 'published' | 'archived';
  public lastEditedAt!: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

MindMap.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    thumbnail: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    isTemplate: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    forkCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    settings: {
      type: DataTypes.JSONB,
      defaultValue: {
        defaultNodeColor: '#ffffff',
        defaultNodeShape: 'rounded',
        layout: 'mindmap',
        theme: 'light',
        gridEnabled: true,
        snapToGrid: true,
      },
      allowNull: false,
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'archived'),
      defaultValue: 'draft',
      allowNull: false,
    },
    lastEditedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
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
    tableName: 'mind_maps',
    timestamps: true,
    indexes: [
      {
        fields: ['userId'],
      },
      {
        fields: ['status'],
      },
      {
        fields: ['isPublic'],
      },
      {
        fields: ['isTemplate'],
      },
      {
        fields: ['tags'],
        using: 'gin',
      },
    ],
  }
);

export default MindMap;
