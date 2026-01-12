const redis = require('../config/redis');
// // To this for local testing:
// const redis = require('../config/redis-mock');

const wagerApi = require('./wager-api');
const timer = require('./timer');

const REFERRAL_CODE = process.env.REFERRAL_CODE || 'ArcadeX';

/**
 * Get leaderboard data filtered by referral code
 */
async function getLeaderboard(code = REFERRAL_CODE) {
  const isActive = await timer.isEventActive();
  
  // Try to get cached data first
  let data;
  if (isActive) {
    data = await redis.getLeaderboard();
  } else {
    data = await redis.getLast14DaysStats();
  }
  
  // If no cached data exists, fetch from API
  if (!data || !data.players || data.players.length === 0) {
    console.log('No cached data, fetching from API...');
    const result = await updateLeaderboardFromAPI();
    if (result.success) {
      data = result.data;
    }
  }
  
  return data || {
    code: REFERRAL_CODE,
    players: [],
    totalWagered: 0,
    totalPlayers: 0
  };
}

/**
 * Update leaderboard from external API
 */
async function updateLeaderboardFromAPI() {
  const isActive = await timer.isEventActive();
  
  if (isActive) {
    // Fetch data for active event period
    const { start, end } = await redis.getTimer();
    const result = await wagerApi.fetchEventWagers(start, end);
    
    if (!result.success) {
      return {
        success: false,
        error: result.error
      };
    }
    
    const processedData = processWagerData(result.data);
    await redis.setLeaderboard(processedData);
    
    return {
      success: true,
      data: processedData
    };
  } else {
    // Fetch last 14 days data
    const result = await wagerApi.fetchLast14DaysWagers();
    
    if (!result.success) {
      return {
        success: false,
        error: result.error
      };
    }
    
    const processedData = processWagerData(result.data);
    await redis.setLast14DaysStats(processedData);
    
    return {
      success: true,
      data: processedData
    };
  }
}

/**
 * Process raw wager data from API
 * Filters, sorts, and formats player data
 */
function processWagerData(rawData) {
  if (!Array.isArray(rawData)) {
    return {
      code: REFERRAL_CODE,
      players: [],
      totalWagered: 0,
      totalPlayers: 0
    };
  }
  
  // Filter out anonymous users if needed
  const filteredPlayers = rawData.filter(player => !player.isAnon);
  
  // Sort by totalAmount descending
  const sortedPlayers = filteredPlayers
    .map(player => ({
      name: player.username,
      wagered: parseFloat(player.totalAmount) || 0,
      avatar: player.avatar || null
    }))
    .sort((a, b) => b.wagered - a.wagered)
    .map((player, index) => ({
      ...player,
      rank: index + 1
    }));
  
  const totalWagered = sortedPlayers.reduce((sum, player) => sum + player.wagered, 0);
  
  return {
    code: REFERRAL_CODE,
    players: sortedPlayers,
    totalWagered: totalWagered,
    totalPlayers: sortedPlayers.length
  };
}

/**
 * Get rewards for top 4 players
 * Only returns rewards if event is active
 */
async function getRewards() {
  const isActive = await timer.isEventActive();
  
  if (!isActive) {
    return {
      active: false,
      rewards: []
    };
  }
  
  return {
    active: true,
    rewards: [
      { rank: 1, position: '1st', amount: 100, unit: 'c' },
      { rank: 2, position: '2nd', amount: 50, unit: 'c' },
      { rank: 3, position: '3rd', amount: 30, unit: 'c' },
      { rank: 4, position: '4th', amount: 20, unit: 'c' }
    ]
  };
}

/**
 * Get top 4 players
 */
async function getTop4Players(code = REFERRAL_CODE) {
  const data = await getLeaderboard(code);
  return {
    ...data,
    players: data.players.slice(0, 4)
  };
}

/**
 * Reset leaderboard data
 */
async function resetLeaderboard() {
  await redis.clearLeaderboard();
  await redis.clearTimer();
  return { success: true };
}

/**
 * Save final leaderboard snapshot when event ends
 */
async function saveEventSnapshot() {
    const leaderboard = await redis.getLeaderboard();
    const top4 = leaderboard.players.slice(0, 4);
    
    await redis.setLastEventSnapshot({
        endTime: Date.now(),
        top4: top4,
        totalWagered: leaderboard.totalWagered,
        totalPlayers: leaderboard.totalPlayers
    });
    
    return { success: true, top4 };
}

module.exports = {
    getLeaderboard,
    updateLeaderboardFromAPI,
    getRewards,
    getTop4Players,
    resetLeaderboard,
    saveEventSnapshot // ✅ Export new function
};