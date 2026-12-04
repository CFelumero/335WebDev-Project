const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const pool = require('../database/db'); // Import the database connection pool
const passport = require('passport');


router.post('/signup', function (req, res, next) {
    let username = req.body.username = typeof req.body.username === 'string'
    ? req.body.username.trim() : '';
    let password = req.body.password;

    if(typeof username !== 'string' || 
        typeof password !== 'string' ||
        !username.trim() ||
        !password.trim() ||
        username.length > 50 || // Limit i also made in the table
        Buffer.byteLength(password, 'utf8') > 72 // bcrypt has a limit of 72 bytes for the password
        ){

        return res.status(400).json({
            message: 'Invalid username or password'
        });
    }
    
    // search for the username in the database to check if it already exists
    pool.query('SELECT * FROM users WHERE LOWER(username) = LOWER($1)',
        [username], function (err, result) {
            if (err) {
                console.log("Unable to query SELECT");
                return next(err);
            }


            // Check if the username already exists
            if (result.rows.length > 0) {
                return res.status(409).json({
                    message: 'Username already exists'
                });
            }

            // If the username does not exist, hash the password and insert the new user into the database
            //10 is the amount of work bcrypt will do to hash the password. The higher the number, the more secure but also the slower it will be.
            let hashedPassword = bcrypt.hashSync(password, 10);
            pool.query('INSERT INTO users (username, password_hash) VALUES ($1, $2)',
            [username, hashedPassword], function(err, result){
                if(err){
                    // PostgreSQL error code 23505 indicates a unique violation, which means the username already exists in the database.
                    // This can happen if two requests try to create the same username at the same time.
                       if (err.code === '23505') {
                        return res.status(409).json({
                            message: 'Username already exists'
                        });
                    }
                    console.log("Unable to query INSERT");
                    return next(err);
                }
                //could chose to redirect to login page or return a success message. For now, we will return a success message.
                return res.status(201).json({
                    message: 'User created successfully'
                });
            });
        });
});

function calculateDuration(req, res, next) {
    if (req.isAuthenticated()) {
        return res.status(400).json({
            message: 'Already logged in'
        });
    }
    if (req.session.gameStartTime > 0) {
        const duration = Date.now() - req.session.gameStartTime;
        req.gameDuration = duration; // Don't want to store the duration in the session since it could be lost.
    } else {
        return res.status(400).json({
            message: 'Game has not started yet'
        });
    }
    next();
}

router.post('/login', calculateDuration, passport.authenticate('local'),
    function (req, res, next) {
        pool.query('INSERT INTO login_attempts (user_id, duration_ms) VALUES ($1, $2)',
        [req.user.id, req.gameDuration], function (err, result) {
            if (err) {
                console.log("Unable to query INSERT");
                return next(err);
            }

            return res.status(200).json({
                message: 'Login successful',
                user: {
                    id: req.user.id,
                    username: req.user.username
                },
                duration: req.gameDuration
            });
        });
});

// Allows the results page to identify the currently logged-in user.
router.get('/session', function (req, res, next) { // Get the current session information to check if the user is authenticated
    if (req.isAuthenticated()) { // Check if the user is authenticated through their session without checking the password again
        return  res.status(200).json({
            message: 'User is authenticated',
            user: {
                id: req.user.id,
                username: req.user.username
            }
        });
    }else {
        return res.status(401).json({
            message: 'User is not authenticated'
        }); 
    }
});

router.post('/logout', function (req, res, next) {
    req.logout(function(err) {
        if (err) {
            return next(err);
        }

        req.session.destroy(function(err) { // Destroy the session on the server side
            if (err) {
                return next(err);
            }

            res.clearCookie('connect.sid');// Clear the session cookie on the client side

            return res.status(200).json({
                message: 'Logout successful'
            });
        });
    });
});



module.exports = router; // Export the router for use in other modules
