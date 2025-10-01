# Task Manager - Payload CMS + Next.js

A modern task management system built with Payload CMS v3, Next.js 15, and PostgreSQL. Features include role-based access control, advanced filtering, real-time updates, and a beautiful UI powered by TailwindCSS and shadcn/ui.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![Payload CMS](https://img.shields.io/badge/Payload_CMS-v3-blue?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat-square&logo=typescript)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=flat-square&logo=tailwind-css)

## ✨ Features

### 🎯 Task Management
- **Multi-status workflow**: New, In Progress, Paused, Cancelled, Completed
- **Advanced filtering**: Search, status, assignees, categories with server-side filtering
- **Persistent preferences**: Filters and pagination settings saved in cookies
- **Dynamic pagination**: Choose 6, 12, 24, 48, or 100 items per page
- **Comments system**: Real-time discussion on tasks
- **File attachments**: Upload and manage task-related files
- **Rich text editor**: Powered by Lexical with blocks support

### 👥 User Management
- **Role-based access control**: Admin, Developer, User roles
- **Authentication**: Built-in Payload auth with sessions
- **User avatars**: Visual user identification
- **Protected routes**: Automatic redirect for unauthorized access

### 🎨 Modern UI/UX
- **Dark mode**: Automatic theme switching
- **Responsive design**: Mobile-first approach
- **shadcn/ui components**: Beautiful, accessible components
- **Loading states**: Suspense boundaries for better UX
- **Toast notifications**: User-friendly feedback

### 🚀 Performance
- **Server-side rendering**: Fast initial page loads
- **Database-level filtering**: Efficient query optimization
- **On-demand revalidation**: Smart cache invalidation
- **Static generation**: Pre-rendered pages where possible

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router, React Server Components)
- **CMS**: [Payload CMS v3](https://payloadcms.com/)
- **Database**: PostgreSQL with Payload's adapter
- **Styling**: TailwindCSS v4 + [shadcn/ui](https://ui.shadcn.com/)
- **Rich Text**: Lexical Editor
- **Forms**: React Hook Form
- **Package Manager**: pnpm

## 📋 Prerequisites

- Node.js 18.20.2+ or 20.9.0+
- PostgreSQL 14+
- pnpm 10.14.0+

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd task-manager
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:

```env
# Database connection string
DATABASE_URI=postgresql://user:password@localhost:5432/taskmanager

# JWT secret for Payload authentication
PAYLOAD_SECRET=your-super-secret-key-here

# Base URL of your application
NEXT_PUBLIC_SERVER_URL=http://localhost:3300

# Secret for cron job authentication
CRON_SECRET=your-cron-secret-here

# Secret for preview mode
PREVIEW_SECRET=your-preview-secret-here
```

### 4. Set up the database

Create a PostgreSQL database:

```bash
createdb taskmanager
```

Run migrations:

```bash
pnpm payload migrate
```

### 5. Start development server

```bash
pnpm dev
```

The app will be available at `http://localhost:3300`

### 6. Create your first admin user

Navigate to `http://localhost:3300/admin` and create your admin account.

## 📦 Project Structure

```
src/
├── app/
│   ├── (frontend)/      # Public-facing Next.js app
│   │   ├── tasks/       # Task management UI
│   │   └── updates/     # Updates/Posts
│   └── (payload)/       # Payload admin panel
├── collections/         # Payload collections
│   ├── Tasks/          # Task management
│   ├── Requests/       # User requests
│   ├── Users/          # Authentication
│   └── ...
├── components/         # React components
│   ├── ui/            # shadcn/ui components
│   ├── TasksArchive/  # Task list with filters
│   └── ...
├── utilities/         # Helper functions
└── payload.config.ts  # Payload configuration
```

## 🔧 Development

### Available Scripts

```bash
# Development
pnpm dev              # Start dev server on port 3300
pnpm dev:prod         # Production build + start

# Building
pnpm build            # Build for production
pnpm start            # Start production server

# Code Quality
pnpm lint             # Run ESLint
pnpm lint:fix         # Fix ESLint issues

# Database
pnpm payload migrate:create  # Create new migration
pnpm payload migrate         # Run migrations

# Type Generation
pnpm generate:types   # Generate TypeScript types
```

### Database Migrations

**Local Development**: Schema changes auto-sync (push: true)

**Production**:
1. Create migration: `pnpm payload migrate:create`
2. Review SQL in `migrations/` directory
3. Deploy and run: `pnpm payload migrate`

## 🎨 Customization

### Adding New Collections

1. Create collection in `src/collections/YourCollection/`
2. Add to `payload.config.ts`
3. Run `pnpm generate:types`
4. Create migration: `pnpm payload migrate:create`

### UI Customization

- **Colors**: Edit `src/app/(frontend)/globals.css`
- **Components**: Extend `src/components/ui/`
- **Theme**: Modify TailwindCSS config

## 🔐 Security Features

- Environment variables for secrets
- Role-based access control
- CSRF protection
- Secure session management
- SQL injection prevention (via Payload ORM)

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 Notes

- Default port is **3300** (not 3000)
- Admin panel: `/admin`
- API endpoints: `/api/*`
- GraphQL playground: `/api/graphql-playground`

## 🙏 Acknowledgments

- [Payload CMS](https://payloadcms.com/) - Headless CMS
- [Next.js](https://nextjs.org/) - React Framework
- [shadcn/ui](https://ui.shadcn.com/) - UI Components
- [TailwindCSS](https://tailwindcss.com/) - Styling

---

Built with ❤️ using Payload CMS and Next.js
