const express = require('express');
const router = express.Router();

router.post('/start', function (req, res, next) {
    req.session.gameStartTime = Date.now();
    return res.status(200).json({
        message: 'Game started',
        gameStartTime: req.session.gameStartTime
    });
});

router.get('/stats', function (req, res, next) {

});


module.exports = router;
