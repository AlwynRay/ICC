# ICC Coaching Classes - PRD

## Original Problem Statement
Build an official webpage for ICC (Indian Coaching Classes) - a complete digital domination system for a coaching brand including landing page, AI tools, and admin dashboard.

## Architecture
- **Backend**: FastAPI + MongoDB + Emergent LLM (OpenAI gpt-4o-mini)
- **Frontend**: React + Tailwind CSS + Shadcn UI + Framer Motion
- **Auth**: JWT-based admin authentication

## User Personas
1. **Parents/Students** (public) - Browse courses, read testimonials, submit inquiries, use AI tools
2. **Admin/Staff** (authenticated) - Manage inquiries, generate marketing content

## What's Been Implemented (April 2026)
### Public Website
- High-conversion landing page with hero, urgency marquee, stats, pain-solution, features, courses, testimonials, contact form
- WhatsApp CTA buttons (hero, nav, course cards, floating, contact section)
- AI Study Assistant chatbot with session persistence
- Notes Generator with subject/chapter/grade/board selection
- Test Paper Generator with difficulty levels
- Responsive design with Outfit/Manrope fonts

### Admin Dashboard
- JWT login (admin@icc.com / ICC@admin2025)
- Stats overview (inquiries, chats, content generated)
- Content Generator (WhatsApp messages, Reel scripts, Ad copies)
- Inquiries management
- Content history

### Backend APIs
- Auth: login, verify
- Public: courses, testimonials, results, inquiries
- AI: chat, notes/generate, test-paper/generate
- Admin: stats, content/generate, content/history

## Prioritized Backlog
### P0 (Critical)
- None remaining

### P1 (High)
- Student registration/login system
- Attendance tracking
- Fee management
- Performance tracking dashboard

### P2 (Medium)
- WhatsApp Business API integration for automated messaging
- Push notifications
- Result upload and display
- Course schedule/timetable
- Blog/resource section
- SEO optimization

## Next Tasks
1. Add student login + personal dashboard
2. Implement attendance & fee tracking
3. Add course schedule/timetable feature
4. WhatsApp Business API for automated follow-ups
