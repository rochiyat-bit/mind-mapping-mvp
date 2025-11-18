import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface AiSuggestionAttributes {
  id: string;
  mindMapId: string;
  nodeId: string;
  userId: string;
  promptText: string;
  suggestions: {
    content: string;
    reasoning?: string;
    confidence: number;
  }[];
  provider: 'anthropic' | 'openai';
  model: string;
  accepted: boolean;
  acceptedSuggestions: string[];
  tokensUsed: number;
  createdAt: Date;
}

interface AiSuggestionCreationAttributes
  extends Optional<AiSuggestionAttributes, 'id' | 'createdAt'> {}

class AiSuggestion
  extends Model<AiSuggestionAttributes, AiSuggestionCreationAttributes>
  implements AiSuggestionAttributes
{
  public id!: string;
  public mindMapId!: string;
  public nodeId!: string;
  public userId!: string;
  public promptText!: string;
  public suggestions!: {
    content: string;
    reasoning?: string;
    confidence: number;
  }[];
  public provider!: 'anthropic' | 'openai';
  public model!: string;
  public accepted!: boolean;
  public acceptedSuggestions!: string[];
  public tokensUsed!: number;
  public readonly createdAt!: Date;
}

AiSuggestion.init(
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
      allowNull: false,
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
    promptText: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    suggestions: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    provider: {
      type: DataTypes.ENUM('anthropic', 'openai'),
      allowNull: false,
    },
    model: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    accepted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    acceptedSuggestions: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: [],
      allowNull: false,
    },
    tokensUsed: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'ai_suggestions',
    timestamps: false,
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

export default AiSuggestion;
