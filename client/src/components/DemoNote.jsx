import { Icon } from './Icons';

const REPO = 'https://github.com/manishyadav2812/salon-appointment-system';

export function DemoBar() {
  return (
    <div className='demo-bar' role='note'>
      <Icon name='sparkle' size={16} />
      <span>Demo version with sample data, kept in this tab only.</span>
      <a href='#demo-note'>Run it fully</a>
    </div>
  );
}

export default function DemoNote() {
  return (
    <section className='demo-note' id='demo-note'>
      <h2>About this demo</h2>
      <p>This page runs on built-in sample data, so there is no server behind it. Bookings you make here live in your browser tab and disappear when you reload. The admin view works too: sign in with demo / demo123.</p>
      <p>To run the full app with the real Express API and a saved SQLite database, clone the repository (Node.js 18 or newer):</p>
      <pre><code>{`git clone ${REPO}.git
cd salon-appointment-system
npm run install:all
npm run dev:server   # terminal 1, API on port 5000
npm run dev:client   # terminal 2, site on port 5173`}</code></pre>
      <a className='btn btn-terra btn-sm' href={REPO} target='_blank' rel='noreferrer'>View on GitHub <Icon name='arrow' size={16} /></a>
    </section>
  );
}
