# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Payload CMS v3** website template with custom task management functionality, built on **Next.js 15** (App Router), **TypeScript**, **PostgreSQL**, and **TailwindCSS**. The project serves as a content management system with an integrated task and request tracking system for internal teams.

## Development Commands

```bash
# Development
pnpm dev              # Start dev server on port 3300
pnpm dev:prod         # Clean build and start production locally

# Building
pnpm build            # Build Next.js and run sitemap generation
pnpm start            # Start production server on port 3300

# Code Quality
pnpm lint             # Run ESLint
pnpm lint:fix         # Fix ESLint issues automatically

# Payload CLI
pnpm payload          # Access Payload CLI commands
pnpm generate:types   # Generate TypeScript types from Payload config
pnpm generate:importmap # Generate import map

# Database (Postgres)
pnpm payload migrate:create  # Create new migration
pnpm payload migrate         # Run pending migrations
```

## Architecture

### Tech Stack
- **Framework**: Next.js 15 (App Router, React Server Components)
- **CMS**: Payload CMS v3
- **Database**: PostgreSQL with `@payloadcms/db-postgres`
- **Rich Text**: Lexical editor (`@payloadcms/richtext-lexical`)
- **Styling**: TailwindCSS v4 + shadcn/ui components
- **Forms**: React Hook Form 7.45.4
- **Package Manager**: pnpm 10.14.0

### Directory Structure

```
src/
├── app/
│   ├── (frontend)/      # Public-facing Next.js app
│   │   ├── tasks/       # Task management UI
│   │   ├── updates/     # Updates/Posts archive
│   │   └── [slug]/      # Dynamic page routes
│   └── (payload)/       # Payload admin panel routes
├── collections/         # Payload collections
│   ├── Tasks/          # Task management
│   ├── Requests/       # User requests
│   ├── Users/          # User authentication
│   ├── Posts/          # Blog posts
│   ├── Pages/          # CMS pages
│   └── Media/          # File uploads
├── blocks/             # Reusable content blocks
│   ├── Banner/
│   ├── Code/
│   ├── MediaBlock/
│   ├── Content/
│   └── Form/
├── components/         # React components
│   ├── ui/            # shadcn/ui components
│   └── ...            # Custom components
├── hooks/             # Payload hooks
├── fields/            # Reusable field configs
├── access/            # Access control functions
├── utilities/         # Helper functions
└── payload.config.ts  # Main Payload configuration
```

### Payload Collections

#### Core Collections

**Tasks** (`/src/collections/Tasks/`)
- Task management with statuses: new, in_progress, paused, cancelled, completed
- Rich text description with Lexical editor
- Relationship to Users (assignees), Categories, Requests, Media (attachments)
- Comments array with author and timestamp
- Access control: admins/developers can edit all, users can edit assigned tasks

**Requests** (`/src/collections/Requests/`)
- User-submitted requests that can be converted to tasks
- Statuses: new, accepted, rejected, completed
- Any authenticated user can create requests
- Only admins/developers can update/delete

**Users** (`/src/collections/Users/`)
- Auth-enabled collection
- Roles: admin, developer, user
- Access control based on role hierarchy

**Posts, Pages, Categories, Media**
- Standard CMS collections for content management
- SEO plugin integration
- Draft/publish workflow

### Next.js App Routes

**Frontend Routes** (App Router):
- `/` - Home page
- `/tasks` - Tasks archive with pagination
- `/tasks/[slug]` - Individual task detail with comments
- `/updates` - Posts archive
- `/[slug]` - Dynamic pages
- `/search` - Search functionality

**Payload Routes**:
- `/admin` - Payload admin panel
- `/api` - REST API endpoints
- `/api/graphql` - GraphQL API

### Key Features

1. **Task Management System**
   - Custom `Tasks` and `Requests` collections
   - Status tracking with visual badges
   - Role-based access control (admins, developers, users)
   - Comments system on tasks
   - Task-request relationships
   - Attachment uploads

2. **Authentication & Authorization**
   - Payload built-in auth
   - Role-based permissions (admin, developer, user)
   - Protected routes with redirect logic
   - User avatars and dropdowns

3. **Content Builder**
   - Layout builder with reusable blocks
   - Lexical rich text editor
   - Draft/publish workflow
   - Live preview support

4. **SEO & Search**
   - Payload SEO plugin
   - Full-text search with Payload Search plugin
   - Sitemap generation (posts-sitemap.xml, pages-sitemap.xml)

5. **Database**
   - PostgreSQL adapter with migrations
   - Use `push: true` for local dev (schema auto-sync)
   - Use `push: false` for production (manual migrations)

### Custom Components

**Client Components**:
- `TaskStatusChanger` - Inline status dropdown for tasks
- `CommentSection` - Comment threads on tasks
- `TasksArchive` - Paginated task list
- `UserDropdown` - User menu with avatar
- `AdminBar` - Payload admin bar for logged-in users

**UI Components** (shadcn/ui):
- Badge, Button, Card, Input, Select, Avatar, Checkbox, etc.
- Located in `src/components/ui/`

### Access Control Patterns

Access control functions are in `src/access/`:
- `isAdmin` - Only admin role
- `authenticated` - Any logged-in user

Example usage in collections:
```typescript
access: {
  create: isAdmin,
  read: authenticated,
  update: ({ req, id }) => {
    if (['admin', 'developer'].includes(req.user?.role)) return true
    return { assignedTo: { contains: req.user.id } }
  },
  delete: isAdmin,
}
```

### Environment Variables

Required in `.env`:
```bash
DATABASE_URI=postgresql://...      # Postgres connection string
PAYLOAD_SECRET=...                 # JWT encryption
NEXT_PUBLIC_SERVER_URL=...         # Base URL (no trailing slash)
CRON_SECRET=...                    # For scheduled jobs
PREVIEW_SECRET=...                 # For draft preview validation
```

### Database Workflow

**Local Development**:
- Postgres adapter runs with `push: true` by default
- Schema changes auto-sync without migrations
- Safe for rapid iteration

**Production**:
1. Set `push: false` in payload.config.ts
2. Create migration: `pnpm payload migrate:create`
3. Review generated SQL in `migrations/` directory
4. Deploy and run: `pnpm payload migrate`

### TypeScript

- Strict mode enabled (`strict: true`, `noUncheckedIndexedAccess: true`)
- Auto-generated types: `src/payload-types.ts`
- Regenerate types: `pnpm generate:types`
- Path aliases:
  - `@/*` → `src/*`
  - `@payload-config` → `src/payload.config.ts`

### Styling

- TailwindCSS v4 with `@tailwindcss/postcss`
- Dark mode support via `next-themes`
- Geist font family
- shadcn/ui component library
- CSS variables in `src/cssVariables.js`

### Important Notes

- **Port**: Dev and production run on port 3300 (not default 3000)
- **Migrations**: Always create migrations before deploying schema changes to production
- **Access Control**: Collections have strict role-based permissions - respect them when creating new collections
- **Rich Text**: Use Lexical editor with provided features, not raw HTML
- **File Uploads**: Use `Media` collection for all file uploads
- **Jobs**: Cron jobs require either authenticated user or `CRON_SECRET` header
- **Caching**: Next.js caching is disabled by default (for Payload Cloud), uses `export const dynamic = 'force-dynamic'`

### Adding New Collections

When creating a new Payload collection:
1. Create directory in `src/collections/YourCollection/`
2. Define collection config with access control
3. Add to `collections` array in `payload.config.ts`
4. Run `pnpm generate:types` to update TypeScript types
5. Create migration: `pnpm payload migrate:create`

### Common Patterns

**Server Components** (default in App Router):
- Fetch data directly from Payload
- Use `getPayload({ config: configPromise })`
- Async by default

**Client Components** (`'use client'`):
- Interactive UI, state, event handlers
- Use Server Actions for mutations
- Mark with `'use client'` directive

**Middleware**:
- `src/middleware.ts` handles auth and redirects
- Runs on edge runtime

**Hooks**:
- `formatSlug.ts` - Auto-generate slugs from titles
- `populatePublishedAt.ts` - Auto-set publish timestamps
- `revalidateRedirects.ts` - Revalidate Next.js on changes
