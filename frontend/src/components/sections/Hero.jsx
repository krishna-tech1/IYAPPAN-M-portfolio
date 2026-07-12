export default function Hero({ data, profile }) {
  const content = data?.content || {}
  const tags = content.tags || []

  const handleScroll = (href) => {
    const id = href.replace('#', '')
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero" id="hero">
      <div className="grain-overlay" />
      <div className="container" style={{ width: '100%', position: 'relative', zIndex: 2 }}>
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              Open to Opportunities
            </div>
            <h1 className="hero-name">
              {profile?.name?.split(' ')[0] || 'Iyappan'}{' '}
              <span>{profile?.name?.split(' ')[1] || 'M'}</span>
            </h1>
            <p className="hero-tagline">
              {content.subheadline || profile?.tagline || 'Agri-Commodity Trader'}
            </p>
            <div className="hero-tags">
              {tags.map((tag, i) => (
                <span key={i} className="hero-tag">{tag}</span>
              ))}
            </div>
            <div className="hero-actions">
              <button
                className="btn btn-primary"
                onClick={() => handleScroll('#contact')}
              >
                Let's Connect →
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => handleScroll('#experience')}
              >
                View Journey
              </button>
            </div>
          </div>

          <div className="hero-image-side">
            <div className="hero-photo-wrap">
              <div className="hero-photo-ring" />
              <div className="hero-photo-ring2" />
              <img
                src={profile?.photo_url || '/profile_pic.jpeg'}
                alt={profile?.name || 'Iyappan M'}
                className="hero-photo"
                onError={(e) => { e.target.src = '/profile_pic.jpeg' }}
              />
            </div>
            <div className="hero-stat-cards">
              {(content.stats || [
                { num: '6+', lbl: 'Years Trading' },
                { num: '8.4', lbl: 'CGPA TNAU' },
                { num: '4+', lbl: 'Certifications' }
              ]).map((stat, i) => (
                <div key={i} className="hero-stat">
                  <div className="hero-stat-num">{stat.num}</div>
                  <div className="hero-stat-lbl">{stat.lbl}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="hero-scroll">
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  )
}
