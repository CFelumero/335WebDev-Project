import React from 'react';
import { createRoot } from 'react-dom/client';

// All the characters the player is allowed to click
// .split('') turns the string into an array: ['a', 'b', 'c', ...]
const CHARACTERS = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('');

// Mix up the order of the characters so the player has to hunt for each one.
// .slice() makes a copy first so we never change CHARACTERS itself
// (same idea as squares.slice() in Node1-React/client/App.js)
function shuffle(array) {
  return array.slice().sort(() => Math.random() - 0.5);
}

// One clickable character.
// Based on the Square component from Node1-React/client/App.js
function CharButton({ value, onCharClick }) {
  return (
    <button className="char" onClick={onCharClick}>
      {value}
    </button>
  );
}

const LoginGameComponent = () => {
  const [started, setStarted] = React.useState(false);
  const [startTime, setStartTime] = React.useState(0);
  const [now, setNow] = React.useState(0);
  const [field, setField] = React.useState('username'); // which box the clicks go into
  const [formData, setFormData] = React.useState({ username: '', password: '' });
  const [chars, setChars] = React.useState(shuffle(CHARACTERS));
  const [message, setMessage] = React.useState('');

  // Timer on the screen. Runs again every time "started" changes.
  // The real time is measured by the server (routes/game.js and calculateDuration in
  // routes/authentication.js), this one is only so the player can see the clock.
  React.useEffect(() => {
    if (!started) {
      return;
    }
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 100); // update 10 times a second so the tenths of a second move
    return () => clearInterval(timer); // stop the old timer when the component re-runs this effect
  }, [started]);

  // Start button -> tell the server to start the clock.
  // fetch().then().then().catch() like Node4-Postgres/public/javascripts/car.js
  const startGame = () => {
    fetch('/game/start', { method: 'POST' })
      .then(response => response.json()) // the server always answers with JSON here
      .then(data => {
        console.log(data);
        // "Game already started" means the server clock is already running
        // (for example after refreshing the page), so the player can keep going.
        if (data.message === 'Game started' || data.message === 'Game already started') {
          setStartTime(Date.now());
          setNow(Date.now());
          setStarted(true);
        } else {
          setMessage(data.message); // e.g. "Log out before starting another game"
        }
      })
      .catch(error => {
        console.error('There was a problem with the fetch operation:', error);
      });
  };

  // Clicking a character adds it to whichever box is selected,
  // then shuffles the board again so it doesn't get easy.
  // Spread the previous state, same as handleChange in Node6-Render/public/javascripts/madlibs.js
  function handleCharClick(c) {
    setFormData((prev) => ({ ...prev, [field]: prev[field] + c }));
    setChars(shuffle(CHARACTERS));
  }

  // Remove the last character from the selected box
  function handleBackspace() {
    setFormData((prev) => ({ ...prev, [field]: prev[field].slice(0, -1) }));
  }

  // Log in button -> send username/password to the server.
  // async/await + try/catch like sendStuff in Node6-Render/public/javascripts/madlibs.js
  const sendStuff = async () => {
    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json;charset=UTF-8',},
        body: JSON.stringify(formData),
      });
      // passport sends back a plain 401 "Unauthorized" (not JSON) when the password is wrong
      if (response.status === 401) {
        setMessage('Incorrect username or password. Keep trying, the clock is still running!');
        return;
      }
      const data = await response.json(); // assuming response is JSON
      if (!response.ok) {
        setMessage(data.message);
        return;
      }
      // Send the time to the profile page in the URL,
      // like the ?name= trick in Node5-Authentication/public/profile.html
      window.location.href = '/profile.html?duration=' + data.duration;
    } catch (error) {
      console.error('There was a problem with the fetch operation:', error);
    }
  };

  // Before the game starts, only show the Start button
  if (!started) {
    return (
      <div>
        <h1>The Login Game</h1>
        {message && (
          <p id="message">{message} <a href="/profile.html">Go to your profile</a></p>
        )}
        <p>Click Start, then click the characters to type your username and password.
           The board shuffles after every click, so be quick!</p>
        <button className="btn btn-lg btn-primary" onClick={startGame}>Start</button>
        <div style={{ marginTop: '15px' }}>
          Don't have an account! <a href="/signup.html">Sign Up Here</a>
        </div>
      </div>
    );
  }

  /* Use map to turn the chars array into a list of buttons,
     same as history.map() in Node1-React/client/App.js.
     key={c} works because every character is only in the list once. */
  const charButtons = chars.map((c) => (
    <CharButton key={c} value={c} onCharClick={() => handleCharClick(c)} />
  ));

  return (
    <div>
      {/* (now - startTime) is in milliseconds, divide by 1000 for seconds */}
      <div className="timer">Time: {((now - startTime) / 1000).toFixed(1)}s</div>
      {message && <p id="message">{message}</p>}

      {/* The boxes are readOnly because you can only type by clicking characters.
          Clicking a box picks which one the characters go into. */}
      <div style={{ maxWidth: '330px', margin: 'auto' }}>
        <input className={field === 'username' ? 'form-control active-field' : 'form-control'}
               type="text" placeholder="User name" readOnly
               value={formData.username} onClick={() => setField('username')} />
        <input className={field === 'password' ? 'form-control active-field' : 'form-control'}
               type="password" id="password" placeholder="Password" readOnly
               value={formData.password} onClick={() => setField('password')} />
        <label><input type="checkbox" onClick={showPassword} /> Show password</label>
      </div>

      <p>Typing into: <strong>{field}</strong></p>

      <div className="char-board">
        {charButtons}
      </div>

      <button className="btn btn-secondary" onClick={handleBackspace}>Backspace</button>{' '}
      <button className="btn btn-secondary" onClick={() => setField(field === 'username' ? 'password' : 'username')}>
        Switch Box
      </button>{' '}
      <button className="btn btn-success" onClick={sendStuff}>Log in</button>
    </div>
  );
};

const login = createRoot(document.getElementById('login'));
login.render(<LoginGameComponent />);
