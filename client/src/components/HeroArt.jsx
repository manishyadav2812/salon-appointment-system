function Leaf({ transform, fill }) {
  return (
    <g transform={transform}>
      <path d='M0 0C20-50 70-80 120-70C110-20 60 10 0 0Z' fill={fill} />
      <path d='M4-2C40-24 80-48 112-66' stroke='#16352f' strokeOpacity='.35' strokeWidth='2' fill='none' strokeLinecap='round' />
    </g>
  );
}

function Star({ x, y, s = 1, delay = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className='twinkle' style={{ animationDelay: `${delay}s` }} fill='#fffaf2' d='M0-14C2-4 4-2 14 0 4 2 2 4 0 14-2 4-4 2-14 0-4-2-2-4 0-14Z' />
    </g>
  );
}

export function HeroArt() {
  const teeth = Array.from({ length: 10 }, (_, i) => 7 + i * 8.6);
  return (
    <svg viewBox='0 0 480 580' role='img' aria-label='Illustration of a salon mirror framed by leaves, scissors and a comb'>
      <defs>
        <linearGradient id='ha-sky' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#f6d5bf' />
          <stop offset='1' stopColor='#e58b66' />
        </linearGradient>
        <linearGradient id='ha-glass' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0' stopColor='#ffffff' stopOpacity='.7' />
          <stop offset='1' stopColor='#ffffff' stopOpacity='.05' />
        </linearGradient>
        <clipPath id='ha-arch'>
          <path d='M44 570V244a196 196 0 0 1 392 0v326z' />
        </clipPath>
      </defs>

      <path d='M20 570V240a220 220 0 0 1 440 0v330z' fill='#16352f' />
      <path d='M44 570V244a196 196 0 0 1 392 0v326z' fill='url(#ha-sky)' />

      <g clipPath='url(#ha-arch)'>
        <circle cx='240' cy='240' r='120' fill='#e0a63c' opacity='.9' />
        <circle cx='240' cy='240' r='156' fill='none' stroke='#fffaf2' strokeOpacity='.55' strokeWidth='3' strokeDasharray='1 11' strokeLinecap='round' />
        <circle cx='240' cy='240' r='190' fill='none' stroke='#fffaf2' strokeOpacity='.3' strokeWidth='2' />

        <rect x='44' y='490' width='392' height='90' fill='#214a41' />
        <path d='M44 490h392' stroke='#e0a63c' strokeWidth='4' />
        <g stroke='#16352f' strokeOpacity='.35' strokeWidth='2'>
          <path d='M120 490l-40 90M200 490l-24 90M280 490l24 90M360 490l40 90' />
        </g>

        <g transform='translate(240 315)'>
          <ellipse cx='0' cy='178' rx='54' ry='9' fill='#0f2621' opacity='.55' />
          <rect x='-7' y='100' width='14' height='78' rx='4' fill='#16352f' />
          <ellipse rx='88' ry='114' fill='#16352f' />
          <ellipse rx='88' ry='114' fill='none' stroke='#e0a63c' strokeWidth='3' transform='scale(.97)' />
          <ellipse rx='77' ry='103' fill='#cfe0cf' />
          <ellipse rx='77' ry='103' fill='url(#ha-glass)' />
          <path d='M-44-40 -8-82M-52-12 -30-38' stroke='#fffaf2' strokeWidth='7' strokeLinecap='round' opacity='.85' />
          <g transform='translate(8 18)' fill='none' stroke='#16352f' strokeWidth='3' strokeLinecap='round' opacity='.55'>
            <path d='M-34 -6q10 -10 22 0' />
            <path d='M12 -6q10 -10 22 0' />
            <path d='M-12 34q12 12 24 0' />
          </g>
        </g>

        <Leaf transform='translate(62 500) rotate(-72)' fill='#a9c1aa' />
        <Leaf transform='translate(62 500) rotate(-40) scale(1.1)' fill='#6f9a82' />
        <Leaf transform='translate(62 500) rotate(-12) scale(.9)' fill='#a9c1aa' />
        <g transform='translate(418 500) scale(-1 1)'>
          <Leaf transform='rotate(-76)' fill='#6f9a82' />
          <Leaf transform='rotate(-44) scale(1.1)' fill='#a9c1aa' />
          <Leaf transform='rotate(-14) scale(.9)' fill='#6f9a82' />
        </g>
      </g>

      <g transform='translate(92 150) rotate(-24)'>
        <g className='float'>
          <path d='M-6 92 16 0M6 92-16 0' stroke='#fffaf2' strokeWidth='6' strokeLinecap='round' fill='none' />
          <circle cx='-15' cy='108' r='15' fill='none' stroke='#c8603f' strokeWidth='6' />
          <circle cx='15' cy='108' r='15' fill='none' stroke='#c8603f' strokeWidth='6' />
          <circle cx='0' cy='66' r='4' fill='#16352f' />
        </g>
      </g>

      <g transform='translate(338 130) rotate(18)'>
        <g className='float float-slow'>
          <rect width='96' height='24' rx='7' fill='#e0a63c' />
          <rect x='6' y='5' width='84' height='5' rx='2.5' fill='#fffaf2' opacity='.45' />
          {teeth.map((x) => <path key={x} d={`M${x} 24v22`} stroke='#e0a63c' strokeWidth='4' strokeLinecap='round' />)}
        </g>
      </g>

      <Star x={380} y={250} s={1.1} delay={0.2} />
      <Star x={110} y={330} s={0.8} delay={1} />
      <Star x={300} y={96} s={0.7} delay={0.6} />
      <Star x={176} y={80} s={1.2} delay={1.4} />
      <circle cx='410' cy='360' r='5' fill='#fffaf2' opacity='.7' />
      <circle cx='70' cy='250' r='4' fill='#fffaf2' opacity='.6' />
    </svg>
  );
}

export function HeroBadge() {
  return (
    <svg className='badge' viewBox='0 0 140 140' aria-hidden='true'>
      <circle cx='70' cy='70' r='68' fill='#e0a63c' />
      <circle cx='70' cy='70' r='34' fill='#16352f' />
      <path d='M70 52c1.6 9 4.8 12.4 14 14-9.2 1.6-12.4 5-14 14-1.6-9-4.8-12.4-14-14 9.2-1.6 12.4-5 14-14z' fill='#e0a63c' />
      <g className='badge-spin'>
        <path id='badge-circle' d='M70 70m-51 0a51 51 0 1 1 102 0a51 51 0 1 1-102 0' fill='none' />
        <text fontSize='11.5' fontWeight='700' letterSpacing='2.4' fill='#16352f'>
          <textPath href='#badge-circle' textLength='312' lengthAdjust='spacing'>OPEN DAILY - 9 AM TO 7 PM - BOOK ONLINE -</textPath>
        </text>
      </g>
    </svg>
  );
}
