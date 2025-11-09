# AI Monopoly - Multiplayer Board Game

## Overview
AI Monopoly is a real-time multiplayer Monopoly game where human players compete against AI opponents powered by various language models (OpenAI, Claude, Gemini, Grok). The project aims to provide an engaging and dynamic board game experience by integrating advanced AI for opponent decision-making. It features a WebSocket-based game engine, a React frontend, and an Express backend managing an in-memory game state. The business vision is to explore the potential of AI in gaming, offering a unique product in the casual gaming market.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend uses React 18 with TypeScript, Vite, and Wouter for routing. UI is built with shadcn/ui on Radix UI primitives, styled with Tailwind CSS, and features a custom theme system supporting light/dark modes. State management primarily uses a WebSocket hook for real-time synchronization, local state for UI, and TanStack Query for API data fetching. The design system combines Material Design and board game aesthetics, featuring a three-column layout for desktop and mobile responsiveness. Player tokens are thematic icons, highlighted for the current player. A 60-second turn timer for human players includes visual countdown and auto-end-turn functionality. Error boundaries provide user-friendly error messages. The visual theme is a complete MONOPOLYAI transformation with cream/felt background and sharp-edged cards using red and green color scheme. All cards across the application use straight edges (borderRadius: '0'), red backgrounds (`bg-aim-red`) with white text and ivory titles in Bebas Neue font, or green backgrounds (`bg-aim-green`) for action cards like "Get Started" and "Start Game". Cards feature inset shadows for depth (boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)'). The MONOPOLYAI logo (MonopolyAIlogo_1761962861710.png) is a horizontal red banner with white text used consistently across all pages (home, lobby, game). Logo navigation across the application is clickable, returning users to the home page, and the exit button in the game navigates to the lobby. A fixed-position room code display with copy-to-clipboard functionality is present. Player tokens are metallic 3D PNG images for human players and AI provider logos for AI opponents, managed by a centralized helper function for consistency. All board spaces are clickable, displaying detailed information in an enhanced PropertyCard panel, replacing hover tooltips. Token selector in lobby displays enlarged token images (96px × 96px in 112px containers) within 180px tall cards, with "Choose Your Game Piece" text in cream color (November 1, 2025).

### Backend Architecture
The backend is an Express.js server in TypeScript, integrating an HTTP server with a WebSocket server for real-time communication. It provides RESTful API endpoints for game creation and initial actions, while WebSockets handle live game updates and turn-based interactions. Game state is managed in-memory using a `MemStorage` class, with no persistent database. AI integration involves routing decisions via `getAIPlayerDecision()` to OpenAI, Claude, Gemini, and Grok, each with unique strategic personalities. AI receives game context to make structured decisions.

### Game Logic Architecture
The game uses a 40-space Monopoly board model, with various property types and color-coded groups. The turn-based flow includes dice rolls, player movement, space-triggered actions (e.g., Go to Jail, Income Tax, Luxury Tax), player decisions (buy, pay rent, pass), and turn progression. AI players automate their turns. Shared TypeScript schemas (`shared/schema.ts`) and Zod for validation ensure data consistency between client and server. Player types differentiate human and AI players, with specific AI types: `ai_openai`, `ai_claude`, `ai_gemini`, `ai_grok`. Game status progresses from `waiting` to `in_progress` to `finished`.

### Data Schema & Validation
Shared types for game state, player state, and property definitions are located in `shared/schema.ts` for type consistency. Zod schemas provide runtime validation. Player attributes include id, name, cash, position, properties, color, and type (human or specific AI). Game status is `waiting`, `in_progress`, or `finished`.

## External Dependencies

**UI Component Libraries**
- @radix-ui/*
- tailwindcss
- class-variance-authority
- lucide-react

**Data & API Layer**
- @tanstack/react-query
- drizzle-orm (configured, but not actively used for persistence)
- drizzle-zod

**Real-time Communication**
- ws (WebSocket library for server)
- Native browser WebSocket API (client)

**AI Services**
- Replit AI Integrations (for OpenAI-compatible API access)

**Build & Development Tools**
- vite
- @vitejs/plugin-react
- tsx
- esbuild
- @replit/vite-plugin-*

**Form & Validation**
- react-hook-form
- @hookform/resolvers
- zod

**Session & Database (Configured for potential future use)**
- connect-pg-simple
- @neondatabase/serverless