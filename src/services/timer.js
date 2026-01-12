const redis = require('../config/redis');
// // To this for local testing:
// const redis = require('../config/redis-mock');

/**
 * Check if leaderboard event is currently active
 */
async function isEventActive() {
  const { start, end } = await redis.getTimer();
  
  if (!start || !end) {
    return false;
  }
  
  const now = Date.now();
  return now >= start && now <= end;
}

/**
 * Get remaining time in the event
 * Returns null if not active
 */
async function getRemainingTime() {
  const { start, end } = await redis.getTimer();
  
  if (!start || !end) {
    return null;
  }
  
  const now = Date.now();
  
  if (now > end) {
    return null;
  }
  
  return end - now;
}

/**
 * Start a new leaderboard event
 * @param {number} days - Duration in days
 */
async function startEvent(days) {
  const start = Date.now();
  const end = start + (days * 24 * 60 * 60 * 1000);
  
  const success = await redis.setTimer(start, end);
  
  if (success) {
    return {
      success: true,
      start,
      end,
      duration: days
    };
  }
  
  return {
    success: false,
    error: 'Failed to start event'
  };
}

/**
 * Get timer status and info
 */
async function getTimerStatus() {
  const active = await isEventActive();
  const { start, end } = await redis.getTimer();
  
  if (!active) {
    return {
      active: false,
      start: null,
      end: null,
      remaining: null
    };
  }
  
  const remaining = await getRemainingTime();
  
  return {
    active: true,
    start,
    end,
    remaining,
    endTime: end
  };
}

/**
 * Reset/stop the current event
 */
async function resetEvent() {
  const success = await redis.clearTimer();
  return { success };
}

module.exports = {
  isEventActive,
  getRemainingTime,
  startEvent,
  getTimerStatus,
  resetEvent
};