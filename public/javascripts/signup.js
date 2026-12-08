import React from 'react';
import { createRoot } from 'react-dom/client';

// Form logic is based on Node6-Render/public/javascripts/madlibs.js (and Node3-Form form.js)
// The page layout (Bootstrap form-signin) is from Node5-Authentication/public/signup.html
const SignupComponent = () => {
  const [formData, setFormData] = React.useState({ username: '', password: '' });
  const [message, setMessage] = React.useState('');
  const [success, setSuccess] = React.useState(false);

  // When you click the Sign up button, sendStuff runs
  // Send formData to the server using fetch('/auth/signup').
  const sendStuff = async (event) => {
    event.preventDefault(); // prevent form default event which refreshes the page
    try {
      const response = await fetch('/auth/signup', {
        method: 'POST',
        headers: {'Content-Type': 'application/json;charset=UTF-8',},
        body: JSON.stringify(formData),
      });
      // The server always sends back { message: '...' }, even for errors
      // (400 = bad input, 409 = username taken, 201 = created), so we show it either way
      const data = await response.json();
      setMessage(data.message);
      setSuccess(response.ok);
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
      {message && !success && <p id="message">{message}</p>}

      {success ? (
        <>
          <h1 className="h3 mb-3 font-weight-normal">{message}!</h1>
          <a className="btn btn-lg btn-primary" href="/login.html">Log in</a>
        </>
      ) : (
        <>
          <h1 className="h3 mb-3 font-weight-normal">Create a new account</h1>
          {/* In the login game you can only click lowercase letters and numbers,
              so the pattern makes sure the account can actually be typed in later.
              maxLength 50 matches the username column in database/schema.sql */}
          <input className="form-control" type="text" name="username" placeholder="User name" maxLength="50"
                 pattern="[a-z0-9]+" title="Only lowercase letters and numbers"
                 value={formData.username} onChange={handleChange} required autoFocus />
          <input className="form-control" type="password" name="password" id="password" placeholder="Password"
                 pattern="[a-z0-9]+" title="Only lowercase letters and numbers"
                 value={formData.password} onChange={handleChange} required />
          <p className="text-muted">Use only lowercase letters and numbers.</p>

          <div className="checkbox mb-3">
            <label><input type="checkbox" onClick={showPassword} /> Show password</label>
          </div>
          <button className="btn btn-lg btn-primary btn-block" type="submit">Sign up</button>

          <div style={{ marginTop: '15px', borderTop: '1px solid #888', paddingTop: '15px' }}>
            Already have an account? <a href="/login.html">Sign In Here</a>
          </div>
        </>
      )}
    </form>
  );
};

const signup = createRoot(document.getElementById('signup'));
signup.render(<SignupComponent />);
