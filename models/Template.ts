import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface TemplateAttributes {
  id: string;
  createdBy: string;
  title: string;
  description: string;
  category: 'business' | 'education' | 'personal' | 'project' | 'strategy' | 'other';
  thumbnail: string;
  structure: {
    nodes: any[];
    edges: any[];
  };
  isPublic: boolean;
  isPremium: boolean;
  useCount: number;
  rating: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface TemplateCreationAttributes
  extends Optional<
    TemplateAttributes,
    'id' | 'useCount' | 'rating' | 'createdAt' | 'updatedAt'
  > {}

class Template
  extends Model<TemplateAttributes, TemplateCreationAttributes>
  implements TemplateAttributes
{
  public id!: string;
  public createdBy!: string;
  public title!: string;
  public description!: string;
  public category!: 'business' | 'education' | 'personal' | 'project' | 'strategy' | 'other';
  public thumbnail!: string;
  public structure!: {
    nodes: any[];
    edges: any[];
  };
  public isPublic!: boolean;
  public isPremium!: boolean;
  public useCount!: number;
  public rating!: number;
  public tags!: string[];
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Template.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('business', 'education', 'personal', 'project', 'strategy', 'other'),
      allowNull: false,
    },
    thumbnail: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    structure: {
      type: DataTypes.JSONB,
      allowNull: false,
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false,
    },
    isPremium: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    useCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
    },
    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      allowNull: false,
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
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
    tableName: 'templates',
    timestamps: true,
    indexes: [
      {
        fields: ['createdBy'],
      },
      {
        fields: ['category'],
      },
      {
        fields: ['isPublic'],
      },
      {
        fields: ['rating'],
      },
    ],
  }
);

export default Template;
