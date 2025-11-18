import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '@/lib/db';

interface UserAttributes {
  id: string;
  email: string;
  name: string;
  password: string;
  avatar?: string;
  role: 'user' | 'admin';
  emailVerified: boolean;
  lastLoginAt?: Date;
  preferences: {
    defaultView: 'tree' | 'radial' | 'mindmap';
    theme: 'light' | 'dark' | 'auto';
    autoSave: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface UserCreationAttributes
  extends Optional<
    UserAttributes,
    'id' | 'avatar' | 'lastLoginAt' | 'createdAt' | 'updatedAt'
  > {}

class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  public id!: string;
  public email!: string;
  public name!: string;
  public password!: string;
  public avatar?: string;
  public role!: 'user' | 'admin';
  public emailVerified!: boolean;
  public lastLoginAt?: Date;
  public preferences!: {
    defaultView: 'tree' | 'radial' | 'mindmap';
    theme: 'light' | 'dark' | 'auto';
    autoSave: boolean;
  };
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    avatar: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    role: {
      type: DataTypes.ENUM('user', 'admin'),
      defaultValue: 'user',
      allowNull: false,
    },
    emailVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    lastLoginAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    preferences: {
      type: DataTypes.JSONB,
      defaultValue: {
        defaultView: 'mindmap',
        theme: 'light',
        autoSave: true,
      },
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
    tableName: 'users',
    timestamps: true,
    indexes: [
      {
        fields: ['email'],
      },
      {
        fields: ['role'],
      },
    ],
  }
);

export default User;
