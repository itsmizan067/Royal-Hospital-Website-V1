import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function JournalPage() {
  const { slug } = useParams();
  const [articles, setArticles] = useState([]);
  const [article, setArticle] = useState(null);

  useEffect(() => {
    if (slug) {
      api.getArticle(slug).then(setArticle).catch(() => setArticle(null));
    } else {
      api.getJournal().then((d) => setArticles(d.articles)).catch(() => {});
    }
  }, [slug]);

  if (slug && article) {
    return (
      <section className="section-pad">
        <div className="container" style={{ maxWidth: 820, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <Link to="/journal" style={{ fontSize: 14, color: 'var(--slate-muted)' }}>
            ← Back to Health Journal
          </Link>
          <p className="eyebrow">
            {article.category} · {article.date}
          </p>
          <h1 style={{ margin: 0, fontSize: 44, lineHeight: 1.15 }}>{article.title}</h1>
          <img
            src={article.image}
            alt={article.title}
            style={{ width: '100%', height: 360, objectFit: 'cover', borderRadius: 8 }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {article.paragraphs.map((p, i) => (
              <p key={i} style={{ margin: 0, fontSize: 17, lineHeight: 1.75, color: 'var(--navy-deep)' }}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-pad">
      <div className="container">
        <p className="eyebrow" style={{ marginBottom: 14 }}>The health journal</p>
        <h1 style={{ margin: '0 0 36px', fontSize: 50, lineHeight: 1.15 }}>
          Small steps. A healthier everyday.
        </h1>

        <div className="grid-3">
          {articles.map((item) => (
            <Link key={item.slug} to={`/journal/${item.slug}`} className="card doctor-card">
              <img
                src={item.image}
                alt={item.title}
                style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 6 }}
              />
              <p className="eyebrow">
                {item.category} · {item.date}
              </p>
              <h2 style={{ margin: 0, fontSize: 22, lineHeight: 1.25 }}>{item.title}</h2>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--slate-muted)', flex: 1 }}>
                {item.excerpt}
              </p>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--navy)' }}>
                Read story ↗
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
