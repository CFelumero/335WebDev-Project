import React from 'react';
import { createRoot } from 'react-dom/client';

// Form logic is based on Node6-Render/public/javascripts/madlibs.js (and Node3-Form form.js)
// The page layout (Bootstrap form-signin) is from Node5-Authentication/public/login.html
const LoginComponent = () => {
  const [formData, setFormData] = React.useState({ username: '', password: '' });
  const [message, setMessage] = React.useState('');

  // The backend's /auth/login needs a start time in the session first
  // (see calculateDuration in routes/authentication.js), so we call /game/start
  // once when the page loads. For now this just times how long the login takes.
  // fetch().then().then().catch() like Node4-Postgres/public/javascripts/car.js
  React.useEffect(() => {
    fetch('/game/start', { method: 'POST' })
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json(); // assuming response is JSON
      })
      .then(data => {
        console.log(data);
      })
      .catch(error => {
        console.error('There was a problem with the fetch operation:', error);
      });
  }, []); // Empty dependency array ensures this effect runs only once, after initial render

  // When you click the Sign in button, sendStuff runs
  // Send formData to the server using fetch('/auth/login').
  const sendStuff = async (event) => {
    event.preventDefault(); // prevent form default event which refreshes the page
    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json;charset=UTF-8',},
        body: JSON.stringify(formData),
      });
      // passport sends back a plain 401 "Unauthorized" (not JSON) when the password is wrong
      if (response.status === 401) {
        setMessage('Incorrect username or password.');
        return;
      }
      const data = await response.json(); // assuming response is JSON
      if (!response.ok) {
        setMessage(data.message);
        return;
      }
      // Logged in, go to the profile page (like Node5-Authentication redirecting to profile)
      window.location.href = '/profile.html';
    } catch (error) {
      console.error('There was a problem with the fetch operation:', error);
    }
  };

  // de-structure the event object directly in the function parameters (same as madlibs.js)
  const handleChange = ({ target: { name, value } }) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form className="form-signin" method="post" onSubmit={sendStuff}>
      {/* red error message, like the #message div in Node5-Authentication */}
      {message && <p id="message">{message}</p>}

      <h1 className="h3 mb-3 font-weight-normal">Sign in</h1>
      <input className="form-control" type="text" name="username" placeholder="User name"
             value={formData.username} onChange={handleChange} required autoFocus />
      <input className="form-control" type="password" name="password" id="password" placeholder="Password"
             value={formData.password} onChange={handleChange} required />

      <div className="checkbox mb-3">
        <label><input type="checkbox" onClick={showPassword} /> Show password</label>
      </div>
      <button className="btn btn-lg btn-primary btn-block" type="submit">Sign in</button>

      <div style={{ marginTop: '15px', borderTop: '1px solid #888', paddingTop: '15px' }}>
        Don't have an account! <a href="/signup.html">Sign Up Here</a>
      </div>
    </form>
  );
};

const login = createRoot(document.getElementById('login'));
login.render(<LoginComponent />);
