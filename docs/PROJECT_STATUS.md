# Instructor Studio Engine — Project Status

_Last updated: September 24, 2025_

## 1. Architecture & Infrastructure
- **Framework:** Next.js App Router (TypeScript, TailwindCSS v4).
- **State:** Zustand store for builder workspace (HTML/CSS/blocks + GrapesJS editor ref).
- **Authentication / Data:** Supabase (auth, Postgres, storage) with server/client `@supabase/ssr` clients.
- **AI Assistant:** Google Gemini 1.5 Flash via `@google/generative-ai` with prompt templates that return strict JSON (`plan` + `mutations`).
- **Visual Builder:** GrapesJS integration for drag-and-drop studio design.

## 2. Supabase Schema & Migration History
- **Initial Migration (`20240924_initial_schema.sql`):**
  - Handles profiles, studios, studio_versions, classes, bookings, materials, notifications, etc.
  - Updated to be idempotent (all triggers & RLS policies wrapped in `DO $$` guards).
- **Snapshot Migration (`20250924223928_add_html_css_snapshots.sql`):**
  - Adds `html_snapshot` & `css_snapshot` to `studio_versions`.
  - Applied manually via `psql`; recorded in `supabase_migrations.schema_migrations` with version `20250924223928`.
- **RLS Fix Migration (`20250924225408_fix_studio_members_policies.sql`):**
  - Fixed infinite recursion in `studio_members` RLS policies.
- **Membership Function Migration (`20250924230011_rls_membership_function.sql`):**
  - Added `is_studio_collaborator()` helper function and refactored RLS policies.
- **Insert Policy Migration (`20250924230634_allow_studio_versions_insert.sql`):**
  - Added RLS policy allowing collaborators to insert new studio versions.

## 3. Builder Functionality
- **Load & Sync:**
  - `studio-builder/page.tsx` fetches latest `studio_versions` snapshot from Supabase and injects into GrapesJS.
  - Zustand store manages HTML/CSS/blocks + dirty state; GrapesJS change events update store.
- **AI Commands:**
  - `/api/builder/commands` builds prompt context, calls Gemini, parses JSON, and returns `plan`/`mutations`.
  - Mutations auto-apply through GrapesJS (add/update/remove components) and update local block map.
  - After applying, HTML/CSS/blocks snapshot saved via `saveStudioSnapshot()` (Supabase insert).
- **Publish Flow:**
  - `/api/studios/[slug]/publish` validates payload, writes new `studio_versions` row with snapshots & blocks, updates `studios.published_version`.
  - Client publish button syncs state post-success.

## 4. API Endpoints

### Studio Management
- `GET /api/studios` - List all studios (public or user's own)
- `POST /api/studios` - Create new studio
- `GET /api/studios/[slug]` - Get studio by slug with versions
- `POST /api/studios/[slug]/publish` - Publish studio version

### AI Builder
- `POST /api/builder/commands` - Process AI commands for studio builder

## 5. Database Schema

### Core Tables
- **profiles** - User profiles with bio, specialties, certifications
- **studios** - Studio instances with metadata and publishing status
- **studio_versions** - Version history with HTML/CSS snapshots and blocks
- **classes** - Class definitions with scheduling and pricing
- **class_occurrences** - Individual class instances
- **class_bookings** - Student bookings with payment status
- **materials** - Media files and resources
- **studio_members** - Studio collaboration and permissions
- **ai_action_logs** - AI command history for undo/redo
- **notifications** - User notifications system

### Key Features
- Row Level Security (RLS) enabled on all tables
- Automatic timestamp triggers (`moddatetime`)
- UUID primary keys with proper foreign key relationships
- JSONB fields for flexible metadata storage

## 6. Components & UI

### Builder Components
- **GrapesEditor** (`frontend/src/components/builder/grapes-editor.tsx`) - Main visual editor wrapper
- **StudioBuilderClient** - Client-side builder orchestration
- **SectionCard** - Reusable UI card component

### State Management
- **BuilderStore** (Zustand) - Manages editor state, HTML/CSS, blocks, and dirty state
- **Supabase Clients** - Browser and server-side data access

## 7. Seed & Demo Data
- `scripts/seed.js` (ESM) populates:
  - Instructor profile (Maya Reyes), FlowState studio & members.
  - Classes, materials, occurrences, and initial layout version.
  - Requires env vars: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## 8. Current Status ✅
- **Supabase CLI:** Fully functional, all migrations applied successfully
- **RLS Policies:** Fixed infinite recursion issues, all policies working correctly
- **AI Builder:** Functional with Gemini integration, auto-save working
- **Studio Publishing:** Working with proper version management
- **Database Schema:** Complete with all required tables and relationships

## 9. Outstanding Issues / Risks
- **Mutation coverage:** Current auto-apply handles basic HTML snippets; complex block structures, styles, or nested content need richer handling.
- **Undo/Redo:** Not implemented. Consider storing pre-mutation snapshots or using Supabase `ai_action_logs` for rollback.
- **Error handling:** Need better error boundaries and user feedback for AI command failures.

## 10. Recommended Next Steps
1. **Enhanced AI Mutations:**
   - Support style updates, metadata merges, block reordering.
   - Introduce stable component IDs for deterministic updates.
2. **Versioning UX:** Add version history UI, diff viewing, and revert capability using `studio_versions` snapshots.
3. **Testing:** Write Playwright/Vitest coverage for builder auto-save & publish flows; mock Gemini responses for deterministic tests.
4. **User Experience:**
   - Add loading states and better error handling
   - Implement undo/redo functionality
   - Add keyboard shortcuts for common actions
5. **Performance:**
   - Optimize GrapesJS bundle size
   - Implement lazy loading for large studios
   - Add caching for frequently accessed data

## 11. Quick Reference
- **Builder Store:** `frontend/src/stores/builder-store.ts`
- **Gemini Prompt Template:** `frontend/src/lib/ai/prompts.ts`
- **AI Command API:** `frontend/src/app/api/builder/commands/route.ts`
- **Studio Publish API:** `frontend/src/app/api/studios/[slug]/publish/route.ts`
- **Supabase Queries:** `frontend/src/lib/api/studios.ts`
- **Migrations:** `supabase/migrations/`
- **Environment Setup:** `.env.local` with Supabase and Gemini API keys

## 12. Development Commands
```bash
# Start development server
npm run dev

# Run database migrations
supabase db push

# Seed database with demo data
node scripts/seed.js

# Run tests
npm run test
```

---
This document is meant to onboard the next contributor quickly. Update after major schema or feature changes.
