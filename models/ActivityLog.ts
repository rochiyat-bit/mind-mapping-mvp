import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface ActivityLogAttributes {
  id: string;
  mindMapId: string;
  userId: string;
  action: 'created' | 'updated' | 'deleted' | 'shared' | 'exported' | 'forked' | 'commented' | 'viewed';
  entityType: 'mindmap' | 'node' | 'edge' | 'comment' | 'collaborator';
  entityId: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

interface ActivityLogCreationAttributes
  extends Optional<ActivityLogAttributes, 'id' | 'createdAt'> {}

class ActivityLog
  extends Model<ActivityLogAttributes, ActivityLogCreationAttributes>
  implements ActivityLogAttributes
{
  public id!: string;
  public mindMapId!: string;
  public userId!: string;
  public action!: 'created' | 'updated' | 'deleted' | 'shared' | 'exported' | 'forked' | 'commented' | 'viewed';
  public entityType!: 'mindmap' | 'node' | 'edge' | 'comment' | 'collaborator';
  public entityId!: string;
  public details!: any;
  public ipAddress!: string;
  public userAgent!: string;
  public readonly createdAt!: Date;
}

ActivityLog.init(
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
    action: {
      type: DataTypes.ENUM(
        'created',
        'updated',
        'deleted',
        'shared',
        'exported',
        'forked',
        'commented',
        'viewed'
      ),
      allowNull: false,
    },
    entityType: {
      type: DataTypes.ENUM('mindmap', 'node', 'edge', 'comment', 'collaborator'),
      allowNull: false,
    },
    entityId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    details: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    userAgent: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'activity_logs',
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

export default ActivityLog;
