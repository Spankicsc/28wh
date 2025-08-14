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

### Current Content
The application now features 6 real news articles extracted from the RSS feed of ConsultorSalud México (https://rss.app/feeds/6cTZVAtgMXrxAy2V.xml):
1. **Dietas saludables y sostenibles**: Study shows dietary changes could prevent 92,000 deaths in Mexico (consultorsalud.com.mx)
2. **Desabasto de medicamentos**: Patients and families march for medicine shortages in public hospitals (consultorsalud.com.mx)
3. **Sistema único de salud**: Mexico advances toward unified health system with CONASABI 2025 agreements (consultorsalud.com.mx)
4. **Plan México farmacéutico**: Historic $12.25 billion peso investment in pharmaceutical industry (consultorsalud.com.mx)
5. **STS Forum 2025**: Mexico will host Science, Technology and Society Forum for Latin America and Caribbean (consultorsalud.com.mx)
6. **Protocolo 1000 Días**: National Medical Care Protocol strengthens preventive health approach (consultorsalud.com.mx)

**Important**: All articles now use verified URLs from consultorsalud.com.mx that return HTTP 200 responses, ensuring authentic source links.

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