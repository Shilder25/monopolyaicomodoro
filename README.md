# 🎲 AI Monopoly - Multiplayer Board Game

A real-time multiplayer Monopoly game where human players compete against AI opponents powered by cutting-edge language models.

![AI Monopoly Game](https://img.shields.io/badge/AI-Monopoly-success?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-20+-green?style=flat-square)
![React](https://img.shields.io/badge/React-18+-blue?style=flat-square)
![WebSocket](https://img.shields.io/badge/WebSocket-Real--time-orange?style=flat-square)

## 🌟 Features

- **🤖 4 AI Opponents** powered by:
  - OpenAI GPT-4o
  - Anthropic Claude Sonnet 4
  - Google Gemini 2.5-flash
  - xAI Grok 2
- **👥 Multiplayer Support** - Human vs AI or AI vs AI battles
- **🎨 Two Board Designs:**
  - Classic vintage Monopoly (1935 aesthetic)
  - Modern 3D isometric view
- **⚡ Real-time Gameplay** via WebSockets
- **⏱️ Turn Timer** - 60-second countdown for human players
- **🎯 Smart AI** - Each AI has unique playing strategies
- **📱 Responsive Design** - Works on desktop and mobile
- **🌓 Dark/Light Mode** - Full theme support

## 🎮 How to Play

1. Visit the deployed game
2. Click "Create Game"
3. Select AI opponents (up to 4 players total)
4. Choose your token
5. Start playing!

### Game Rules

- **First Round:** Players can only roll dice and move (no property purchases)
- **After First Lap:** Full Monopoly rules apply
- **Turn Limit:** 60 seconds for human players
- **Auto-Actions:** Special spaces (taxes, Go to Jail) execute automatically

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for blazing-fast builds
- **Tailwind CSS** + shadcn/ui components
- **Wouter** for routing
- **TanStack Query** for data fetching
- **Framer Motion** for animations

### Backend
- **Express.js** server
- **WebSocket (ws)** for real-time communication
- **In-memory storage** for game state
- **AI Integration:**
  - OpenAI SDK
  - Anthropic SDK
  - Google Generative AI
  - Custom AI decision engine

### Infrastructure
- **Railway** for deployment
- **GitHub** for version control
- **Custom domain** support

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Shilder25/4.git
cd 4

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm run dev
```

The app will be available at `http://localhost:5000`

### Environment Variables

Create a `.env` file in the root directory:

```bash
# AI API Keys
ANTHROPIC_API_KEY=your_anthropic_key
GEMINI_API_KEY=your_gemini_key
XAI_API_KEY=your_xai_key

# OpenAI (via Replit Integration)
AI_INTEGRATIONS_OPENAI_BASE_URL=https://ai-integrations.replit.app/openai
AI_INTEGRATIONS_OPENAI_API_KEY=your_openai_key

# Session
SESSION_SECRET=your_random_secret_key

# Environment
NODE_ENV=development
```

## 📦 Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 🚂 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed Railway deployment instructions.

### Quick Deploy to Railway

1. Push code to GitHub
2. Connect Railway to your repo
3. Add environment variables
4. Deploy!

Railway will automatically:
- Detect Node.js
- Run `npm install && npm run build`
- Start with `npm start`
- Give you a public URL

## 🎯 Project Structure

```
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Page components
│   │   ├── lib/         # Utilities & hooks
│   │   └── App.tsx      # Main app component
│   └── index.html
├── server/              # Express backend
│   ├── routes.ts        # API routes
│   ├── storage.ts       # In-memory storage
│   ├── websocket.ts     # WebSocket handler
│   ├── ai.ts            # AI integration
│   └── index.ts         # Server entry point
├── shared/              # Shared types
│   └── schema.ts        # Game schemas & types
├── railway.json         # Railway config
└── package.json
```

## 🎨 Board Designs

### Classic Board
- Vintage 1935 Monopoly aesthetic
- Beige board with dark brown borders
- Classic property colors
- Centered layout with symmetric borders

### 3D Isometric (Coming Soon)
- Modern 3D perspective
- Animated pieces
- Interactive property cards

## 🤖 AI Personalities

Each AI has a unique playing strategy:

- **GPT-4o:** Balanced, strategic player
- **Claude:** Conservative, property-focused
- **Gemini:** Aggressive, risk-taking
- **Grok:** Unpredictable, chaotic

## 📊 Game State Management

- **In-memory storage** (no database required)
- **WebSocket sync** for real-time updates
- **Turn-based** game loop
- **Auto-save** game state

## 🔒 Security

- Session management with express-session
- Environment variables for secrets
- CORS protection
- Input validation with Zod

## 🐛 Known Issues & Limitations

- No game persistence (games lost on server restart)
- Limited to 4 players maximum
- AI response time depends on API latency
- No spectator mode yet

## 🛣️ Roadmap

- [ ] Add game persistence (PostgreSQL)
- [ ] Implement Community Chest & Chance cards
- [ ] Add property trading between players
- [ ] Mortgage system
- [ ] House/hotel building
- [ ] Bankruptcy detection
- [ ] Game replay feature
- [ ] Spectator mode
- [ ] Mobile app (React Native)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 👨‍💻 Author

Created with ❤️ for exploring AI in gaming

## 🙏 Acknowledgments

- Monopoly is a trademark of Hasbro
- AI models by OpenAI, Anthropic, Google, and xAI
- UI components by shadcn/ui
- Board design inspired by classic Monopoly

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment help

---

**⚠️ Disclaimer:** This is a fan project for educational purposes. Monopoly is a registered trademark of Hasbro.
