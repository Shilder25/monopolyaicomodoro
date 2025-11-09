# Monopoly Multiplayer Game - Design Guidelines

## Design Approach

**Hybrid Approach: Game-Focused Interface**
Drawing inspiration from successful online board game platforms (Board Game Arena, Tabletopia) while maintaining Material Design principles for UI components. This creates a clean, functional gaming environment with clear information hierarchy and intuitive controls.

**Core Principle**: Clarity over decoration - every visual element serves the gameplay experience.

---

## Layout System

### Spacing Primitives
Use Tailwind units: **2, 3, 4, 6, 8, 12** for consistency
- Tight spacing: `p-2, gap-2` (component internals)
- Standard spacing: `p-4, gap-4` (between elements)
- Section spacing: `p-6, p-8` (major sections)
- Large gaps: `gap-12` (board-to-panels separation)

### Grid Structure
**Three-Column Layout** (desktop):
- Left Sidebar (20%): Player list, turn indicator, game controls
- Center (60%): Game board, primary interaction area
- Right Sidebar (20%): Property cards, event log, chat

**Mobile**: Stack vertically - Board → Controls → Info Panels

---

## Typography

### Font Families
- **Primary**: 'Inter' (UI text, clean and readable)
- **Display**: 'Poppins' (headings, player names, bold statements)
- **Monospace**: 'JetBrains Mono' (cash values, dice numbers, property prices)

### Type Scale
- **Hero/Board Title**: text-4xl to text-5xl, font-bold (Poppins)
- **Section Headers**: text-2xl, font-semibold (Poppins)
- **Player Names**: text-lg, font-medium (Poppins)
- **Body/Property Info**: text-base, font-normal (Inter)
- **Cash Values**: text-lg, font-mono, font-bold (JetBrains Mono)
- **Small Labels**: text-sm, font-medium (Inter)
- **Micro Text**: text-xs (utility info, timestamps)

---

## Component Library

### Core Game Components

**Game Board**
- Central focus, maximum 70% viewport height
- Square grid layout with rounded corners (rounded-lg)
- Each property cell: distinct borders, hover states
- Property color bands at edges (matching Monopoly color groups)
- Player tokens: circular avatars with player colors
- Smooth CSS animations for token movement (300ms ease-in-out)

**Dice Display**
- Large clickable area (min-h-24, min-w-24)
- 3D-style dice faces using CSS transforms
- Roll animation: rotation + scale effect
- Result display: oversized numbers (text-6xl) in monospace font

**Property Cards**
- Card-based design (shadow-lg, rounded-xl)
- Header with property color stripe (h-4)
- Property name, price, rent structure in clear hierarchy
- Owner indicator badge
- Action buttons (Buy/Sell) with clear states

**Player Panel**
- Vertical list of player cards
- Each card shows: Avatar, Name, Cash, Property count
- Active player: highlighted border (border-4), subtle pulse animation
- Turn indicator: glowing effect or icon
- Status badges: In Jail, Bankrupt, AI Player

**Control Panel**
- Fixed position buttons for core actions
- Primary: Roll Dice (large, prominent)
- Secondary: Buy Property, Pay Rent, End Turn
- Tertiary: Manage Properties, Settings, Give Up
- All buttons use consistent sizing (h-12 minimum)

**Event Log**
- Scrollable feed (max-h-96)
- Chronological event cards
- Color-coded by event type (purchase, payment, jail, etc.)
- Timestamps in small text
- Auto-scroll to latest

**Chat Interface** (if included)
- Collapsible panel
- Message bubbles with player colors
- Input field with send button
- Compact design to not distract from gameplay

### Navigation
**Top Bar**
- Game title/logo (left)
- Turn counter (center)
- Settings/Menu (right)
- Minimal height (h-16) to maximize board space

**Lobby/Waiting Room**
- Centered card layout (max-w-4xl)
- Player slots grid (grid-cols-2 lg:grid-cols-4)
- Join code display (prominent, large text)
- Start button (disabled until ready)
- AI player toggle switches

### Forms & Inputs
- Text inputs: border-2, rounded-lg, focus:ring-2
- Buttons: rounded-lg, px-6, py-3, font-medium
- Toggle switches for AI players
- Number spinners for property management
- All interactive elements: clear hover and active states

### Data Display
**Property Ownership Grid**
- Visual grid showing all 40 spaces
- Color-coded by owner
- Quick-glance overview
- Clickable for details

**Player Statistics Cards**
- Net worth calculation
- Properties owned (grouped by color)
- Cash in hand (large, prominent)
- Get Out of Jail cards count

### Overlays & Modals
- Semi-transparent backdrop (bg-black/50)
- Centered modal cards (max-w-2xl)
- Clear close buttons (top-right)
- Action modals: Property purchase, Rent payment, Jail options
- Confirmation dialogs: Give up, End game

---

## Animations

**Minimal, Purposeful Animations Only:**
- Token movement: Smooth translation along board path (500ms)
- Dice roll: 3D rotation effect (600ms)
- Card reveals: Slide-in from edge (300ms)
- Turn indicator: Subtle pulse (2s infinite)
- Button presses: Scale down on active (100ms)
- Property purchase: Quick flash/highlight (400ms)

**No unnecessary decorative animations** - maintain focus on gameplay.

---

## Images

### Hero/Welcome Screen
**Large Hero Image** (full viewport background):
- Classic Monopoly board texture or stylized city skyline
- Gradient overlay (dark at bottom for text readability)
- Central logo and "Start Game" CTA
- Image description: "Isometric view of a vibrant Monopoly board with colorful properties, dice, and player tokens arranged artistically"

### Game Board
**Board Texture**:
- Light parchment/paper texture background for the board itself
- Subtle grain for authenticity
- Image description: "Classic Monopoly board layout with all 40 spaces clearly visible, high-quality scan or recreation"

### Property Illustrations
**Optional small icons** for special spaces:
- GO space: Arrow icon
- Jail: Bars/cage icon
- Utilities: Light bulb, water drop
- Railroads: Train icon
- Tax spaces: Money bag icon

### Player Avatars
**Default placeholder images** if custom avatars not uploaded:
- Geometric shapes or classic Monopoly tokens (hat, car, dog, etc.)
- Image description: "Set of 8 colorful, distinctive player token icons in clean vector style"

### AI Player Indicators
**Logo badges** for AI players:
- Small brand logos for OpenAI, Claude, Gemini, Grok
- Displayed as badges on player cards
- Image description: "Clean, minimal logos of AI service providers on transparent backgrounds"

---

## Accessibility

- All interactive elements minimum 44px touch target
- Clear focus indicators (ring-2 ring-offset-2)
- Sufficient contrast ratios (WCAG AA minimum)
- Screen reader labels for game actions
- Keyboard navigation for all controls
- Skip to game board link
- ARIA live regions for game events

---

## Responsive Breakpoints

- **Mobile** (< 768px): Stacked layout, board scales down, simplified controls
- **Tablet** (768px - 1024px): Two-column (board + combined sidebar)
- **Desktop** (> 1024px): Full three-column layout
- **Large screens** (> 1536px): Maintain max-width constraints (max-w-screen-2xl)