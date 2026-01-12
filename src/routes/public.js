const express = require('express');
const router = express.Router();
const leaderboard = require('../services/leaderboard');
const timer = require('../services/timer');

/**
 * GET /leaderboard?code=ArcadeX
 * Get leaderboard filtered by referral code
 */
router.get('/leaderboard', async (req, res) => {
  try {
    const code = req.query.code || 'ArcadeX';
    const data = await leaderboard.getLeaderboard(code);
    
    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Leaderboard endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leaderboard'
    });
  }
});

/**
 * GET /timer
 * Get timer status and remaining time
 */
router.get('/timer', async (req, res) => {
  try {
    const status = await timer.getTimerStatus();
    
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Timer endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch timer status'
    });
  }
});

/**
 * GET /rewards
 * Get reward information (only if event is active)
 */
router.get('/rewards', async (req, res) => {
  try {
    const rewards = await leaderboard.getRewards();
    
    res.json({
      success: true,
      data: rewards
    });
  } catch (error) {
    console.error('Rewards endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch rewards'
    });
  }
});

/**
 * GET /stats/last14days?code=ArcadeX
 * Get last 14 days wager stats (when event is inactive)
 */
router.get('/stats/last14days', async (req, res) => {
  try {
    const isActive = await timer.isEventActive();
    
    if (isActive) {
      return res.json({
        success: false,
        error: 'Event is currently active. Use /leaderboard endpoint.'
      });
    }
    
    const code = req.query.code || 'ArcadeX';
    const data = await leaderboard.getLeaderboard(code);
    
    res.json({
      success: true,
      data,
      period: 'last_14_days'
    });
  } catch (error) {
    console.error('Last 14 days endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch last 14 days stats'
    });
  }
});

/**
 * GET /last-event-winners
 * Get top 4 from the last completed event
 */
router.get('/last-event-winners', async (req, res) => {
    try {
        const snapshot = await redis.getLastEventSnapshot();
        
        if (!snapshot) {
            return res.json({
                success: false,
                message: 'No previous event data'
            });
        }
        
        res.json({
            success: true,
            data: snapshot
        });
    } catch (error) {
        console.error('Last event winners endpoint error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch last event winners'
        });
    }
});

module.exports = router;