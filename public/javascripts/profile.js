import React from 'react';
import { createRoot } from 'react-dom/client';

// Asking the server who is logged in is based on exam/public/javascripts/whoami.js
// The page itself replaces Node5-Authentication/public/profile.html
const ProfileComponent = () => {
  const [data, setData] = React.useState('');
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

  // Log out button -> tell the server, then go back home
  const logout = () => {
    fetch('/auth/logout', { method: 'POST' })
      .then(() => {
        window.location.href = '/';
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
          <h2>Welcome to your profile!</h2>
          <br />
          <button className="btn btn-lg btn-secondary" onClick={logout}>Log out</button>
        </>
      )}
    </div>
  );
};

const profile = createRoot(document.getElementById('profile'));
profile.render(<ProfileComponent />);
