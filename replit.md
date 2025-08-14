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
- **Articles**: Content storage with title, summary, content, images, categories, publication status, and engagement metrics (views, likes)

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