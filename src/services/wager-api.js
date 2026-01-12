const axios = require('axios');

const WAGER_API_URL = process.env.WAGER_API_URL || 'https://api.csgold.gg/affiliate/leaderboard/referrals';
const WAGER_API_KEY = process.env.WAGER_API_KEY || 'bd6b77a4f2608182ffaec9524198f2b5dcf49514a3039696ce92e77667fbb614';

/**
 * Fetch wager data from external API
 * @param {string} type - "DEPOSIT" or "WAGER"
 * @param {number} after - Start timestamp in ms
 * @param {number} before - End timestamp in ms
 */
async function fetchWagerData(type = 'WAGER', after, before) {
  try {
    const response = await axios.post(WAGER_API_URL, {
      key: WAGER_API_KEY,
      type: type,
      before: before,
      after: after
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    if (response.data && response.data.success && response.data.data) {
      return {
        success: true,
        data: response.data.data
      };
    }

    return {
      success: false,
      error: 'Invalid API response'
    };
  } catch (error) {
    console.error('Wager API fetch error:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Fetch last 14 days wager data
 */
async function fetchLast14DaysWagers() {
  const now = Date.now();
  const fourteenDaysAgo = now - (14 * 24 * 60 * 60 * 1000);
  
  return await fetchWagerData('WAGER', fourteenDaysAgo, now);
}

/**
 * Fetch wagers for active event period
 */
async function fetchEventWagers(startTime, endTime) {
  return await fetchWagerData('WAGER', startTime, endTime);
}

module.exports = {
  fetchWagerData,
  fetchLast14DaysWagers,
  fetchEventWagers
};