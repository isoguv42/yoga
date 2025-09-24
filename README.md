# Instructor Studio Engine

A modular, drag-and-drop online studio builder for yoga and pilates instructors. Build beautiful, functional studio websites with AI-powered editing, class booking, video integration, and community features.

## 🚀 Features

### Visual Studio Builder
- **Drag-and-drop interface** powered by GrapesJS
- **AI-powered editing** with Google Gemini integration
- **Real-time preview** of studio layouts
- **Version control** with automatic snapshots
- **Responsive design** for all devices

### Class Management
- **Live and on-demand classes** with video integration
- **Recurring class scheduling** with timezone support
- **Capacity management** and booking system
- **Material sharing** (PDFs, videos, images)
- **Payment integration** (Stripe, PayPal)

### Community Features
- **Student profiles** and progress tracking
- **Studio collaboration** with role-based permissions
- **Notification system** for updates and reminders
- **Analytics dashboard** for class performance

## 🛠 Tech Stack

- **Frontend:** Next.js 15, TypeScript, TailwindCSS v4
- **Backend:** Supabase (PostgreSQL, Auth, Storage)
- **AI:** Google Gemini 1.5 Flash
- **State Management:** Zustand
- **Visual Builder:** GrapesJS
- **Payments:** Stripe, PayPal
- **Video:** Daily.co integration ready

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Google Gemini API key
- Docker (for local Supabase development)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd yoga
cd frontend
npm install
```

### 2. Environment Setup

Create `.env.local` in the `frontend` directory:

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

### 3. Database Setup

```bash
# Login to Supabase CLI
supabase login --token your_personal_access_token

# Link to your project
supabase link --project-ref your_project_ref

# Apply migrations
supabase db push

# Seed with demo data
node scripts/seed.js
```

### 4. Start Development

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📁 Project Structure

```
yoga/
├── frontend/                 # Next.js application
│   ├── src/
│   │   ├── app/             # App Router pages and API routes
│   │   ├── components/      # React components
│   │   ├── lib/            # Utilities and configurations
│   │   └── stores/         # Zustand state management
│   ├── scripts/            # Database seeding scripts
│   └── package.json
├── supabase/               # Database migrations and config
│   ├── migrations/         # SQL migration files
│   └── config.toml        # Supabase CLI configuration
├── backend/               # Backend services (payments, notifications)
└── docs/                 # Project documentation
```

## 🎨 Studio Builder Usage

### Basic Workflow

1. **Create Studio:** Navigate to `/studio-builder`
2. **Design Layout:** Use drag-and-drop interface to build your studio
3. **AI Assistance:** Type natural language commands to modify your design
4. **Auto-save:** Changes are automatically saved as versions
5. **Publish:** Make your studio live for students

### AI Commands Examples

- "Add a hero section with a yoga pose image"
- "Change the color scheme to earth tones"
- "Add a class schedule section"
- "Make the header more prominent"
- "Add a testimonials section"

## 🔧 API Reference

### Studio Management

#### Get Studios
```http
GET /api/studios
GET /api/studios?scope=mine
```

#### Get Studio by Slug
```http
GET /api/studios/{slug}
```

#### Publish Studio Version
```http
POST /api/studios/{slug}/publish
Content-Type: application/json

{
  "html": "<div>...</div>",
  "css": ".class { ... }",
  "blocks": { ... }
}
```

### AI Builder Commands

#### Process AI Command
```http
POST /api/builder/commands
Content-Type: application/json

{
  "studioId": "uuid",
  "prompt": "Add a hero section",
  "context": { ... }
}
```

## 🗄 Database Schema

### Core Tables

- **profiles** - User profiles and instructor information
- **studios** - Studio instances with metadata
- **studio_versions** - Version history with HTML/CSS snapshots
- **classes** - Class definitions and scheduling
- **class_occurrences** - Individual class instances
- **class_bookings** - Student bookings and payments
- **materials** - Media files and resources
- **studio_members** - Studio collaboration and permissions
- **ai_action_logs** - AI command history for undo/redo
- **notifications** - User notification system

### Key Features

- **Row Level Security (RLS)** enabled on all tables
- **Automatic timestamps** with `moddatetime` triggers
- **UUID primary keys** with proper foreign key relationships
- **JSONB fields** for flexible metadata storage

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests with UI
npm run test:ui

# Run Playwright tests
npm run playwright
```

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🔒 Security

- **Row Level Security (RLS)** on all database tables
- **Authentication** handled by Supabase Auth
- **API routes** protected with user authentication
- **Environment variables** for sensitive configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

#### Supabase CLI Connection Issues
```bash
# Check connection
supabase status

# Reset connection
supabase db reset
```

#### RLS Policy Errors
```bash
# Check policies
supabase db diff

# Apply fixes
supabase db push
```

#### AI Command Failures
- Verify `GEMINI_API_KEY` is set correctly
- Check API quota limits
- Review command format in `/api/builder/commands`

### Getting Help

- Check the [documentation](docs/)
- Review [project status](docs/PROJECT_STATUS.md)
- Open an issue for bugs or feature requests

## 🎯 Roadmap

- [ ] Enhanced AI mutations with style updates
- [ ] Version history UI with diff viewing
- [ ] Undo/redo functionality
- [ ] Advanced class scheduling
- [ ] Video streaming integration
- [ ] Mobile app companion
- [ ] Advanced analytics dashboard
- [ ] Multi-language support

---

Built with ❤️ for yoga and pilates instructors worldwide.
