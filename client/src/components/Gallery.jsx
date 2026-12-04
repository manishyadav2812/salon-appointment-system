const BASE = `${import.meta.env.BASE_URL}services/`;

const PHOTOS = [
  { file: 'haircut', title: 'Haircut & Styling', text: 'Precision cuts and a clean finish.' },
  { file: 'coloring', title: 'Hair Coloring', text: 'Foils, balayage and rich colour.' },
  { file: 'facial', title: 'Facial', text: 'Deep cleanse and a calm reset.' },
  { file: 'manicure', title: 'Manicure', text: 'Shaping, care and polish.' },
  { file: 'bridal', title: 'Bridal Makeup', text: 'Made for the biggest day.' },
  { file: 'spa', title: 'Hair Spa', text: 'Wash, massage and nourish.' }
];

export default function Gallery() {
  return (
    <main className='gallery-page' id='top'>
      <div className='gallery-head'>
        <span className='kicker'>Gallery</span>
        <h1>A look inside the salon</h1>
        <a className='btn btn-outline btn-sm' href='#top'>Back to home</a>
      </div>
      <div className='gallery-grid'>
        {PHOTOS.map((p) => (
          <figure className='gallery-item' key={p.file} tabIndex={0}>
            <img src={`${BASE}${p.file}.jpg`} alt={p.title} loading='lazy' />
            <figcaption>
              <strong>{p.title}</strong>
              <span>{p.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
