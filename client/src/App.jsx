import { useEffect, useMemo, useState } from 'react';
import { request, getToken, setToken, DEMO } from './api';
import { money, prettyDate, prettyTime, todayString } from './utils/format';
import { Icon, LogoMark, ServiceIcon } from './components/Icons';
import { HeroArt, HeroBadge } from './components/HeroArt';
import Gallery from './components/Gallery';
import AdminLogin from './components/AdminLogin';
import DemoNote, { DemoBar } from './components/DemoNote';

const STATUSES = ['Booked', 'Confirmed', 'Completed', 'Cancelled'];
const OPEN_MIN = 9 * 60;
const CLOSE_MIN = 19 * 60;

// 9:00 AM to 6:30 PM in 30 minute steps
const TIME_SLOTS = Array.from({ length: 20 }, (_, i) => {
  const minutes = OPEN_MIN + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});

const EMPTY_FORM = { customer_name: '', phone: '', appointment_date: '', appointment_time: '', notes: '' };
const toMinutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const STEPS = [
  { icon: 'sparkle', title: 'Choose a service', text: 'Browse the menu and tap the treatment you want.' },
  { icon: 'calendar', title: 'Pick a day and time', text: 'Open slots update for the service you picked.' },
  { icon: 'check', title: 'Show up and relax', text: 'Your booking is saved. We take it from there.' }
];

export default function App() {
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedService, setSelectedService] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [filter, setFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const getRoute = () => {
    const hash = window.location.hash;
    if (hash.startsWith('#/gallery')) return 'gallery';
    if (hash.startsWith('#/admin')) return 'admin';
    return 'home';
  };
  const [route, setRoute] = useState(getRoute);
  const [menuOpen, setMenuOpen] = useState(false);
  const [admin, setAdmin] = useState(() => Boolean(getToken()));
  const [busy, setBusy] = useState([]);

  useEffect(() => {
    const onExpired = () => {
      setAdmin(false);
      setAppointments([]);
      setMessage({ type: 'error', text: 'Your session expired. Please sign in again.' });
    };
    window.addEventListener('auth-expired', onExpired);
    return () => window.removeEventListener('auth-expired', onExpired);
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onHash = () => { setRoute(getRoute()); setMenuOpen(false); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (route === 'gallery' || route === 'admin') { window.scrollTo(0, 0); return; }
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, [route]);

  async function loadData() {
    setLoading(true);
    try {
      const [serviceData, busyData] = await Promise.all([request('/services'), request('/appointments/busy')]);
      setServices(serviceData);
      setBusy(busyData);
      if (getToken()) {
        try {
          setAppointments(await request('/appointments'));
        } catch (error) {
          if (error.status !== 401) throw error;
        }
      }
      setSelectedService((current) => current || String(serviceData[0]?.id || ''));
    } catch (error) {
      setMessage({ type: 'error', text: `${error.message} Check that the backend is running on port 5000.` });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(timer);
  }, [message]);

  const selected = services.find((s) => String(s.id) === String(selectedService));
  const minPrice = services.length ? Math.min(...services.map((s) => s.price)) : null;

  const counts = useMemo(() => {
    const c = { All: appointments.length };
    STATUSES.forEach((s) => { c[s] = appointments.filter((a) => a.status === s).length; });
    return c;
  }, [appointments]);

  const visibleAppointments = useMemo(() => appointments.filter((item) => {
    const matchesStatus = filter === 'All' || item.status === filter;
    const matchesDate = !dateFilter || item.appointment_date === dateFilter;
    return matchesStatus && matchesDate;
  }), [appointments, filter, dateFilter]);

  function slotUnavailable(slot) {
    if (!form.appointment_date || !selected) return false;
    const start = toMinutes(slot);
    const end = start + Number(selected.duration_minutes);
    if (end > CLOSE_MIN) return true;
    if (new Date(`${form.appointment_date}T${slot}:00`) <= new Date()) return true;
    return busy.some((a) => {
      if (a.status === 'Cancelled' || a.appointment_date !== form.appointment_date) return false;
      const s = toMinutes(a.appointment_time);
      return start < s + Number(a.duration_minutes) && end > s;
    });
  }

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value, ...(name === 'appointment_date' ? { appointment_time: '' } : {}) }));
  };

  function chooseService(id) {
    setSelectedService(String(id));
    setForm((current) => ({ ...current, appointment_time: '' }));
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function bookAppointment(event) {
    event.preventDefault();
    if (!form.appointment_time) {
      setMessage({ type: 'error', text: 'Please choose a date and an open time slot.' });
      return;
    }
    setSaving(true);
    try {
      await request('/appointments', { method: 'POST', body: JSON.stringify({ ...form, service_id: Number(selectedService) }) });
      setMessage({ type: 'success', text: 'Booking confirmed. We will see you then.' });
      setForm(EMPTY_FORM);
      await loadData();
      if (getToken()) document.getElementById('appointments')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(id, status) {
    try {
      await request(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      await loadData();
      setMessage({ type: 'success', text: `Appointment marked ${status.toLowerCase()}.` });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  async function deleteAppointment(id) {
    if (!window.confirm('Delete this appointment permanently?')) return;
    try {
      await request(`/appointments/${id}`, { method: 'DELETE' });
      await loadData();
      setMessage({ type: 'success', text: 'Appointment deleted.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  async function login(username, password) {
    const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
    setToken(data.token);
    setAdmin(true);
    await loadData();
    setMessage({ type: 'success', text: 'Signed in as admin.' });
    window.location.hash = '#appointments';
  }

  async function logout() {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {
      /* the token may already be gone */
    }
    setToken(null);
    setAdmin(false);
    setAppointments([]);
    setFilter('All');
    setDateFilter('');
    setMessage({ type: 'success', text: 'Signed out.' });
    if (window.location.hash === '#appointments') window.location.hash = '#top';
  }

  const marquee = services.length ? [...services, ...services] : [];

  return (
    <div className='page'>
      {message && (
        <div className={`toast toast-${message.type}`} role='status'>
          <Icon name={message.type === 'success' ? 'check' : 'close'} size={18} strokeWidth={2.4} />
          <span>{message.text}</span>
          <button type='button' aria-label='Dismiss message' onClick={() => setMessage(null)}><Icon name='close' size={16} /></button>
        </div>
      )}

      {DEMO && <DemoBar />}

      <header className='header'>
        <a className='brand' href='#top'>
          <LogoMark size={42} />
          <span className='brand-text'><strong>Blush &amp; Bloom</strong><small>Hair - Skin - Nails</small></span>
        </a>
        <button type='button' className='menu-toggle' aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls='site-nav' onClick={() => setMenuOpen((o) => !o)}>
          <Icon name={menuOpen ? 'close' : 'menu'} size={22} strokeWidth={2.2} />
        </button>
        <nav id='site-nav' className={`nav ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen(false)}>
          <a href='#top'>Home</a>
          <a href='#services'>Services</a>
          <a href='#how'>How it works</a>
          <a href='#/gallery'>Gallery</a>
          {admin ? (
            <>
              <a href='#appointments'>Appointments</a>
              <button type='button' className='nav-link-btn' onClick={logout}>Sign out</button>
            </>
          ) : (
            <a href='#/admin'>Admin</a>
          )}
          <a className='btn btn-terra btn-sm' href='#booking'>Book now</a>
        </nav>
      </header>

      {route === 'gallery' ? <Gallery /> : route === 'admin' ? <AdminLogin admin={admin} onLogin={login} /> : (
      <main id='top'>
        <section className='hero'>
          <div className='hero-copy'>
            <span className='pill'><span className='pulse' /> Now booking, open daily</span>
            <h1>Your best look, <span className='mark'>booked</span> in a minute.</h1>
            <p className='lede'>Cuts, colour, facials, nails and bridal makeup from a team that takes its time. Pick a treatment, choose a slot, and we will have the chair ready.</p>
            <div className='hero-cta'>
              <a className='btn btn-terra' href='#booking'>Book an appointment <Icon name='arrow' size={18} /></a>
              <a className='btn btn-outline' href='#services'>See the menu</a>
            </div>
            <dl className='stats'>
              <div><dt>Treatments</dt><dd>{services.length || '-'}</dd></div>
              <div><dt>Starting at</dt><dd>{minPrice !== null ? money(minPrice) : '-'}</dd></div>
              <div><dt>Open</dt><dd>9 AM to 7 PM</dd></div>
            </dl>
          </div>
          <div className='hero-art'>
            <HeroArt />
            <HeroBadge />
          </div>
        </section>

        {marquee.length > 0 && (
          <div className='marquee' aria-hidden='true'>
            <div className='marquee-track'>
              {marquee.map((s, i) => (
                <span className='marquee-item' key={`${s.id}-${i}`}>{s.name}<Icon name='sparkle' size={20} strokeWidth={1.6} /></span>
              ))}
            </div>
          </div>
        )}

        <section className='section' id='services'>
          <div className='section-head'>
            <span className='kicker'>The menu</span>
            <h2>Treatments made to feel good</h2>
            <p>Tap any service to start your booking. Prices are in rupees and durations are approximate.</p>
          </div>
          <div className='service-grid'>
            {services.map((service, index) => {
              const isSelected = String(selectedService) === String(service.id);
              return (
                <button type='button' key={service.id} className={`service-card ${isSelected ? 'is-selected' : ''}`} aria-pressed={isSelected} onClick={() => chooseService(service.id)}>
                  <span className={`tile tone-${index % 4}`}><ServiceIcon name={service.name} size={32} /></span>
                  {isSelected && <span className='chip chip-selected'><Icon name='check' size={14} strokeWidth={2.6} /> Selected</span>}
                  <span className='service-name'>{service.name}</span>
                  <span className='service-desc'>{service.description}</span>
                  <span className='service-foot'>
                    <span className='service-meta'><span className='service-price'>{money(service.price)}</span><span className='service-time'><Icon name='clock' size={15} /> {service.duration_minutes} min</span></span>
                    <span className='go'><Icon name='arrow' size={18} /></span>
                  </span>
                </button>
              );
            })}
          </div>
          {!loading && services.length === 0 && <p className='empty'>No services found. Check that the backend is running.</p>}
        </section>

        <section className='section section-sand' id='how'>
          <div className='section-head center'>
            <span className='kicker'>Simple by design</span>
            <h2>Three steps to a better day</h2>
          </div>
          <ol className='steps'>
            {STEPS.map((step, i) => (
              <li className='step' key={step.title}>
                <span className='step-num'>0{i + 1}</span>
                <span className='step-icon'><Icon name={step.icon} size={26} strokeWidth={1.6} /></span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className='booking' id='booking'>
          <svg className='booking-wave' viewBox='0 0 1440 80' preserveAspectRatio='none' aria-hidden='true'><path d='M0 0h1440v30c-240 50-480 50-720 20S240 10 0 40z' fill='#f1e7d6' /></svg>
          <div className='booking-inner'>
            <aside className='booking-side'>
              <span className='kicker kicker-light'>Reserve your spot</span>
              <h2>Book your visit</h2>
              <p>Choose a day and we will show you the times that are still open for your treatment.</p>
              {selected && (
                <div className='picked'>
                  <span className={`tile tile-lg tone-${Math.max(0, services.indexOf(selected)) % 4}`}><ServiceIcon name={selected.name} size={38} /></span>
                  <div>
                    <small>Your treatment</small>
                    <strong>{selected.name}</strong>
                    <span className='picked-meta'><Icon name='clock' size={15} /> {selected.duration_minutes} min <i className='dot' /> {money(selected.price)}</span>
                  </div>
                </div>
              )}
              <ul className='perks'>
                <li><Icon name='check' size={18} strokeWidth={2.4} /> Taken times are greyed out for you</li>
                <li><Icon name='check' size={18} strokeWidth={2.4} /> No account or payment needed</li>
                <li><Icon name='pin' size={18} /> Walk in at your booked time</li>
              </ul>
            </aside>

            <form className='form' onSubmit={bookAppointment}>
              <div className='field'>
                <label htmlFor='service_id'>Treatment</label>
                <select id='service_id' value={selectedService} onChange={(e) => { setSelectedService(e.target.value); setForm((c) => ({ ...c, appointment_time: '' })); }} required>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name} - {money(s.price)}</option>)}
                </select>
              </div>
              <div className='field-row'>
                <div className='field'>
                  <label htmlFor='customer_name'>Your name</label>
                  <div className='input'><Icon name='user' size={18} /><input id='customer_name' name='customer_name' value={form.customer_name} onChange={updateForm} placeholder='Full name' maxLength='80' autoComplete='name' required /></div>
                </div>
                <div className='field'>
                  <label htmlFor='phone'>Phone</label>
                  <div className='input'><Icon name='phone' size={18} /><input id='phone' name='phone' type='tel' value={form.phone} onChange={updateForm} placeholder='Mobile number' maxLength='25' autoComplete='tel' required /></div>
                </div>
              </div>
              <div className='field'>
                <label htmlFor='appointment_date'>Date</label>
                <div className='input'><Icon name='calendar' size={18} /><input id='appointment_date' type='date' name='appointment_date' min={todayString} value={form.appointment_date} onChange={updateForm} required /></div>
              </div>
              <div className='field'>
                <label id='slots-label'>Time</label>
                {!form.appointment_date ? (
                  <p className='hint'>Choose a date to see open times.</p>
                ) : (
                  <div className='slots' role='group' aria-labelledby='slots-label'>
                    {TIME_SLOTS.map((slot) => {
                      const off = slotUnavailable(slot);
                      return (
                        <button type='button' key={slot} className='slot' disabled={off} aria-pressed={form.appointment_time === slot} onClick={() => setForm((c) => ({ ...c, appointment_time: slot }))}>
                          {prettyTime(slot)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className='field'>
                <label htmlFor='notes'>Notes <span className='optional'>optional</span></label>
                <textarea id='notes' name='notes' value={form.notes} onChange={updateForm} placeholder='Anything your stylist should know?' maxLength='500' rows='3' />
              </div>
              <button className='btn btn-terra btn-block' type='submit' disabled={saving || !services.length}>
                {saving ? 'Booking...' : 'Confirm booking'} <Icon name='arrow' size={18} />
              </button>
            </form>
          </div>
        </section>

        {admin && (
        <section className='section' id='appointments'>
          <div className='section-head'>
            <span className='kicker'>Front desk</span>
            <h2>Appointments</h2>
            <p>{counts.Booked + counts.Confirmed} upcoming, {counts.All} in total.</p>
          </div>

          <div className='toolbar'>
            <div className='tabs' role='group' aria-label='Filter by status'>
              {['All', ...STATUSES].map((s) => (
                <button type='button' key={s} className={`tab ${filter === s ? 'is-active' : ''}`} aria-pressed={filter === s} onClick={() => setFilter(s)}>
                  {s} <span className='count'>{counts[s]}</span>
                </button>
              ))}
            </div>
            <div className='toolbar-right'>
              <div className='input input-sm'><Icon name='calendar' size={16} /><input type='date' aria-label='Filter by date' value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} /></div>
              {dateFilter && <button type='button' className='link-btn' onClick={() => setDateFilter('')}>Clear date</button>}
              <button type='button' className='btn btn-outline btn-sm' onClick={loadData}><Icon name='refresh' size={16} /> Refresh</button>
            </div>
          </div>

          {loading ? (
            <p className='empty'>Loading appointments...</p>
          ) : visibleAppointments.length === 0 ? (
            <div className='empty-card'>
              <svg width='84' height='84' viewBox='0 0 84 84' aria-hidden='true'>
                <circle cx='42' cy='42' r='40' fill='#f1e7d6' />
                <rect x='22' y='26' width='40' height='36' rx='6' fill='#fffaf2' stroke='#16352f' strokeWidth='2.5' />
                <path d='M22 38h40M32 20v10M52 20v10' stroke='#16352f' strokeWidth='2.5' strokeLinecap='round' />
                <circle cx='42' cy='50' r='5' fill='#e0a63c' />
              </svg>
              <strong>Nothing here yet</strong>
              <p>No appointments match these filters.</p>
              <a className='btn btn-terra btn-sm' href='#booking'>Book a visit</a>
            </div>
          ) : (
            <div className='table-wrap'>
              <table className='table'>
                <thead><tr><th>Client</th><th>Treatment</th><th>When</th><th>Status</th><th><span className='sr-only'>Actions</span></th></tr></thead>
                <tbody>
                  {visibleAppointments.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className='client'>
                          <span className={`avatar tone-${item.id % 4}`}>{item.customer_name.trim().charAt(0).toUpperCase()}</span>
                          <span><b>{item.customer_name}</b><span className='sub'>{item.phone}</span></span>
                        </div>
                      </td>
                      <td><b>{item.service_name}</b><span className='sub'>{money(item.price)} &middot; {item.duration_minutes} min</span></td>
                      <td><b>{prettyDate(item.appointment_date)}</b><span className='sub'>{prettyTime(item.appointment_time)}</span></td>
                      <td><span className={`status status-${item.status.toLowerCase()}`}>{item.status}</span></td>
                      <td>
                        <div className='row-actions'>
                          <select aria-label={`Change status for ${item.customer_name}`} value={item.status} onChange={(e) => changeStatus(item.id, e.target.value)}>
                            {STATUSES.map((s) => <option key={s}>{s}</option>)}
                          </select>
                          <button type='button' className='icon-btn' aria-label={`Delete appointment for ${item.customer_name}`} title='Delete' onClick={() => deleteAppointment(item.id)}><Icon name='trash' size={17} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className='fineprint'>Admin credentials are hardcoded for now. Replace them before putting this online.</p>
        </section>
        )}
      </main>
      )}

      {DEMO && <DemoNote />}

      <footer className='footer'>
        <div className='footer-inner'>
          <div className='footer-brand'>
            <LogoMark size={46} />
            <div><strong>Blush &amp; Bloom</strong><span>Hair - Skin - Nails</span></div>
          </div>
          <div className='footer-col'><b>Hours</b><span>Open daily</span><span>9:00 AM to 7:00 PM</span></div>
          <div className='footer-col'><b>Explore</b><a href='#services'>Services</a><a href='#/gallery'>Gallery</a><a href='#booking'>Book a visit</a>{admin ? <a href='#appointments'>Appointments</a> : <a href='#/admin'>Admin login</a>}</div>
        </div>
        <div className='footer-base'>&copy; {new Date().getFullYear()} Blush &amp; Bloom. Made with care.</div>
      </footer>
    </div>
  );
}
