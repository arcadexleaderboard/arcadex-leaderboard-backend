// This endpoint will be called by Vercel Cron
const leaderboard = require('../src/services/leaderboard');

module.exports = async (req, res) => {
    // Verify this is from Vercel Cron (security)
    const authHeader = req.headers.authorization;
    
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return res.status(401).json({ 
            success: false, 
            error: 'Unauthorized' 
        });
    }

    try {
        console.log('Cron job: Updating wagers...');
        
        const result = await leaderboard.updateLeaderboardFromAPI();
        
        console.log('Cron job: Update complete', result);
        
        res.status(200).json({
            success: true,
            message: 'Leaderboard updated successfully',
            data: result
        });
    } catch (error) {
        console.error('Cron job error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};