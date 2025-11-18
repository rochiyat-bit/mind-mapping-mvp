import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface CollaboratorAttributes {
  id: string;
  mindMapId: string;
  userId: string;
  role: 'viewer' | 'editor' | 'admin';
  invitedBy: string;
  invitedAt: Date;
  acceptedAt?: Date;
  lastAccessedAt?: Date;
  permissions: {
    canEdit: boolean;
    canDelete: boolean;
    canInvite: boolean;
    canExport: boolean;
    canComment: boolean;
  };
  status: 'pending' | 'active' | 'revoked';
  createdAt: Date;
  updatedAt: Date;
}

interface CollaboratorCreationAttributes
  extends Optional<
    CollaboratorAttributes,
    'id' | 'acceptedAt' | 'lastAccessedAt' | 'createdAt' | 'updatedAt'
  > {}

class Collaborator
  extends Model<CollaboratorAttributes, CollaboratorCreationAttributes>
  implements CollaboratorAttributes
{
  public id!: string;
  public mindMapId!: string;
  public userId!: string;
  public role!: 'viewer' | 'editor' | 'admin';
  public invitedBy!: string;
  public invitedAt!: Date;
  public acceptedAt?: Date;
  public lastAccessedAt?: Date;
  public permissions!: {
    canEdit: boolean;
    canDelete: boolean;
    canInvite: boolean;
    canExport: boolean;
    canComment: boolean;
  };
  public status!: 'pending' | 'active' | 'revoked';
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Collaborator.init(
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
      onDelete: 'CASCADE',
    },
    role: {
      type: DataTypes.ENUM('viewer', 'editor', 'admin'),
      allowNull: false,
    },
    invitedBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    invitedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
    acceptedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    lastAccessedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    permissions: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'active', 'revoked'),
      defaultValue: 'pending',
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
    tableName: 'collaborators',
    timestamps: true,
    indexes: [
      {
        fields: ['mindMapId', 'userId'],
        unique: true,
      },
      {
        fields: ['status'],
      },
    ],
  }
);

export default Collaborator;
