import express from 'express';
import { db } from '../db/connection';
import { players, gameSessions, leaderboards, achievements, playerAchievements, cardCollection, deckConfigurations, gameStatistics, loreProgress } from '../db/schema';
import { eq, desc, and, gte, lte } from 'drizzle-orm';

const router = express.Router();

// Player Management
router.post('/players', async (req, res) => {
  try {
    const { username, email } = req.body;
    
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    const newPlayer = await db.insert(players).values({
      username,
      email,
      preferences: {}
    }).returning();

    res.status(201).json(newPlayer[0]);
  } catch (error) {
    console.error('Error creating player:', error);
    res.status(500).json({ error: 'Failed to create player' });
  }
});

router.get('/players/:id', async (req, res) => {
  try {
    const playerId = parseInt(req.params.id);
    
    const player = await db.select().from(players).where(eq(players.id, playerId));
    
    if (player.length === 0) {
      return res.status(404).json({ error: 'Player not found' });
    }

    res.json(player[0]);
  } catch (error) {
    console.error('Error fetching player:', error);
    res.status(500).json({ error: 'Failed to fetch player' });
  }
});

router.put('/players/:id', async (req, res) => {
  try {
    const playerId = parseInt(req.params.id);
    const updates = req.body;

    const updatedPlayer = await db.update(players)
      .set({
        ...updates,
        lastLogin: new Date()
      })
      .where(eq(players.id, playerId))
      .returning();

    if (updatedPlayer.length === 0) {
      return res.status(404).json({ error: 'Player not found' });
    }

    res.json(updatedPlayer[0]);
  } catch (error) {
    console.error('Error updating player:', error);
    res.status(500).json({ error: 'Failed to update player' });
  }
});

// Game Sessions
router.post('/game-sessions', async (req, res) => {
  try {
    const { playerId, gameState } = req.body;

    const newSession = await db.insert(gameSessions).values({
      playerId,
      gameState,
      startTime: new Date()
    }).returning();

    res.status(201).json(newSession[0]);
  } catch (error) {
    console.error('Error creating game session:', error);
    res.status(500).json({ error: 'Failed to create game session' });
  }
});

router.put('/game-sessions/:id', async (req, res) => {
  try {
    const sessionId = parseInt(req.params.id);
    const { gameState, finalScore, wavesCompleted, moneyEarned, structuresBuilt, enemiesDefeated, isCompleted } = req.body;

    const updates: any = { gameState };
    
    if (isCompleted) {
      updates.endTime = new Date();
      updates.finalScore = finalScore;
      updates.wavesCompleted = wavesCompleted;
      updates.moneyEarned = moneyEarned;
      updates.structuresBuilt = structuresBuilt;
      updates.enemiesDefeated = enemiesDefeated;
      updates.isCompleted = true;
    }

    const updatedSession = await db.update(gameSessions)
      .set(updates)
      .where(eq(gameSessions.id, sessionId))
      .returning();

    if (updatedSession.length === 0) {
      return res.status(404).json({ error: 'Game session not found' });
    }

    res.json(updatedSession[0]);
  } catch (error) {
    console.error('Error updating game session:', error);
    res.status(500).json({ error: 'Failed to update game session' });
  }
});

router.get('/game-sessions/player/:playerId', async (req, res) => {
  try {
    const playerId = parseInt(req.params.playerId);
    const limit = parseInt(req.query.limit as string) || 10;

    const sessions = await db.select()
      .from(gameSessions)
      .where(eq(gameSessions.playerId, playerId))
      .orderBy(desc(gameSessions.startTime))
      .limit(limit);

    res.json(sessions);
  } catch (error) {
    console.error('Error fetching game sessions:', error);
    res.status(500).json({ error: 'Failed to fetch game sessions' });
  }
});

// Leaderboards
router.get('/leaderboards', async (req, res) => {
  try {
    const gameMode = req.query.gameMode as string || 'standard';
    const limit = parseInt(req.query.limit as string) || 50;

    const leaderboard = await db.select({
      id: leaderboards.id,
      playerId: leaderboards.playerId,
      username: players.username,
      score: leaderboards.score,
      wave: leaderboards.wave,
      difficulty: leaderboards.difficulty,
      achievedAt: leaderboards.achievedAt
    })
    .from(leaderboards)
    .leftJoin(players, eq(leaderboards.playerId, players.id))
    .where(eq(leaderboards.gameMode, gameMode))
    .orderBy(desc(leaderboards.score))
    .limit(limit);

    res.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

router.post('/leaderboards', async (req, res) => {
  try {
    const { playerId, score, wave, difficulty, gameMode, gameSessionId } = req.body;

    const newEntry = await db.insert(leaderboards).values({
      playerId,
      score,
      wave,
      difficulty,
      gameMode: gameMode || 'standard',
      gameSessionId
    }).returning();

    res.status(201).json(newEntry[0]);
  } catch (error) {
    console.error('Error creating leaderboard entry:', error);
    res.status(500).json({ error: 'Failed to create leaderboard entry' });
  }
});

// Achievements
router.get('/achievements', async (req, res) => {
  try {
    const allAchievements = await db.select().from(achievements);
    res.json(allAchievements);
  } catch (error) {
    console.error('Error fetching achievements:', error);
    res.status(500).json({ error: 'Failed to fetch achievements' });
  }
});

router.get('/achievements/player/:playerId', async (req, res) => {
  try {
    const playerId = parseInt(req.params.playerId);

    const playerAchievementsList = await db.select({
      achievementId: playerAchievements.achievementId,
      unlockedAt: playerAchievements.unlockedAt,
      progress: playerAchievements.progress,
      name: achievements.name,
      description: achievements.description,
      category: achievements.category,
      reward: achievements.reward
    })
    .from(playerAchievements)
    .leftJoin(achievements, eq(playerAchievements.achievementId, achievements.id))
    .where(eq(playerAchievements.playerId, playerId));

    res.json(playerAchievementsList);
  } catch (error) {
    console.error('Error fetching player achievements:', error);
    res.status(500).json({ error: 'Failed to fetch player achievements' });
  }
});

router.post('/achievements/unlock', async (req, res) => {
  try {
    const { playerId, achievementId, progress } = req.body;

    const newUnlock = await db.insert(playerAchievements).values({
      playerId,
      achievementId,
      progress
    }).returning();

    res.status(201).json(newUnlock[0]);
  } catch (error) {
    console.error('Error unlocking achievement:', error);
    res.status(500).json({ error: 'Failed to unlock achievement' });
  }
});

// Card Collection
router.get('/cards/player/:playerId', async (req, res) => {
  try {
    const playerId = parseInt(req.params.playerId);

    const collection = await db.select()
      .from(cardCollection)
      .where(eq(cardCollection.playerId, playerId));

    res.json(collection);
  } catch (error) {
    console.error('Error fetching card collection:', error);
    res.status(500).json({ error: 'Failed to fetch card collection' });
  }
});

router.post('/cards/add', async (req, res) => {
  try {
    const { playerId, cardId, quantity } = req.body;

    // Check if card already exists in collection
    const existingCard = await db.select()
      .from(cardCollection)
      .where(and(
        eq(cardCollection.playerId, playerId),
        eq(cardCollection.cardId, cardId)
      ));

    if (existingCard.length > 0) {
      // Update quantity
      const updated = await db.update(cardCollection)
        .set({ 
          quantity: existingCard[0].quantity + (quantity || 1),
          timesUsed: existingCard[0].timesUsed
        })
        .where(eq(cardCollection.id, existingCard[0].id))
        .returning();
      
      res.json(updated[0]);
    } else {
      // Add new card
      const newCard = await db.insert(cardCollection).values({
        playerId,
        cardId,
        quantity: quantity || 1
      }).returning();
      
      res.status(201).json(newCard[0]);
    }
  } catch (error) {
    console.error('Error adding card to collection:', error);
    res.status(500).json({ error: 'Failed to add card to collection' });
  }
});

// Deck Management
router.get('/decks/player/:playerId', async (req, res) => {
  try {
    const playerId = parseInt(req.params.playerId);

    const decks = await db.select()
      .from(deckConfigurations)
      .where(eq(deckConfigurations.playerId, playerId))
      .orderBy(desc(deckConfigurations.lastUsed));

    res.json(decks);
  } catch (error) {
    console.error('Error fetching decks:', error);
    res.status(500).json({ error: 'Failed to fetch decks' });
  }
});

router.post('/decks', async (req, res) => {
  try {
    const { playerId, name, cards, isActive } = req.body;

    // If setting as active, deactivate other decks
    if (isActive) {
      await db.update(deckConfigurations)
        .set({ isActive: false })
        .where(eq(deckConfigurations.playerId, playerId));
    }

    const newDeck = await db.insert(deckConfigurations).values({
      playerId,
      name,
      cards,
      isActive: isActive || false
    }).returning();

    res.status(201).json(newDeck[0]);
  } catch (error) {
    console.error('Error creating deck:', error);
    res.status(500).json({ error: 'Failed to create deck' });
  }
});

router.put('/decks/:id', async (req, res) => {
  try {
    const deckId = parseInt(req.params.id);
    const { name, cards, isActive } = req.body;

    const updates: any = { lastUsed: new Date() };
    if (name !== undefined) updates.name = name;
    if (cards !== undefined) updates.cards = cards;
    if (isActive !== undefined) updates.isActive = isActive;

    const updatedDeck = await db.update(deckConfigurations)
      .set(updates)
      .where(eq(deckConfigurations.id, deckId))
      .returning();

    if (updatedDeck.length === 0) {
      return res.status(404).json({ error: 'Deck not found' });
    }

    res.json(updatedDeck[0]);
  } catch (error) {
    console.error('Error updating deck:', error);
    res.status(500).json({ error: 'Failed to update deck' });
  }
});

// Game Statistics
router.get('/statistics/player/:playerId', async (req, res) => {
  try {
    const playerId = parseInt(req.params.playerId);

    const stats = await db.select()
      .from(gameStatistics)
      .where(eq(gameStatistics.playerId, playerId));

    // Convert to key-value object
    const statsObject = stats.reduce((acc, stat) => {
      acc[stat.statType] = stat.statValue;
      return acc;
    }, {} as Record<string, number>);

    res.json(statsObject);
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

router.post('/statistics/update', async (req, res) => {
  try {
    const { playerId, stats } = req.body;

    const updates = [];
    for (const [statType, value] of Object.entries(stats)) {
      updates.push({
        playerId,
        statType,
        statValue: value as number
      });
    }

    // Use upsert logic for statistics
    for (const update of updates) {
      const existing = await db.select()
        .from(gameStatistics)
        .where(and(
          eq(gameStatistics.playerId, update.playerId),
          eq(gameStatistics.statType, update.statType)
        ));

      if (existing.length > 0) {
        await db.update(gameStatistics)
          .set({ 
            statValue: update.statValue,
            lastUpdated: new Date()
          })
          .where(eq(gameStatistics.id, existing[0].id));
      } else {
        await db.insert(gameStatistics).values(update);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating statistics:', error);
    res.status(500).json({ error: 'Failed to update statistics' });
  }
});

// Lore Progress
router.get('/lore/player/:playerId', async (req, res) => {
  try {
    const playerId = parseInt(req.params.playerId);

    const progress = await db.select()
      .from(loreProgress)
      .where(eq(loreProgress.playerId, playerId));

    res.json(progress);
  } catch (error) {
    console.error('Error fetching lore progress:', error);
    res.status(500).json({ error: 'Failed to fetch lore progress' });
  }
});

router.post('/lore/unlock', async (req, res) => {
  try {
    const { playerId, loreEntryId } = req.body;

    // Check if already unlocked
    const existing = await db.select()
      .from(loreProgress)
      .where(and(
        eq(loreProgress.playerId, playerId),
        eq(loreProgress.loreEntryId, loreEntryId)
      ));

    if (existing.length > 0) {
      return res.json(existing[0]);
    }

    const newUnlock = await db.insert(loreProgress).values({
      playerId,
      loreEntryId
    }).returning();

    res.status(201).json(newUnlock[0]);
  } catch (error) {
    console.error('Error unlocking lore:', error);
    res.status(500).json({ error: 'Failed to unlock lore' });
  }
});

router.put('/lore/read', async (req, res) => {
  try {
    const { playerId, loreEntryId } = req.body;

    const updated = await db.update(loreProgress)
      .set({ hasRead: true })
      .where(and(
        eq(loreProgress.playerId, playerId),
        eq(loreProgress.loreEntryId, loreEntryId)
      ))
      .returning();

    if (updated.length === 0) {
      return res.status(404).json({ error: 'Lore entry not found' });
    }

    res.json(updated[0]);
  } catch (error) {
    console.error('Error marking lore as read:', error);
    res.status(500).json({ error: 'Failed to mark lore as read' });
  }
});

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

export default router;