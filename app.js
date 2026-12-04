var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var session = require('express-session');
var bcrypt = require('bcrypt');
var passport = require('passport');
var LocalStrategy = require('passport-local').Strategy;
const pool = require('./database/db'); // Import the database connection pool


passport.use(new LocalStrategy({
    usernameField: 'username',
    passwordField: 'password'
},
    function (username, password, done) {
        
        // Reject passwords exceeding bcrypt's byte limit.
        if (Buffer.byteLength(password, 'utf8') > 72) {
            return done(null, false, {
                message: 'Incorrect username or password.'
            });
        }

        // Accept usernames regardless of capitalization or accidental surrounding spaces.
        const normalizedUsername = typeof username === 'string' ? username.trim() : '';
        pool.query('SELECT * FROM users WHERE LOWER(username) = LOWER($1)', [normalizedUsername],
            function (err, result) {

            if(err) {
                console.log("SQL error");
                return done(err);
            }
            if (result.rows.length > 0) { // IF username exists, check if the password matches
                let matched = bcrypt.compareSync(password, result.rows[0].password_hash);
                
                if (matched) {
                    return done(null,{
                        id: result.rows[0].id,
                        username: result.rows[0].username
                    });
                }
            }
            return done(null, false,{
                message: 'Incorrect username or password.'
            });

        });
    }
));

// Stores the user ID in the session after successful authentication
passport.serializeUser(function (user, done) {
   return done(null, user.id);
});

// Retrieves the user object from the database using the stored user ID in the session
passport.deserializeUser(function (id, done) {
    pool.query('SELECT id, username FROM users WHERE id = $1',
        [id], function (err, result) {
            if (err) {
                console.log("SQL error");
                return done(err);
            }
            if (result.rows.length > 0) {
                return done(null, result.rows[0]);
            }
            return done(null, false);
        });
});


var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var authenticationRouter = require('./routes/authentication');
var gameRouter = require('./routes/game');

var app = express();

app.use(session({
    secret: process.env.SESSION_SECRET, // Use a secret key from environment variables for signing the session ID cookie
    resave: false, // Avoids resaving the session if it hasn't been modified
    saveUninitialized: false, // Avoids saving empty sessions
}));

app.use(passport.initialize()); // Initializes Passport for authentication
app.use(passport.session()); // Allows passport to retrieve the user from session

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/auth', authenticationRouter);
app.use('/game', gameRouter);

module.exports = app;
