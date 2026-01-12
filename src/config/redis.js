const Redis = require('ioredis');

// Create Redis client
const redis = new Redis(process.env.REDIS_URL);

// Redis KV keys
const KEYS = {
    LEADERBOARD: 'leaderboard:data',
    TIMER_START: 'leaderboard:timer:start',
    TIMER_END: 'leaderboard:timer:end',
    LAST_14_DAYS: 'leaderboard:last14days',
    PLAYERS: 'leaderboard:players',
    LAST_EVENT_SNAPSHOT: 'leaderboard:last_event_snapshot'
};

/**
 * Get leaderboard data from Redis
 */
async function getLeaderboard() {
  try {
    const data = await redis.get(KEYS.LEADERBOARD);
    return data ? JSON.parse(data) : { players: [], totalWagered: 0, totalPlayers: 0 };
  } catch (error) {
    console.error('Redis get leaderboard error:', error);
    return { players: [], totalWagered: 0, totalPlayers: 0 };
  }
}

/**
 * Set leaderboard data in Redis
 */
async function setLeaderboard(data) {
  try {
    await redis.set(KEYS.LEADERBOARD, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Redis set leaderboard error:', error);
    return false;
  }
}

/**
 * Get timer data from Redis
 */
async function getTimer() {
  try {
    const start = await redis.get(KEYS.TIMER_START);
    const end = await redis.get(KEYS.TIMER_END);
    return { 
      start: start ? parseInt(start) : null, 
      end: end ? parseInt(end) : null 
    };
  } catch (error) {
    console.error('Redis get timer error:', error);
    return { start: null, end: null };
  }
}

/**
 * Set timer data in Redis
 */
async function setTimer(start, end) {
  try {
    await redis.set(KEYS.TIMER_START, start.toString());
    await redis.set(KEYS.TIMER_END, end.toString());
    return true;
  } catch (error) {
    console.error('Redis set timer error:', error);
    return false;
  }
}

/**
 * Clear timer data from Redis
 */
async function clearTimer() {
  try {
    await redis.del(KEYS.TIMER_START);
    await redis.del(KEYS.TIMER_END);
    return true;
  } catch (error) {
    console.error('Redis clear timer error:', error);
    return false;
  }
}

/**
 * Get last 14 days stats from Redis
 */
async function getLast14DaysStats() {
  try {
    const data = await redis.get(KEYS.LAST_14_DAYS);
    return data ? JSON.parse(data) : { players: [], totalWagered: 0, totalPlayers: 0 };
  } catch (error) {
    console.error('Redis get last 14 days error:', error);
    return { players: [], totalWagered: 0, totalPlayers: 0 };
  }
}

/**
 * Set last 14 days stats in Redis
 */
async function setLast14DaysStats(data) {
  try {
    await redis.set(KEYS.LAST_14_DAYS, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Redis set last 14 days error:', error);
    return false;
  }
}

/**
 * Clear all leaderboard data
 */
async function clearLeaderboard() {
  try {
    await redis.del(KEYS.LEADERBOARD);
    await redis.del(KEYS.PLAYERS);
    return true;
  } catch (error) {
    console.error('Redis clear leaderboard error:', error);
    return false;
  }
}

/**
 * Get last event snapshot
 */
async function getLastEventSnapshot() {
    try {
        const data = await redis.get(KEYS.LAST_EVENT_SNAPSHOT);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Redis get last event snapshot error:', error);
        return null;
    }
}

/**
 * Set last event snapshot
 */
async function setLastEventSnapshot(data) {
    try {
        await redis.set(KEYS.LAST_EVENT_SNAPSHOT, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Redis set last event snapshot error:', error);
        return false;
    }
}

module.exports = {
    KEYS,
    getLeaderboard,
    setLeaderboard,
    getTimer,
    setTimer,
    clearTimer,
    getLast14DaysStats,
    setLast14DaysStats,
    clearLeaderboard,
    getLastEventSnapshot,
    setLastEventSnapshot 
};