import React from 'react';
import { createRoot } from 'react-dom/client';

// The login game puts the time in the URL: /profile.html?duration=4321
// Reading it is the same as Node5-Authentication/public/profile.html
const urlParams = new URLSearchParams(window.location.search);
const duration = urlParams.get('duration'); // in milliseconds

// The server stores every time in milliseconds, this turns it into "4.32s"
function toSeconds(ms) {
  return (ms / 1000).toFixed(2) + 's';
}

// Asking the server who is logged in is based on exam/public/javascripts/whoami.js
// The page itself replaces Node5-Authentication/public/profile.html
const ProfileComponent = () => {
  const [data, setData] = React.useState('');
  const [stats, setStats] = React.useState('');
  const [loggedIn, setLoggedIn] = React.useState(true);

  React.useEffect(() => {
    fetch('/auth/session')
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json(); // assuming response is JSON
      })
      .then(data => {
        console.log(data);
        setData(data);
      })
      .catch(error => {
        setLoggedIn(false); // 401 means nobody is logged in
        console.error('There was a problem with the fetch operation:', error);
      });
  }, []); // Empty dependency array ensures this effect runs only once, after initial render

  // Get the player's stats from the database.
  // This runs every time the profile page loads, and the game sends you here after
  // every successful login, so the stats always include the attempt you just made.
  // Same fetch pattern as Node4-Postgres/public/javascripts/car.js
  React.useEffect(() => {
    fetch('/game/stats')
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json(); // assuming response is JSON
      })
      .then(data => {
        console.log(data);
        setStats(data.stats);
      })
      .catch(error => {
        console.error('There was a problem with the fetch operation:', error);
      });
  }, []); // Empty dependency array ensures this effect runs only once, after initial render

  // Log out button -> tell the server, then go to "page"
  // The server won't start a new game while you're logged in,
  // so Play Again has to log out first too.
  const logout = (page) => {
    fetch('/auth/logout', { method: 'POST' })
      .then(() => {
        window.location.href = page;
      })
      .catch(error => {
        console.error('There was a problem with the fetch operation:', error);
      });
  };

  if (!loggedIn) {
    return (
      <div>
        <h2>You are not logged in.</h2>
        <a className="btn btn-primary" href="/login.html">Log in</a>
      </div>
    );
  }

  // Check if data is not empty before using it (same as Node2-Sessions session.js)
  return (
    <div>
      {data && (
        <>
          <h1>Welcome, {data.user.username}!</h1>
          {duration && (
            // the server gives milliseconds, divide by 1000 to show seconds
            <h2>You logged in in <strong>{(duration / 1000).toFixed(2)} seconds</strong></h2>
          )}
        </>
      )}

      {/* Stats table. The rows are typed out like the table in Node4-Postgres car.js */}
      {stats && stats.total_games > 0 && (
        <table className="table table-bordered" style={{ maxWidth: '400px', margin: '20px auto' }}>
          <thead>
            <tr><th colSpan="2">Your Stats</th></tr>
          </thead>
          <tbody>
            <tr><td>Rank</td><td>#{stats.user_rank}</td></tr>
            <tr><td>Games played</td><td>{stats.total_games}</td></tr>
            <tr><td>Latest time</td><td>{toSeconds(stats.latest_game)}</td></tr>
            <tr><td>Fastest time</td><td>{toSeconds(stats.fastest_game)}</td></tr>
            <tr><td>Slowest time</td><td>{toSeconds(stats.slowest_game)}</td></tr>
            <tr><td>Average time</td><td>{toSeconds(stats.average_game)}</td></tr>
          </tbody>
        </table>
      )}

      {data && (
        <>
          <button className="btn btn-lg btn-primary" onClick={() => logout('/login.html')}>Play Again</button>{' '}
          <button className="btn btn-lg btn-secondary" onClick={() => logout('/')}>Log out</button>
        </>
      )}
    </div>
  );
};

const profile = createRoot(document.getElementById('profile'));
profile.render(<ProfileComponent />);
