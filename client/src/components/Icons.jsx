const PATHS = {
  menu: <path d='M4 7h16M4 12h16M4 17h16' />,
  lock: <><rect x='5' y='11' width='14' height='9' rx='2.5' /><path d='M8 11V8a4 4 0 0 1 8 0v3' /></>,
  home: <><path d='M4 11 12 4l8 7' /><path d='M6 10v10h12V10' /></>,
  image: <><rect x='3.5' y='4.5' width='17' height='15' rx='2.5' /><circle cx='9' cy='10' r='1.8' /><path d='m4 17 5-4.5 4 3.5 3-2.5 4 3.5' /></>,
  arrow: <><path d='M5 12h14' /><path d='m13 6 6 6-6 6' /></>,
  check: <path d='m5 12.5 4.5 4.5L19 7.5' />,
  clock: <><circle cx='12' cy='12' r='9' /><path d='M12 7v5l3 2' /></>,
  phone: <path d='M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z' />,
  calendar: <><rect x='3.5' y='5' width='17' height='15' rx='2.5' /><path d='M3.5 10h17M8 3v4M16 3v4' /></>,
  refresh: <><path d='M20 11a8 8 0 0 0-14.5-4M4 5v3.5h3.5' /><path d='M4 13a8 8 0 0 0 14.5 4M20 19v-3.5h-3.5' /></>,
  trash: <><path d='M4 7h16M10 11v6M14 11v6' /><path d='M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3' /></>,
  user: <><circle cx='12' cy='8' r='4' /><path d='M4 20c1-4 4-6 8-6s7 2 8 6' /></>,
  sparkle: <path d='M12 3c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7z' />,
  close: <path d='M6 6l12 12M18 6 6 18' />,
  pin: <><path d='M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z' /><circle cx='12' cy='9.5' r='2.5' /></>,
  scissors: <><circle cx='6' cy='6' r='3' /><circle cx='6' cy='18' r='3' /><path d='M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12' /></>,
  droplet: <><path d='M12 3S5 10.5 5 15a7 7 0 0 0 14 0C19 10.5 12 3 12 3z' /><path d='M9 15a3 3 0 0 0 3 3' /></>,
  face: <><circle cx='12' cy='13' r='7' /><path d='M19 2.5v4M17 4.5h4M9 12.5q1 1 2 0M13 12.5q1 1 2 0M10 16q2 1.5 4 0' /></>,
  nail: <><rect x='8' y='11' width='8' height='9' rx='2' /><rect x='10' y='8' width='4' height='3' /><rect x='10.5' y='3' width='3' height='5' rx='1' /><path d='M10.5 14v3' /></>,
  lipstick: <><rect x='8' y='12' width='8' height='8' rx='1.5' /><path d='M10 12V8.5l4-3.2V12M8 16h8' /></>,
  lotus: <><path d='M12 20c-4 0-7-2-8-6 3 0 5.5 1 8 3.5C14.5 15 17 14 20 14c-1 4-4 6-8 6z' /><path d='M12 17c-2-2-3-5 0-12 3 7 2 10 0 12z' /></>
};

export function Icon({ name, size = 20, strokeWidth = 1.8, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth={strokeWidth} strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      {PATHS[name] || PATHS.sparkle}
    </svg>
  );
}

/** Pick an icon from the service name. */
export function iconForService(name = '') {
  const n = name.toLowerCase();
  if (n.includes('color') || n.includes('colour')) return 'droplet';
  if (n.includes('spa')) return 'lotus';
  if (n.includes('facial') || n.includes('skin')) return 'face';
  if (n.includes('mani') || n.includes('pedi') || n.includes('nail')) return 'nail';
  if (n.includes('makeup') || n.includes('bridal')) return 'lipstick';
  if (n.includes('hair') || n.includes('cut') || n.includes('style')) return 'scissors';
  return 'sparkle';
}

export function ServiceIcon({ name, size = 30 }) {
  return <Icon name={iconForService(name)} size={size} strokeWidth={1.6} />;
}

export function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox='0 0 48 48' aria-hidden='true'>
      <circle cx='24' cy='24' r='24' fill='#16352f' />
      <g transform='translate(24 25)'>
        <ellipse cx='0' cy='-9' rx='5' ry='9' fill='#e0a63c' />
        <ellipse cx='0' cy='-9' rx='5' ry='9' fill='#f4cdb5' transform='rotate(72)' />
        <ellipse cx='0' cy='-9' rx='5' ry='9' fill='#c8603f' transform='rotate(144)' />
        <ellipse cx='0' cy='-9' rx='5' ry='9' fill='#cfe0cf' transform='rotate(216)' />
        <ellipse cx='0' cy='-9' rx='5' ry='9' fill='#f4cdb5' transform='rotate(288)' />
        <circle r='3.4' fill='#16352f' />
      </g>
    </svg>
  );
}
