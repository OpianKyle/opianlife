# LifeGuard Pro - Full-Stack E-commerce Platform

## Overview

LifeGuard Pro is a comprehensive full-stack e-commerce platform that sells lifestyle protection products through monthly subscriptions and done-for-you digital products via one-time payments. The application features both public marketing pages and authenticated dashboards for customers and administrators.

The platform is built with a modern tech stack featuring React with TypeScript on the frontend, Express.js on the backend, PostgreSQL with Drizzle ORM for data persistence, and Stripe for payment processing. The application follows a clean, modern design philosophy inspired by minimal styling principles.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, modern UI components
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Authentication**: Context-based auth provider with JWT token management
- **Payment Integration**: Stripe React components for checkout and subscription flows

### Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Database ORM**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Database Connection**: Neon serverless PostgreSQL with connection pooling
- **API Design**: RESTful API with middleware for authentication and request logging
- **File Structure**: Modular architecture with separate route handlers, storage layer, and database configuration

### Database Design
- **Users**: Stores customer and admin accounts with role-based access control
- **Lifestyle Products**: Monthly subscription products with features, pricing, and activation points
- **Digital Products**: One-time purchase downloadable products with file storage references
- **Subscriptions**: Manages active lifestyle product subscriptions linked to Stripe
- **Purchases**: Tracks one-time digital product purchases
- **Transactions**: Complete transaction history for both subscription and one-time payments

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication stored in localStorage
- **Role-Based Access**: Customer and admin roles with different dashboard access
- **Protected Routes**: Middleware-based route protection for authenticated endpoints
- **Password Security**: bcrypt hashing for secure password storage

### Payment Processing
- **Stripe Integration**: Full Stripe integration for both subscriptions and one-time payments
- **Subscription Management**: Automated recurring billing for lifestyle products
- **One-time Payments**: Secure checkout flow for digital product purchases
- **Customer Portal**: Stripe customer portal integration for subscription management

### File Management
- **Digital Products**: File storage system for downloadable ZIP files and product images
- **Secure Downloads**: Protected file access for purchased digital products
- **Image Hosting**: Product image storage and delivery system

## External Dependencies

### Payment Services
- **Stripe**: Complete payment processing platform handling subscriptions, one-time payments, and customer management
- **Stripe Elements**: Secure payment form components for checkout flows

### Database & Hosting
- **Neon Database**: Serverless PostgreSQL database with automatic scaling
- **Replit Hosting**: Development and potential production hosting platform

### UI & Styling
- **shadcn/ui**: Comprehensive React component library built on Radix UI primitives
- **Radix UI**: Headless UI components for accessibility and customization
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Lucide Icons**: Consistent icon system throughout the application

### Development Tools
- **Vite**: Fast build tool and development server with hot module replacement
- **TypeScript**: Type safety across the entire application stack
- **Drizzle Kit**: Database migration and schema management tools
- **ESBuild**: Fast JavaScript bundler for production builds

### Form & Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: TypeScript-first schema validation for forms and API data
- **Hookform Resolvers**: Integration between React Hook Form and Zod validation

The architecture emphasizes type safety, performance, and developer experience while maintaining a clean separation between frontend and backend concerns. The system is designed to scale with user growth and supports both B2C subscription models and digital product sales.