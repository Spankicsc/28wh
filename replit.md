# 28WH News - Magazine Application

## Overview

28WH News is a modern digital magazine application built as a full-stack web platform targeting women's content. The application features a magazine-style interface with articles, user authentication via Replit Auth, and a content management system. It's designed as a single-page application with server-side rendering capabilities and focuses on delivering engaging content through a polished, magazine-inspired user interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with conditional rendering based on authentication state
- **UI Components**: Shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Styling**: Tailwind CSS with custom magazine-themed color palette and typography using Inter and Open Sans fonts

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless connection
- **Authentication**: Replit OpenID Connect integration with session-based authentication
- **API Design**: RESTful API endpoints with JSON responses and proper error handling

### Database Schema
The application uses three main tables:
- **Sessions**: Mandatory table for Replit Auth session storage with JSON session data
- **Users**: User profiles with email, names, and profile images linked to Replit Auth
- **Articles**: Content storage with title, summary, content, images, categories, publication status, engagement metrics (views, likes), and source URLs for original news sources

### Authentication & Authorization
- **Provider**: Replit OpenID Connect with automatic user provisioning
- **Session Management**: Server-side sessions stored in PostgreSQL with 7-day TTL
- **Access Control**: Protected routes require authentication, with automatic redirects for unauthorized access
- **User Management**: Automatic user creation/update on login with profile synchronization

### Content Management
- **Article System**: Full CRUD operations for articles with rich content support
- **Categories**: Flexible categorization system for content organization
- **Publishing Workflow**: Draft and published states with controlled visibility
- **Engagement Tracking**: View counts and like functionality with real-time updates
- **Source Attribution**: All articles include links to original sources for transparency and credibility

### Recent Changes (August 2025)

**NEW: GPT-Powered News Search System**:
- Implemented intelligent GPT-4o integration for targeted news discovery
- Specialized search for women's achievements in health and pharmaceutical industry
- Geographic focus: Mexico, Latinoamérica, and global stories
- Source credibility verification with trusted domain validation
- English to Spanish content translation capabilities
- Finds ~15 high-quality, relevant articles per search
- New API endpoint: `/api/search-empowerment-news`
- Admin interface enhanced with "Búsqueda GPT" button

**Enhanced Admin Interface**:
- Side-by-side comparison: GPT Search vs RSS Feed
- Purple-themed GPT search button with loading states
- Informational card explaining the difference between search methods
- Improved user experience with clear recommendations

### Current Content
The application features real news articles from both GPT-powered intelligent search and traditional RSS feeds:

**RSS Feed Integration**:
- Primary RSS feed: https://rss.app/feeds/v1.1/_LnEf3dnl0Lsp33YH.json
- Automatic article extraction and processing with image verification
- System users created for media attribution: "ConsultorSalud México" and "Google News México"
- Foreign key constraints resolved with proper author ID mapping

**Content Sources**:
- Health industry news from ConsultorSalud México
- Women empowerment and industry news from various Mexican sources
- Pharmaceutical industry developments and policy changes
- Science, technology and healthcare innovation articles

**Content Features**:
- Dynamic RSS feed processing with fallback content
- All articles ordered by publication date (newest first) with authentic timestamps
- Dynamic media source display based on article source
- Verified source URLs ensuring authentic links to original content
- Comprehensive coverage: health industry + women empowerment + pharmaceutical industry
- Automatic duplicate removal and content categorization

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, TypeScript for type safety
- **Build Tools**: Vite for development and production builds with HMR support
- **Database**: Neon PostgreSQL serverless with connection pooling

### UI and Styling
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Styling**: Tailwind CSS with PostCSS for utility-first styling
- **Icons**: Lucide React for consistent iconography
- **Fonts**: Google Fonts integration (Inter, Open Sans) for typography

### Authentication Services
- **Replit Auth**: OpenID Connect provider for user authentication
- **Session Storage**: connect-pg-simple for PostgreSQL session storage
- **Security**: Passport.js for authentication middleware

### Development Tools
- **Type Safety**: TypeScript with strict configuration and path mapping
- **Code Quality**: ESBuild for production bundling and optimization
- **Development**: Replit-specific plugins for enhanced development experience

### Data Management
- **ORM**: Drizzle ORM with Zod schema validation for type-safe database operations
- **Validation**: Zod for runtime type checking and API request validation
- **Caching**: TanStack Query for intelligent data fetching and caching strategies