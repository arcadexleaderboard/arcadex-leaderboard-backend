const express = require('express');
const router = express.Router();
const leaderboard = require('../services/leaderboard');
const timer = require('../services/timer');
const { verifyAdminKey } = require('../middleware/auth');

// Apply admin authentication to all routes
router.use(verifyAdminKey);

/**
 * POST /admin/start
 * Start a new leaderboard event
 * Body: { days: number }
 */
router.post('/start', async (req, res) => {
  try {
    const { days } = req.body;
    
    if (!days || typeof days !== 'number' || days <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid duration in days is required'
      });
    }
    
    const result = await timer.startEvent(days);
    
    if (result.success) {
      // Initialize leaderboard data
      await leaderboard.updateLeaderboardFromAPI();
    }
    
    res.json(result);
  } catch (error) {
    console.error('Admin start endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start event'
    });
  }
});

/**
 * POST /admin/reset
 * Reset the leaderboard and timer
 */
router.post('/reset', async (req, res) => {
  try {
    const result = await leaderboard.resetLeaderboard();
    
    res.json(result);
  } catch (error) {
    console.error('Admin reset endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to reset leaderboard'
    });
  }
});

/**
 * POST /admin/update-wagers
 * Manually trigger wager data update from external API
 */
router.post('/update-wagers', async (req, res) => {
  try {
    const result = await leaderboard.updateLeaderboardFromAPI();
    
    res.json(result);
  } catch (error) {
    console.error('Admin update wagers endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update wagers'
    });
  }
});

/**
 * GET /admin/status
 * Get current leaderboard and timer status
 */
router.get('/status', async (req, res) => {
  try {
    const timerStatus = await timer.getTimerStatus();
    const leaderboardData = await leaderboard.getLeaderboard();
    
    res.json({
      success: true,
      data: {
        timer: timerStatus,
        leaderboard: leaderboardData
      }
    });
  } catch (error) {
    console.error('Admin status endpoint error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch status'
    });
  }
});

/**
 * POST /admin/end-event
 * Manually end event and save snapshot
 */
router.post('/end-event', async (req, res) => {
    try {
        // Save snapshot of current leaderboard
        const snapshot = await leaderboard.saveEventSnapshot();
        
        // Clear timer
        await timer.resetEvent();
        
        res.json({
            success: true,
            message: 'Event ended and snapshot saved',
            top4: snapshot.top4
        });
    } catch (error) {
        console.error('Admin end event endpoint error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to end event'
        });
    }
});

module.exports = router;