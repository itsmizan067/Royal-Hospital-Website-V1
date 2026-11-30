export default function GalleryPage() {
  const photos = [
    { src: '/assets/hero-photo.png', title: 'Patient-first hospital care' },
    { src: '/assets/diagnostics-photo.png', title: 'Ultrasound & modern diagnostics' },
    { src: '/assets/story-photo.png', title: 'Serving Bagmara since 2018' },
    { src: '/assets/journal-diabetes.png', title: 'Preventive health & wellness' },
    { src: '/assets/journal-wellbeing.png', title: 'Family health support' },
    { src: '/assets/journal-healthy-life.png', title: 'Everyday wellbeing' },
  ];

  return (
    <section className="section-pad">
      <div className="container">
        <p className="eyebrow" style={{ marginBottom: 14 }}>Gallery</p>
        <h1 style={{ margin: '0 0 36px', fontSize: 50, lineHeight: 1.15 }}>
          Inside Royal Ultrasound &amp; Hospital.
        </h1>
        <div className="grid-3">
          {photos.map((photo) => (
            <figure key={photo.src} className="card" style={{ margin: 0, padding: 16 }}>
              <img
                src={photo.src}
                alt={photo.title}
                style={{ width: '100%', height: 230, objectFit: 'cover', borderRadius: 6 }}
              />
              <figcaption style={{ fontSize: 14, color: 'var(--navy)', fontWeight: 500 }}>
                {photo.title}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
