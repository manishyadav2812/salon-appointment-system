import { useState } from 'react';
import { Icon } from './Icons';
import { DEMO } from '../api';
import { DEMO_USERNAME, DEMO_PASSWORD } from '../demoApi';

export default function AdminLogin({ admin, onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setWorking(true);
    try {
      await onLogin(username.trim(), password);
    } catch (err) {
      setError(err.message);
      setWorking(false);
    }
  }

  if (admin) {
    return (
      <main className='login-page' id='top'>
        <div className='login-card'>
          <span className='login-badge'><Icon name='check' size={26} strokeWidth={2.4} /></span>
          <h1>You are signed in</h1>
          <p>Bookings are managed from the appointments section.</p>
          <a className='btn btn-terra' href='#appointments'>Open appointments <Icon name='arrow' size={18} /></a>
        </div>
      </main>
    );
  }

  return (
    <main className='login-page' id='top'>
      <div className='login-card'>
        <span className='login-badge'><Icon name='lock' size={26} /></span>
        <h1>Admin sign in</h1>
        <p>Only the salon admin can view and manage appointments.</p>
        {DEMO && <p className='demo-hint'>Demo login: <b>{DEMO_USERNAME}</b> / <b>{DEMO_PASSWORD}</b></p>}
        <form className='login-form' onSubmit={submit}>
          <div className='field'>
            <label htmlFor='admin_username'>Username</label>
            <div className='input'><Icon name='user' size={18} /><input id='admin_username' value={username} onChange={(e) => setUsername(e.target.value)} autoComplete='username' required /></div>
          </div>
          <div className='field'>
            <label htmlFor='admin_password'>Password</label>
            <div className='input'><Icon name='lock' size={18} /><input id='admin_password' type='password' value={password} onChange={(e) => setPassword(e.target.value)} autoComplete='current-password' required /></div>
          </div>
          {error && <p className='form-error' role='alert'>{error}</p>}
          <button className='btn btn-terra btn-block' type='submit' disabled={working}>{working ? 'Signing in...' : 'Sign in'} <Icon name='arrow' size={18} /></button>
        </form>
        <a className='back-link' href='#top'>Back to the website</a>
      </div>
    </main>
  );
}
