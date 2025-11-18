# Mind Mapping Tool - Visual Brainstorming Platform

A production-ready, feature-rich mind mapping application built with Next.js 14, TypeScript, PostgreSQL, and AI-powered suggestions using Anthropic Claude.

## 🌟 Features

### Core Features
- ✅ **Interactive Canvas** - Drag-and-drop node creation and positioning using React Flow
- ✅ **Real-time Collaboration** - Multiple users can edit simultaneously
- ✅ **AI-Powered Suggestions** - Anthropic Claude integration for intelligent idea expansion
- ✅ **Multiple Export Formats** - JSON, PNG, SVG, PDF, Markdown
- ✅ **Version History** - Track changes and restore previous versions
- ✅ **Template Library** - Pre-built templates for common use cases
- ✅ **Advanced Permissions** - Role-based access control (Viewer, Editor, Admin)
- ✅ **Comments & Mentions** - Collaborate with inline comments
- ✅ **Search & Discovery** - Find mind maps quickly with full-text search

### Technical Features
- **Next.js 14** with App Router
- **TypeScript** with strict mode
- **PostgreSQL** database with Sequelize ORM
- **Redis** for caching and real-time updates
- **NextAuth.js** for authentication
- **React Flow** for canvas visualization
- **Anthropic Claude AI** for intelligent suggestions
- **BullMQ** for background job processing
- **Rate Limiting** and security middleware
- **Zod** validation for all inputs

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- npm or yarn

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd mind-mapping-mvp
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update the following required variables in `.env`:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/mindmap_db

# Redis
REDIS_URL=redis://localhost:6379

# NextAuth
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>
NEXTAUTH_URL=http://localhost:3000

# AI (Optional but recommended)
ANTHROPIC_API_KEY=your-anthropic-api-key
```

### 4. Set up the database

Create a PostgreSQL database:

```bash
createdb mindmap_db
```

Run migrations (automatically syncs models):

```bash
npm run db:sync
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
mind-mapping-mvp/
├── app/                        # Next.js App Router
│   ├── api/                    # API routes
│   │   ├── auth/              # Authentication endpoints
│   │   └── mindmaps/          # Mind map CRUD operations
│   ├── (auth)/                # Authentication pages
│   ├── (dashboard)/           # Dashboard and mind map management
│   └── editor/                # Mind map editor
├── components/                 # React components
│   ├── editor/                # Mind map editor components
│   │   ├── MindMapCanvas.tsx  # Main canvas component
│   │   ├── NodeComponent.tsx  # Custom node component
│   │   └── Toolbar.tsx        # Editor toolbar
│   └── ui/                    # UI components (shadcn)
├── lib/                       # Utility libraries
│   ├── ai/                    # AI integration
│   │   └── anthropic.ts      # Claude AI functions
│   ├── auth/                  # Authentication utilities
│   │   ├── options.ts        # NextAuth configuration
│   │   ├── middleware.ts     # Auth middleware
│   │   └── permissions.ts    # Permission checks
│   ├── db/                    # Database connection
│   ├── security/              # Security utilities
│   │   ├── rateLimit.ts      # Rate limiting
│   │   └── sanitize.ts       # Input sanitization
│   └── validation/            # Zod schemas
├── models/                    # Sequelize models
│   ├── User.ts
│   ├── MindMap.ts
│   ├── Node.ts
│   ├── Edge.ts
│   ├── Collaborator.ts
│   ├── Version.ts
│   └── AiSuggestion.ts
└── types/                     # TypeScript types
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/[...nextauth]` - NextAuth endpoints

### Mind Maps
- `GET /api/mindmaps` - Get all mind maps
- `POST /api/mindmaps` - Create new mind map
- `GET /api/mindmaps/[id]` - Get single mind map
- `PATCH /api/mindmaps/[id]` - Update mind map
- `DELETE /api/mindmaps/[id]` - Delete mind map

### Nodes
- `POST /api/mindmaps/[id]/nodes` - Create node
- `PATCH /api/mindmaps/[id]/nodes/[nodeId]` - Update node
- `DELETE /api/mindmaps/[id]/nodes/[nodeId]` - Delete node

### Edges
- `POST /api/mindmaps/[id]/edges` - Create edge
- `PATCH /api/mindmaps/[id]/edges/[edgeId]` - Update edge
- `DELETE /api/mindmaps/[id]/edges/[edgeId]` - Delete edge

### Collaborators
- `GET /api/mindmaps/[id]/collaborators` - Get collaborators
- `POST /api/mindmaps/[id]/collaborators` - Invite collaborator

### AI Features
- `POST /api/mindmaps/[id]/ai/suggest` - Get AI suggestions for a node
- `POST /api/mindmaps/[id]/ai/expand` - AI-powered node expansion
- `POST /api/mindmaps/[id]/ai/analyze` - Analyze mind map structure

## 🤖 AI Integration

The platform uses Anthropic's Claude AI for intelligent features:

### Node Suggestions
Generate contextual suggestions for expanding nodes based on the current content and context.

```typescript
POST /api/mindmaps/[id]/ai/suggest
{
  "nodeId": "uuid",
  "prompt": "Generate ideas about...",
  "count": 3
}
```

### Node Expansion
Automatically create a hierarchical tree of related ideas.

```typescript
POST /api/mindmaps/[id]/ai/expand
{
  "nodeId": "uuid",
  "depth": 2,
  "count": 3
}
```

### Mind Map Analysis
Get insights about structure, gaps, and improvements.

```typescript
POST /api/mindmaps/[id]/ai/analyze
{
  "analysisType": "structure" | "gaps" | "improvements" | "summary"
}
```

## 🔒 Security Features

- **Rate Limiting** - Prevents abuse with configurable limits
- **Input Validation** - Zod schemas for all user inputs
- **XSS Prevention** - DOMPurify sanitization
- **CSRF Protection** - Built-in with NextAuth
- **Role-Based Access Control** - Fine-grained permissions
- **SQL Injection Prevention** - Sequelize ORM with parameterized queries

## 🎨 Customization

### Node Styles
Customize node appearance:
- Background color
- Text color
- Border style
- Shape (rectangle, circle, diamond, rounded)
- Font size

### Mind Map Settings
Configure mind map behavior:
- Default node color and shape
- Layout style (tree, radial, mindmap, org-chart)
- Grid settings
- Snap to grid

## 📊 Database Schema

The application uses 10 main tables:
1. **users** - User accounts
2. **mind_maps** - Mind map metadata
3. **nodes** - Individual mind map nodes
4. **edges** - Connections between nodes
5. **collaborators** - Mind map sharing and permissions
6. **versions** - Version history snapshots
7. **templates** - Reusable mind map templates
8. **comments** - Comments and discussions
9. **ai_suggestions** - AI-generated suggestions log
10. **activity_logs** - Audit trail

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run E2E tests
npm run test:e2e

# Run tests with coverage
npm run test:coverage
```

## 📦 Deployment

### Environment Variables
Ensure all required environment variables are set:
- `DATABASE_URL`
- `REDIS_URL`
- `NEXTAUTH_SECRET`
- `ANTHROPIC_API_KEY`
- `NEXT_PUBLIC_APP_URL`

### Build

```bash
npm run build
```

### Start Production Server

```bash
npm run start
```

### Docker Deployment

```bash
docker-compose up -d
```

## 🛠️ Development Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
npm run db:sync      # Sync database models
```

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## 📧 Support

For issues and questions, please open a GitHub issue or contact support@example.com.

## 🙏 Acknowledgments

- **Next.js** - The React Framework
- **Anthropic** - Claude AI API
- **React Flow** - Flow chart and diagramming library
- **Sequelize** - Promise-based ORM
- **NextAuth.js** - Authentication for Next.js

---

Built with ❤️ using Next.js and Claude AI
