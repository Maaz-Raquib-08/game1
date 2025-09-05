# Overview

A production-ready full-stack React application for a "dodge and collect" style game. Built with React 18 and Express.js, this is a complete Single Page Application (SPA) featuring a space-themed game with particle effects, real-time gameplay mechanics, and modern UI components. The application includes a p5.js-powered game engine with physics simulation, collision detection, and dynamic visual effects.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: React Router 6 in SPA mode for client-side navigation
- **Styling**: TailwindCSS 3 with custom CSS variables for theming and responsive design
- **Game Engine**: p5.js library for canvas-based game rendering and physics
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **State Management**: React hooks (useState, useEffect, useCallback) for local component state
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Server**: Express.js with TypeScript for API endpoints
- **Development Integration**: Vite dev server with Express middleware for seamless development
- **API Structure**: RESTful endpoints under `/api/` namespace
- **Environment**: Node.js with dotenv for configuration management
- **Static Serving**: Express static middleware for production SPA deployment

## Game System Design
- **Canvas Rendering**: p5.js sketch system with setup/draw loop for game logic
- **Physics**: Custom collision detection between player, debris, and collectible resources
- **Visual Effects**: Multi-layer star fields, particle systems, and gradient backgrounds
- **Game State**: Centralized state management with score, level progression, and lives system
- **Local Storage**: High score persistence using browser localStorage

## Component Architecture
- **Shared Types**: TypeScript interfaces in `/shared` for client-server communication
- **UI Components**: Reusable component library in `/components/ui` with consistent theming
- **Game Components**: Specialized components for game canvas, statistics, and UI overlays
- **Page Structure**: Route-based page components with Index as home/game page

## Development Tools
- **Testing**: Vitest for unit testing with component and utility function coverage
- **Type Checking**: TypeScript with strict configuration for development safety
- **Code Quality**: Prettier for consistent formatting across the codebase
- **Path Mapping**: Absolute imports with `@/` aliases for clean import statements

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Router 6 for SPA functionality
- **Express.js**: Server framework with CORS support for API development
- **TypeScript**: Language and type system for both frontend and backend

## UI and Styling
- **TailwindCSS**: Utility-first CSS framework with PostCSS and Autoprefixer
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Lucide React**: Modern icon library for consistent iconography
- **class-variance-authority**: Type-safe component variant management

## Game Development
- **p5.js**: Creative coding library for canvas-based game rendering and interaction

## Development Tools
- **Vite**: Build tool and development server with React SWC plugin
- **Vitest**: Testing framework compatible with Vite ecosystem
- **@types packages**: TypeScript definitions for Express, CORS, and other libraries

## Form and State Management
- **React Hook Form**: Form state management with validation
- **@hookform/resolvers**: Validation resolvers for form handling
- **Zod**: Schema validation for runtime type checking

## Additional Libraries
- **Sonner**: Toast notification system for user feedback
- **React Query**: Data fetching and caching (TanStack Query)
- **React Three**: 3D graphics capabilities with Fiber and Drei

## Deployment Support
- **gh-pages**: GitHub Pages deployment for static hosting
- **Netlify Functions**: Serverless function support for API endpoints