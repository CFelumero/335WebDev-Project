const express = require('express');
const router = express.Router();
const pool = require('../database/db');

router.post('/start', function (req, res, next) {
    req.session.gameStartTime = Date.now();
    return res.status(200).json({
        message: 'Game started',
        gameStartTime: req.session.gameStartTime
    });
});

router.get('/stats', function (req, res, next) {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    // Query the database for the user's game stats(backtick works for multi-line strings)
    pool.query (`SELECT COUNT(*) AS total_games,
        MIN(duration_ms) AS fastest_game,
         MAX(duration_ms) AS slowest_game,
         AVG(duration_ms) AS average_game
         FROM login_attempts WHERE user_id = $1`,
         [req.user.id], function (err, result) {
            if (err) {
                return res.status(500).json({ message: 'Error fetching game stats' });
            }
            return res.status(200).json({ stats: result.rows[0] });
        });
});


module.exports = router;
