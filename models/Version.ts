import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface VersionAttributes {
  id: string;
  mindMapId: string;
  userId: string;
  versionNumber: number;
  snapshot: {
    nodes: any[];
    edges: any[];
    settings: any;
  };
  changeDescription?: string;
  isAutoSave: boolean;
  createdAt: Date;
}

interface VersionCreationAttributes
  extends Optional<VersionAttributes, 'id' | 'changeDescription' | 'createdAt'> {}

class Version
  extends Model<VersionAttributes, VersionCreationAttributes>
  implements VersionAttributes
{
  public id!: string;
  public mindMapId!: string;
  public userId!: string;
  public versionNumber!: number;
  public snapshot!: {
    nodes: any[];
    edges: any[];
    settings: any;
  };
  public changeDescription?: string;
  public isAutoSave!: boolean;
  public readonly createdAt!: Date;
}

Version.init(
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
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    versionNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    snapshot: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    changeDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isAutoSave: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'versions',
    timestamps: false,
    indexes: [
      {
        fields: ['mindMapId'],
      },
      {
        fields: ['userId'],
      },
      {
        fields: ['createdAt'],
      },
    ],
  }
);

export default Version;
