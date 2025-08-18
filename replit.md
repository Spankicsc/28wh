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

**NEW: Comprehensive Multi-RSS Feed System**:
- Implemented multi-RSS processor supporting 27 specialized feeds across 6 categories
- Support for RSS XML, Atom XML, and JSON feed formats
- Intelligent categorization system mapping feeds to content categories
- New feed categories: Instituciones y Regulación, Industria y Empresas, Ciencia y Salud Femenina, Políticas Públicas y Programas, Comunidad y Premiaciones 28WH, Campañas de Marketing Farma
- Comprehensive source mapping for WHO, PAHO, Government of Mexico, UN Women, FiercePharma, Roche, Sanofi, Nature, Science Daily, PMFarma, InformaBTL
- Automatic duplicate removal and content verification
- Batch processing with rate limiting to respect source server limits
- New API endpoint: `/api/extract-comprehensive-rss`
- System users created for all new RSS sources

**UPDATED: GPT-Powered News Search System**:
- Intelligent GPT-4o integration for targeted news discovery
- Specialized search for women's achievements in health and pharmaceutical industry
- Geographic focus: Mexico, Latinoamérica, and global stories
- Source credibility verification with trusted domain validation
- English to Spanish content translation capabilities
- Finds ~15 high-quality, relevant articles per search
- API endpoint: `/api/search-empowerment-news`

**NEW: Article Pinning System**:
- Pin any published article to the 4th position on homepage
- Strategic positioning: visible but not overly prominent
- Visual indicators in admin panel showing pinned status
- One-click pin/unpin functionality for published articles
- Automatic homepage reordering with pinned articles in designated positions
- Database schema includes pinnedPosition field for flexible positioning

**NEW: Intelligent Image Analysis System**:
- DOM-based image analysis for identifying main article images
- Distinguishes between decorative and relevant images
- Scores images based on size, position, alt text, and context
- Automatic image URL improvement using content analysis
- Metadata extraction from URLs and HTML structure
- Integrated with RSS processing for better image selection

**NEW: Analytics Dashboard**:
- Comprehensive metrics tracking for articles, views, likes, and engagement
- Category performance analysis with visual charts
- Source performance monitoring
- Time-series engagement trends
- Top-performing articles ranking
- Real-time dashboard with 5-minute refresh intervals
- API endpoints: `/api/analytics/dashboard`, `/api/analytics/engagement-trends`

**NEW: Intelligent Tagging System**:
- 10 predefined content tags with intelligent auto-assignment
- Keyword-based tagging rules for automatic categorization
- Tag popularity tracking and statistics
- Category-specific tag suggestions
- Article search by tag combinations
- Auto-tagging API with content analysis
- Visual tag management interface with color coding
- API endpoints: `/api/tags/*`, `/api/articles/auto-tag/*`, `/api/articles/search-by-tags`

**NEW: System Monitoring Service**:
- Real-time RSS source health monitoring
- Automatic source availability checks every 30 minutes
- Failed source detection and alerting
- Response time tracking and performance metrics
- System health status (healthy/degraded/critical)
- Backup source strategies for failed feeds
- Cache service monitoring and statistics
- API endpoints: `/api/monitoring/*`

**NEW: Intelligent Cache System**:
- 5-minute TTL cache for RSS feed processing
- Automatic cache invalidation and cleanup
- Cache statistics and performance monitoring
- Configurable cache durations per service
- Memory-based caching with expiration handling

**Enhanced Admin Interface**:
- Side-by-side comparison: GPT Search vs RSS Feed vs Comprehensive RSS
- Purple-themed GPT search button with loading states
- Blue-themed Comprehensive RSS button with specialized 27-feed processing
- Informational card explaining all three extraction methods
- Pin/unpin buttons for strategic article positioning
- Visual status indicators for pinned articles
- Navigation menu linking to Analytics, Tags, and Monitoring dashboards
- Improved user experience with clear recommendations

**REMOVED: Advanced Reading Module** (August 2025):
- Interactive Learning Corner, Engagement Badges, Reading Difficulty Indicator, Personalized Content Flow, and Text-to-Speech functionality were removed per user request
- Focus remains on core multilingual news aggregation and content management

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