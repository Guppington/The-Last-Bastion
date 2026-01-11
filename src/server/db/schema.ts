import { pgTable, serial, varchar, integer, boolean, timestamp, jsonb, text, real } from 'drizzle-orm/pg-core';

// Players table
export const players = pgTable('players', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 50 }).notNull().unique(),
  email: varchar('email', { length: 100 }).unique(),
  createdAt: timestamp('created_at').defaultNow(),
  lastLogin: timestamp('last_login'),
  totalScore: integer('total_score').default(0),
  gamesPlayed: integer('games_played').default(0),
  highestWave: integer('highest_wave').default(0),
  preferences: jsonb('preferences')
});

// Game sessions table
export const gameSessions = pgTable('game_sessions', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id),
  startTime: timestamp('start_time').defaultNow(),
  endTime: timestamp('end_time'),
  finalScore: integer('final_score').default(0),
  wavesCompleted: integer('waves_completed').default(0),
  moneyEarned: integer('money_earned').default(0),
  structuresBuilt: integer('structures_built').default(0),
  enemiesDefeated: integer('enemies_defeated').default(0),
  gameState: jsonb('game_state'),
  isCompleted: boolean('is_completed').default(false)
});

// Leaderboards table
export const leaderboards = pgTable('leaderboards', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id),
  score: integer('score').notNull(),
  wave: integer('wave').notNull(),
  difficulty: real('difficulty').notNull(),
  gameMode: varchar('game_mode', { length: 50 }).default('standard'),
  achievedAt: timestamp('achieved_at').defaultNow(),
  gameSessionId: integer('game_session_id').references(() => gameSessions.id)
});

// Player achievements table
export const achievements = pgTable('achievements', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  category: varchar('category', { length: 50 }),
  requirement: jsonb('requirement'),
  reward: jsonb('reward'),
  isSecret: boolean('is_secret').default(false),
  createdAt: timestamp('created_at').defaultNow()
});

// Player achievements junction table
export const playerAchievements = pgTable('player_achievements', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id),
  achievementId: integer('achievement_id').references(() => achievements.id),
  unlockedAt: timestamp('unlocked_at').defaultNow(),
  progress: jsonb('progress')
});

// Card collection table
export const cardCollection = pgTable('card_collection', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id),
  cardId: varchar('card_id', { length: 50 }).notNull(),
  quantity: integer('quantity').default(1),
  firstObtained: timestamp('first_obtained').defaultNow(),
  timesUsed: integer('times_used').default(0)
});

// Deck configurations table
export const deckConfigurations = pgTable('deck_configurations', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id),
  name: varchar('name', { length: 100 }).notNull(),
  cards: jsonb('cards').notNull(), // Array of {cardId, quantity}
  isActive: boolean('is_active').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  lastUsed: timestamp('last_used')
});

// Game statistics table
export const gameStatistics = pgTable('game_statistics', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id),
  statType: varchar('stat_type', { length: 50 }).notNull(),
  statValue: integer('stat_value').default(0),
  lastUpdated: timestamp('last_updated').defaultNow()
});

// Lore progress table
export const loreProgress = pgTable('lore_progress', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id),
  loreEntryId: varchar('lore_entry_id', { length: 50 }).notNull(),
  unlockedAt: timestamp('unlocked_at').defaultNow(),
  hasRead: boolean('has_read').default(false)
});

// Daily challenges table
export const dailyChallenges = pgTable('daily_challenges', {
  id: serial('id').primaryKey(),
  date: timestamp('date').notNull(),
  challengeType: varchar('challenge_type', { length: 50 }).notNull(),
  parameters: jsonb('parameters'),
  rewards: jsonb('rewards'),
  isActive: boolean('is_active').default(true)
});

// Player daily challenge progress table
export const playerDailyChallenges = pgTable('player_daily_challenges', {
  id: serial('id').primaryKey(),
  playerId: integer('player_id').references(() => players.id),
  challengeId: integer('challenge_id').references(() => dailyChallenges.id),
  progress: jsonb('progress'),
  isCompleted: boolean('is_completed').default(false),
  completedAt: timestamp('completed_at'),
  rewardsClaimed: boolean('rewards_claimed').default(false)
});

// Game balance data table (for analytics and balancing)
export const gameBalanceData = pgTable('game_balance_data', {
  id: serial('id').primaryKey(),
  dataType: varchar('data_type', { length: 50 }).notNull(), // 'structure_usage', 'enemy_defeat_rate', etc.
  entityId: varchar('entity_id', { length: 50 }).notNull(), // structure type, enemy type, etc.
  metricName: varchar('metric_name', { length: 50 }).notNull(),
  metricValue: real('metric_value').notNull(),
  waveNumber: integer('wave_number'),
  difficulty: real('difficulty'),
  recordedAt: timestamp('recorded_at').defaultNow(),
  gameSessionId: integer('game_session_id').references(() => gameSessions.id)
});

// Export types for TypeScript
export type Player = typeof players.$inferSelect;
export type NewPlayer = typeof players.$inferInsert;
export type GameSession = typeof gameSessions.$inferSelect;
export type NewGameSession = typeof gameSessions.$inferInsert;
export type Leaderboard = typeof leaderboards.$inferSelect;
export type NewLeaderboard = typeof leaderboards.$inferInsert;
export type Achievement = typeof achievements.$inferSelect;
export type NewAchievement = typeof achievements.$inferInsert;
export type PlayerAchievement = typeof playerAchievements.$inferSelect;
export type NewPlayerAchievement = typeof playerAchievements.$inferInsert;
export type CardCollection = typeof cardCollection.$inferSelect;
export type NewCardCollection = typeof cardCollection.$inferInsert;
export type DeckConfiguration = typeof deckConfigurations.$inferSelect;
export type NewDeckConfiguration = typeof deckConfigurations.$inferInsert;