# Development Guide

This guide provides technical information for developers working on the Instructor Studio Engine.

## Development Environment Setup

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Git
- Docker (for local Supabase development)
- Supabase CLI
- Google Gemini API key

### Initial Setup

```bash
# Clone the repository
git clone <repository-url>
cd yoga

# Install dependencies
cd frontend
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Start Supabase locally (optional)
supabase start

# Start development server
npm run dev
```

### Environment Variables

Required environment variables in `.env.local`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# AI Configuration
GEMINI_API_KEY=your_gemini_api_key

# Optional: Payment Providers
STRIPE_SECRET_KEY=your_stripe_secret_key
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
```

## Project Architecture

### Frontend Structure

```
frontend/src/
├── app/                    # Next.js App Router
│   ├── (builder)/         # Builder pages (protected)
│   ├── (studio)/          # Public studio pages
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Homepage
├── components/            # React components
│   ├── builder/           # Builder-specific components
│   └── ui/                # Reusable UI components
├── lib/                   # Utilities and configurations
│   ├── ai/                # AI integration
│   ├── api/               # API client functions
│   └── supabase/          # Supabase clients
└── stores/                # Zustand state management
```

### Backend Structure

```
backend/
├── payments/              # Payment integrations
│   ├── stripe/           # Stripe implementation
│   └── paypal/           # PayPal implementation
├── notifications/         # Notification services
│   ├── email/            # Email notifications
│   └── push/             # Push notifications
└── storage/              # File storage
    ├── media/            # Media upload handling
    └── buckets/          # Storage bucket definitions
```

### Database Schema

```
supabase/migrations/
├── 20240924_initial_schema.sql           # Core schema
├── 20250924223928_add_html_css_snapshots.sql  # Snapshot columns
├── 20250924225408_fix_studio_members_policies.sql  # RLS fixes
├── 20250924230011_rls_membership_function.sql      # Helper functions
└── 20250924230634_allow_studio_versions_insert.sql # Insert policies
```

## Key Technologies

### Frontend Stack

- **Next.js 15:** React framework with App Router
- **TypeScript:** Type-safe JavaScript
- **TailwindCSS v4:** Utility-first CSS framework
- **Zustand:** Lightweight state management
- **GrapesJS:** Visual page builder
- **Supabase:** Backend-as-a-Service

### Backend Stack

- **Supabase:** PostgreSQL database, authentication, storage
- **Google Gemini:** AI language model
- **Stripe/PayPal:** Payment processing
- **Daily.co:** Video conferencing (ready for integration)

## Development Workflow

### Database Migrations

```bash
# Create a new migration
supabase migration new migration_name

# Apply migrations to local database
supabase db reset

# Apply migrations to remote database
supabase db push

# Check migration status
supabase migration list
```

### Code Style

- **ESLint:** Code linting with Next.js config
- **Prettier:** Code formatting
- **TypeScript:** Strict type checking
- **Conventional Commits:** Standardized commit messages

### Testing

```bash
# Run unit tests
npm run test

# Run tests with UI
npm run test:ui

# Run Playwright tests
npm run playwright

# Run all tests
npm run test:all
```

## Core Components

### Studio Builder

The visual studio builder is built around GrapesJS:

```typescript
// frontend/src/components/builder/grapes-editor.tsx
export default function GrapesEditor({ html, css, onChange }) {
  // GrapesJS initialization and configuration
  // Event handling for changes
  // Integration with Zustand store
}
```

### State Management

Zustand store for builder state:

```typescript
// frontend/src/stores/builder-store.ts
interface BuilderState {
  studioId: string | null
  html: string
  css: string
  blocks: Record<string, unknown>
  isDirty: boolean
  editor: grapesjs.Editor | null
}
```

### AI Integration

AI commands are processed through the Gemini API:

```typescript
// frontend/src/lib/ai/gemini.ts
export function getGeminiClient() {
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
}
```

## API Development

### Creating API Routes

API routes follow Next.js App Router conventions:

```typescript
// app/api/endpoint/route.ts
export async function GET(request: Request) {
  // Handle GET requests
}

export async function POST(request: Request) {
  // Handle POST requests
}
```

### Authentication

Use Supabase server client for authentication:

```typescript
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  
  // Authenticated logic
}
```

### Error Handling

Consistent error responses:

```typescript
try {
  // API logic
} catch (error) {
  console.error('API Error:', error)
  return NextResponse.json(
    { error: 'Internal server error' }, 
    { status: 500 }
  )
}
```

## Database Development

### Row Level Security (RLS)

All tables have RLS enabled with appropriate policies:

```sql
-- Example RLS policy
CREATE POLICY "studios are viewable by owner" ON public.studios
  FOR SELECT USING (owner_id = auth.uid());
```

### Migrations

Migrations should be idempotent:

```sql
-- Good: Idempotent migration
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE ...) THEN
    CREATE POLICY "policy_name" ON table_name ...;
  END IF;
END $$;
```

### Helper Functions

Use helper functions for complex RLS logic:

```sql
-- Example helper function
CREATE OR REPLACE FUNCTION public.is_studio_collaborator(studio_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.studio_members sm
    WHERE sm.studio_id = $1 AND sm.user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## AI Development

### Prompt Engineering

AI prompts are structured for consistent responses:

```typescript
// frontend/src/lib/ai/prompts.ts
export function buildPrompt({ userPrompt, context }) {
  return `
    You are a studio builder assistant. 
    User request: ${userPrompt}
    Context: ${JSON.stringify(context)}
    
    Respond with JSON containing:
    - plan: Description of what you'll do
    - mutations: Array of changes to make
  `
}
```

### Response Parsing

AI responses are validated with Zod:

```typescript
const mutationSchema = z.object({
  plan: z.string(),
  mutations: z.array(z.object({
    type: z.enum(['add', 'update', 'remove', 'reorder']),
    blockId: z.string(),
    block: z.any().optional()
  }))
})
```

## Testing

### Unit Tests

Test individual functions and components:

```typescript
// __tests__/builder-store.test.ts
import { renderHook, act } from '@testing-library/react'
import { useBuilderStore } from '@/stores/builder-store'

test('should update HTML content', () => {
  const { result } = renderHook(() => useBuilderStore())
  
  act(() => {
    result.current.setOutput('<div>Test</div>', '')
  })
  
  expect(result.current.html).toBe('<div>Test</div>')
})
```

### Integration Tests

Test API endpoints:

```typescript
// __tests__/api/studios.test.ts
import { createMocks } from 'node-mocks-http'
import handler from '@/app/api/studios/route'

test('should return studios list', async () => {
  const { req, res } = createMocks({
    method: 'GET'
  })
  
  await handler(req, res)
  
  expect(res._getStatusCode()).toBe(200)
})
```

### E2E Tests

Test complete user flows:

```typescript
// tests/studio-builder.spec.ts
import { test, expect } from '@playwright/test'

test('should create and publish studio', async ({ page }) => {
  await page.goto('/studio-builder')
  await page.fill('[data-testid="studio-title"]', 'Test Studio')
  await page.click('[data-testid="publish-button"]')
  await expect(page.locator('.success-message')).toBeVisible()
})
```

## Performance Optimization

### Bundle Optimization

- **Code Splitting:** Dynamic imports for large components
- **Tree Shaking:** Remove unused code
- **Image Optimization:** Next.js Image component
- **Lazy Loading:** Load components on demand

### Database Optimization

- **Indexes:** Add indexes for frequently queried columns
- **Query Optimization:** Use efficient queries
- **Connection Pooling:** Supabase handles this automatically
- **Caching:** Implement appropriate caching strategies

### AI Optimization

- **Prompt Caching:** Cache similar prompts
- **Response Streaming:** Stream large responses
- **Rate Limiting:** Implement rate limits
- **Error Handling:** Graceful degradation

## Deployment

### Vercel Deployment

1. Connect GitHub repository to Vercel
2. Set environment variables
3. Configure build settings
4. Deploy automatically on push

### Environment Configuration

```bash
# Production environment variables
NEXT_PUBLIC_SUPABASE_URL=your_production_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_key
SUPABASE_URL=your_production_url
SUPABASE_SERVICE_ROLE_KEY=your_production_key
GEMINI_API_KEY=your_gemini_key
```

### Database Deployment

```bash
# Apply migrations to production
supabase db push --project-ref your_project_ref

# Verify deployment
supabase db diff --project-ref your_project_ref
```

## Debugging

### Common Issues

#### RLS Policy Errors
```sql
-- Check policy existence
SELECT * FROM pg_policies WHERE tablename = 'table_name';

-- Test policy logic
SELECT auth.uid(); -- Check current user
```

#### AI Command Failures
```typescript
// Debug AI responses
console.log('AI Response:', response.response.text())
console.log('Parsed Result:', result)
```

#### GrapesJS Issues
```typescript
// Debug editor state
console.log('Editor HTML:', editor.getHtml())
console.log('Editor CSS:', editor.getCss())
console.log('Editor Components:', editor.getComponents())
```

### Logging

Use structured logging:

```typescript
// lib/logger.ts
export function logError(error: Error, context: Record<string, unknown>) {
  console.error('Error:', {
    message: error.message,
    stack: error.stack,
    context
  })
}
```

## Contributing

### Code Review Process

1. Create feature branch
2. Write tests for new functionality
3. Update documentation
4. Submit pull request
5. Address review feedback
6. Merge after approval

### Commit Convention

Use conventional commits:

```
feat: add undo/redo functionality
fix: resolve RLS policy recursion
docs: update API reference
test: add builder store tests
```

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] E2E tests pass

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
```

## Security

### Authentication

- Use Supabase Auth for all authentication
- Implement proper session management
- Validate user permissions on all operations

### Data Protection

- Enable RLS on all tables
- Validate all inputs
- Sanitize user-generated content
- Use HTTPS in production

### API Security

- Rate limiting on all endpoints
- Input validation with Zod
- Error handling without information leakage
- CORS configuration

---

For more information, see the [API Reference](API_REFERENCE.md) or [User Guide](USER_GUIDE.md).
