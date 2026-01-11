# Last Bastion - Defend Humanity's Last Stand

A grid-based tower defense game with roguelike/deckbuilder elements, built with TypeScript and Neon Database.

## 🎮 Game Overview

**Last Bastion** is an intense tower defense game set in the year 2157, where humanity makes its final stand against the mysterious Void Swarm. As the Commander of the Last Bastion, you must strategically build defenses, manage resources, and use tactical cards to survive endless waves of increasingly intelligent enemies.

### Core Gameplay Loop
**Build → Defend → Survive → Repair → Upgrade → Next Wave**

## 🌟 Key Features

### 🏗️ Strategic Defense Building
- **8 Unique Defense Types**: Turrets, Cannons, Lasers, Missiles, Walls, Shields, Traps, and Slow Towers
- **Smart Placement System**: Grid-based building with pathfinding considerations
- **Auto-Repair Mechanics**: Damaged defenses automatically restore between waves

### 🤖 Intelligent Enemy AI
- **8 Enemy Types**: From basic Grunts to massive Boss entities
- **Advanced Pathfinding**: A* algorithm with dynamic route optimization
- **Adaptive Behavior**: Enemies learn and adapt to your defensive strategies
- **Group Tactics**: Swarm coordination, formation attacks, and target prioritization

### 🃏 Roguelike Card System
- **50+ Tactical Cards**: Instant abilities, passive buffs, structure spawns, and upgrades
- **5 Rarity Tiers**: Common to Legendary cards with increasing power
- **Strategic Deck Building**: Customize your tactical options
- **Dynamic Rewards**: Earn cards based on performance and wave completion

### 📖 Rich Narrative Experience
- **Deep Lore System**: Unlock story entries by achieving milestones
- **6 Story Chapters**: Discover the truth behind the Void Swarm invasion
- **Character Development**: Learn about the Commander and survivors
- **Hidden Secrets**: Secret lore entries for dedicated players

### 🎯 Progressive Difficulty
- **Endless Waves**: Increasingly challenging enemy compositions
- **Dynamic Scaling**: Difficulty adapts to player performance
- **Special Wave Types**: Boss waves, swarm attacks, and elite formations
- **Achievement System**: Unlock rewards for exceptional performance

## 🛠️ Technical Architecture

### Frontend (TypeScript + Vite)
- **Game Engine**: Custom-built game loop with 60fps rendering
- **Canvas Rendering**: Hardware-accelerated 2D graphics
- **Modular Design**: Separate managers for different game systems
- **Event-Driven Architecture**: Decoupled systems with event communication

### Backend (Node.js + Express)
- **Neon Database**: PostgreSQL with serverless scaling
- **Drizzle ORM**: Type-safe database operations
- **RESTful API**: Player data, leaderboards, and game statistics
- **Real-time Features**: Live leaderboards and achievement tracking

### Key Systems
- **GridManager**: Handles game world and pathfinding
- **EnemyManager**: AI behavior and enemy lifecycle
- **DefenseManager**: Structure management and combat
- **WaveManager**: Enemy spawning and difficulty scaling
- **CardManager**: Tactical card system and effects
- **LoreSystem**: Narrative progression and unlocks
- **EventSystem**: Inter-system communication

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Neon Database account (for online features)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd last-bastion
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your Neon Database URL
   ```

4. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

### Production Build
```bash
npm run build
npm run preview
```

## 🎮 How to Play

### Basic Controls
- **Mouse**: Click to place structures and play cards
- **Spacebar**: Pause/Resume game
- **Escape**: Clear current selection
- **Ctrl+R**: Restart game (with confirmation)

### Gameplay Tips
1. **Study Enemy Paths**: Enemies follow predictable routes to your base
2. **Mix Defense Types**: Different enemies require different countermeasures
3. **Manage Resources**: Balance immediate needs with long-term upgrades
4. **Use Cards Wisely**: Tactical cards can turn the tide in desperate situations
5. **Plan Ahead**: Higher waves introduce new enemy types and behaviors

### Defense Strategy Guide

#### Early Game (Waves 1-5)
- Focus on **Turrets** for cost-effective basic defense
- Place **Walls** to funnel enemies into kill zones
- Save money for essential upgrades

#### Mid Game (Waves 6-15)
- Introduce **Cannons** for heavy armor enemies
- Add **Laser** towers for fast-moving threats
- Use **Slow Towers** to create chokepoints

#### Late Game (Waves 16+)
- Deploy **Missile** systems for area denial
- Utilize **Shield** generators for defense protection
- Coordinate **Trap** placement for maximum efficiency

## 🏆 Game Progression

### Wave Progression
- **Waves 1-3**: Basic enemies, learn mechanics
- **Waves 4-10**: Mixed enemy types, tactical complexity
- **Waves 11-20**: Advanced enemies, coordination required
- **Waves 21+**: Elite formations, boss encounters

### Card Acquisition
- **Wave Completion**: Earn cards based on performance
- **Enemy Defeats**: Bonus cards for exceptional combat
- **Achievements**: Special cards for milestone completion
- **Random Events**: Rare cards from special circumstances

### Lore Unlocks
- **Wave Milestones**: Major story revelations
- **Combat Achievements**: Enemy intelligence reports
- **Construction Goals**: Technology documentation
- **Secret Conditions**: Hidden narrative elements

## 🗄️ Database Schema

### Core Tables
- **players**: User accounts and statistics
- **game_sessions**: Individual game records
- **leaderboards**: High score tracking
- **achievements**: Player accomplishments
- **card_collection**: Player card inventories
- **lore_progress**: Story unlock tracking

### Analytics Tables
- **game_balance_data**: Performance metrics for balancing
- **daily_challenges**: Special events and challenges
- **player_statistics**: Detailed gameplay analytics

## 🔧 Development

### Project Structure
```
src/
├── game/              # Core game systems
│   ├── GameEngine.ts     # Main game loop
│   ├── GridManager.ts    # World management
│   ├── EnemyManager.ts   # AI and enemies
│   ├── DefenseManager.ts # Structures and combat
│   ├── WaveManager.ts    # Enemy spawning
│   ├── CardManager.ts    # Tactical cards
│   ├── LoreSystem.ts     # Narrative system
│   └── EventSystem.ts    # Event communication
├── server/            # Backend API
│   ├── db/              # Database layer
│   └── api/             # REST endpoints
├── types/             # TypeScript definitions
└── styles/            # CSS styling
```

### Adding New Features

#### New Enemy Type
1. Add enum value to `EnemyType`
2. Create template in `EnemyManager.initializeEnemyTemplates()`
3. Add rendering logic in `EnemyManager.render()`
4. Update wave generation in `WaveManager`

#### New Defense Structure
1. Add enum value to `DefenseType`
2. Create template in `DefenseManager.initializeDefenseTemplates()`
3. Implement behavior in `DefenseManager.updateStructure()`
4. Add rendering in `DefenseManager.render()`

#### New Tactical Card
1. Add card data to `CardManager.initializeCardDatabase()`
2. Implement effect in `CardManager.applyCardEffect()`
3. Add validation in `CardManager.canPlayCard()`

## 🎨 Art & Audio

### Visual Style
- **Sci-Fi Aesthetic**: Dark, atmospheric color palette
- **Grid-Based Design**: Clear, functional layout
- **Particle Effects**: Dynamic combat feedback
- **UI Design**: Military-inspired interface elements

### Audio Design
- **Ambient Soundtrack**: Atmospheric background music
- **Combat Audio**: Weapon sounds and explosions
- **UI Feedback**: Button clicks and notifications
- **Voice Acting**: Commander narration (planned)

## 📊 Performance

### Optimization Features
- **Object Pooling**: Efficient enemy and projectile management
- **Spatial Partitioning**: Optimized collision detection
- **Event Batching**: Reduced system communication overhead
- **Canvas Optimization**: Efficient rendering pipeline

### Target Performance
- **60 FPS**: Smooth gameplay on modern browsers
- **Low Memory**: Efficient resource management
- **Fast Loading**: Optimized asset delivery
- **Responsive UI**: Immediate user feedback

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

### Code Style
- Use TypeScript strict mode
- Follow ESLint configuration
- Write descriptive commit messages
- Document new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Neon Database**: Serverless PostgreSQL hosting
- **Vite**: Fast development build tool
- **Drizzle ORM**: Type-safe database operations
- **TypeScript**: Enhanced JavaScript development

## 🐛 Bug Reports

Found a bug? Please create an issue with:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Browser and OS information
- Screenshots if applicable

## 🚀 Roadmap

### Version 1.1 (Planned)
- [ ] Multiplayer cooperative mode
- [ ] Custom map editor
- [ ] Steam Workshop integration
- [ ] Advanced statistics dashboard

### Version 1.2 (Future)
- [ ] Campaign mode with story missions
- [ ] Mod support and API
- [ ] Mobile version
- [ ] VR compatibility

---

**Defend humanity's last stand. Every wave matters. Every decision counts.**

*Last Bastion - Where strategy meets survival.*