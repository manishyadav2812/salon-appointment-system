// Demo mode: an in-browser stand-in for the Express API, used for the GitHub Pages build.
// Data lives in memory and resets on reload. Nothing is sent anywhere.

export const DEMO_USERNAME = 'demo';
export const DEMO_PASSWORD = 'demo123';

const TOKEN = 'demo-session-token';
const OPEN_MIN = 9 * 60;
const CLOSE_MIN = 19 * 60;
const STATUSES = ['Booked', 'Confirmed', 'Completed', 'Cancelled'];

const services = [
  { id: 1, name: 'Haircut & Styling', description: 'A fresh cut and a polished style.', duration_minutes: 45, price: 500 },
  { id: 2, name: 'Hair Coloring', description: 'Refresh your look with a professional color.', duration_minutes: 90, price: 1800 },
  { id: 3, name: 'Facial', description: 'A relaxing cleanse and skin refresh.', duration_minutes: 60, price: 1000 },
  { id: 4, name: 'Manicure', description: 'Nail shaping, cuticle care and polish.', duration_minutes: 40, price: 600 },
  { id: 5, name: 'Bridal Makeup', description: 'A special-occasion makeup session.', duration_minutes: 120, price: 3500 },
  { id: 6, name: 'Hair Spa', description: 'Nourishing treatment for softer, healthier hair.', duration_minutes: 60, price: 1200 }
];

const pad = (n) => String(n).padStart(2, '0');

function dayOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const toMinutes = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

function withService(a) {
  const s = services.find((x) => x.id === a.service_id);
  return { ...a, service_name: s.name, duration_minutes: s.duration_minutes, price: s.price };
}

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

// [id, name, phone, service_id, days from today, time, status, notes]
const SEED = [
  [1, 'Asha Verma', '9876500101', 1, 1, '10:00', 'Confirmed', 'Prefers a layered cut.'],
  [2, 'Meera Nair', '9876500102', 3, 1, '14:00', 'Booked', ''],
  [3, 'Priya Singh', '9876500103', 5, 2, '11:00', 'Booked', 'Trial run before the wedding.'],
  [4, 'Riya Kapoor', '9876500104', 2, 2, '15:00', 'Confirmed', ''],
  [5, 'Neha Joshi', '9876500105', 4, 3, '10:30', 'Booked', ''],
  [6, 'Kavya Rao', '9876500106', 6, 3, '13:00', 'Cancelled', 'Asked to reschedule.'],
  [7, 'Sana Iqbal', '9876500107', 1, -1, '16:00', 'Completed', '']
];

let appointments = SEED.map(([id, name, phone, service_id, day, time, status, notes]) => ({
  id,
  customer_name: name,
  phone,
  service_id,
  appointment_date: dayOffset(day),
  appointment_time: time,
  notes,
  status,
  created_at: new Date().toISOString()
}));
let nextId = SEED.length + 1;

function createAppointment(body) {
  const { customer_name, phone, service_id, appointment_date, appointment_time, notes = '' } = body;
  if (!customer_name?.trim() || !phone?.trim() || !service_id || !appointment_date || !appointment_time) {
    fail(400, 'Please complete all required fields.');
  }
  if (customer_name.trim().length > 80 || phone.trim().length > 25) fail(400, 'Name or phone number is too long.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment_date) || !/^\d{2}:\d{2}$/.test(appointment_time)) {
    fail(400, 'Please choose a valid date and time.');
  }
  const chosen = new Date(`${appointment_date}T${appointment_time}:00`);
  if (Number.isNaN(chosen.getTime()) || chosen <= new Date()) fail(400, 'Please choose a future date and time.');

  const service = services.find((s) => s.id === Number(service_id));
  if (!service) fail(400, 'Please select a valid service.');

  const start = toMinutes(appointment_time);
  const end = start + service.duration_minutes;
  if (start < OPEN_MIN || start >= CLOSE_MIN || end > CLOSE_MIN) {
    fail(400, 'Choose a start time between 9:00 AM and 7:00 PM, allowing time for the service before closing.');
  }
  const overlaps = appointments.some((a) => {
    if (a.status === 'Cancelled' || a.appointment_date !== appointment_date) return false;
    const s = toMinutes(a.appointment_time);
    return start < s + withService(a).duration_minutes && end > s;
  });
  if (overlaps) fail(409, 'That time overlaps another booking. Please choose a different time.');

  const record = {
    id: nextId++,
    customer_name: customer_name.trim(),
    phone: phone.trim(),
    service_id: service.id,
    appointment_date,
    appointment_time,
    notes: String(notes).trim().slice(0, 500),
    status: 'Booked',
    created_at: new Date().toISOString()
  };
  appointments.push(record);
  return withService(record);
}

export async function demoRequest(url, options = {}, token) {
  await new Promise((resolve) => setTimeout(resolve, 150));
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const path = url.split('?')[0];
  const parts = path.split('/').filter(Boolean);
  const admin = token === TOKEN;

  if (method === 'GET' && path === '/services') return services.map((s) => ({ ...s }));

  if (method === 'GET' && path === '/appointments/busy') {
    const cutoff = dayOffset(-1);
    return appointments
      .filter((a) => a.status !== 'Cancelled' && a.appointment_date >= cutoff)
      .map((a) => {
        const w = withService(a);
        return { appointment_date: w.appointment_date, appointment_time: w.appointment_time, duration_minutes: w.duration_minutes };
      });
  }

  if (method === 'POST' && path === '/auth/login') {
    if (body.username === DEMO_USERNAME && body.password === DEMO_PASSWORD) return { token: TOKEN };
    fail(401, 'Incorrect username or password.');
  }
  if (method === 'POST' && path === '/auth/logout') return { message: 'Signed out.' };
  if (method === 'POST' && path === '/appointments') return createAppointment(body);

  if (!admin) fail(401, 'Admin login required.');

  if (method === 'GET' && path === '/appointments') {
    return appointments
      .map(withService)
      .sort((a, b) => b.appointment_date.localeCompare(a.appointment_date) || b.appointment_time.localeCompare(a.appointment_time) || b.id - a.id);
  }

  if (parts[0] === 'appointments' && parts[1]) {
    const id = Number(parts[1]);
    const index = appointments.findIndex((a) => a.id === id);
    if (index === -1) fail(404, 'Appointment not found.');

    if (method === 'PATCH' && parts[2] === 'status') {
      if (!STATUSES.includes(body.status)) fail(400, 'Invalid appointment status.');
      appointments[index] = { ...appointments[index], status: body.status };
      return withService(appointments[index]);
    }
    if (method === 'DELETE' && !parts[2]) {
      appointments = appointments.filter((a) => a.id !== id);
      return { message: 'Appointment deleted.' };
    }
  }

  fail(404, 'Not found.');
}
