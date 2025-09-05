# Overview

A retro-style arcade game called "DODGE & COLLECT" built as a full-stack React application. The game features space-themed gameplay where players control a ship to collect resources while avoiding debris, with progressive difficulty levels and score tracking. Built with modern web technologies and optimized for both desktop and mobile (landscape) gameplay.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component development
- **Routing System**: React Router 6 in SPA (Single Page Application) mode with client-side navigation
- **Styling Framework**: TailwindCSS 3 with custom CSS variables for consistent theming and responsive design
- **Game Engine**: p5.js library integrated with React for canvas-based game rendering, physics simulation, and interactive graphics
- **UI Component Library**: Radix UI primitives combined with shadcn/ui components for accessible and consistent interface elements
- **Build System**: Vite for fast development server with hot module replacement and optimized production builds

## Game System Design
- **Canvas Rendering**: p5.js sketch pattern with setup/draw loop architecture for smooth 60fps gameplay
- **Physics Engine**: Custom collision detection system for player ship, debris obstacles, and collectible resources
- **Visual Effects**: Multi-layered star field backgrounds, particle systems for explosions, and gradient visual effects
- **Game State Management**: Centralized state using React hooks (useState, useCallback) for score, lives, level progression, and game over conditions
- **Persistence**: Browser localStorage for high score tracking and game statistics
- **Mobile Optimization**: Landscape orientation enforcement and touch-friendly controls for mobile devices

## Backend Architecture
- **Server Framework**: Express.js with TypeScript for API endpoint handling and static file serving
- **Development Integration**: Express middleware integrated with Vite dev server for seamless full-stack development
- **API Structure**: RESTful endpoints under `/api/` namespace with shared TypeScript interfaces
- **Production Deployment**: Static SPA serving with Express handling React Router fallbacks
- **Environment Configuration**: dotenv for environment variable management

## Component Architecture
- **Shared Types**: TypeScript interfaces in `/shared` directory for client-server type safety
- **UI Components**: Reusable component library in `/components/ui` with consistent design system
- **Game Components**: Specialized React components for game canvas integration, statistics display, and UI overlays
- **Page Structure**: Route-based page components with Index.tsx as the main game page
- **Custom Hooks**: React hooks for mobile detection and toast notifications

## Development Tools & Quality
- **Type System**: TypeScript with strict configuration for development-time error catching
- **Testing Framework**: Vitest for unit testing with component and utility function coverage
- **Code Formatting**: Prettier for consistent code style across the entire codebase
- **Import Management**: Absolute imports with `@/` path aliases for clean import statements
- **Build Optimization**: Separate client and server build configurations with tree shaking

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Router 6 for modern SPA functionality
- **Express.js**: Node.js server framework with CORS middleware for cross-origin support
- **p5.js**: Creative coding library for canvas-based game graphics and physics simulation

## UI & Styling Dependencies
- **TailwindCSS**: Utility-first CSS framework with PostCSS and Autoprefixer for browser compatibility
- **Radix UI**: Headless UI primitives for accessible components (dialogs, tooltips, progress bars, etc.)
- **Lucide React**: Icon library for consistent iconography throughout the application
- **shadcn/ui**: Pre-built component library built on top of Radix UI with TailwindCSS styling

## Development & Build Tools
- **Vite**: Modern build tool with SWC compiler for fast TypeScript transpilation
- **Vitest**: Testing framework with built-in TypeScript support and React Testing Library integration
- **TypeScript**: Static type checking with React JSX support and path mapping configuration

## Utility Libraries
- **Zod**: TypeScript-first schema validation for API data validation and type inference
- **clsx & tailwind-merge**: Utility functions for conditional CSS class merging and TailwindCSS optimization
- **dotenv**: Environment variable loading for configuration management

## Deployment & Hosting
- **gh-pages**: GitHub Pages deployment for static site hosting
- **Serverless Functions**: Netlify Functions support for API endpoints in production environment