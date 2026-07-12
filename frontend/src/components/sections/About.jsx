export default function About({ data, profile }) {
  const content = data?.content || {}
  const paragraphs = content.paragraphs || []

  return (
    <section className="section about" id="about">
      <div className="container">
        <div className="about-grid">
          <div className="about-image-side">
            <div className="about-img-frame">
              <img
                src={profile?.photo_url || '/profile_pic.jpeg'}
                alt={profile?.name || 'Iyappan M'}
                onError={(e) => { e.target.src = '/profile_pic.jpeg' }}
              />
              <div className="about-img-badge">
                <strong>6+</strong>
                Years of Agri-Trade Experience
              </div>
            </div>
          </div>

          <div className="about-text">
            <div className="section-label">About Me</div>
            <h2 className="section-title">
              Rooted in Agriculture,<br />Driven by Trade
            </h2>
            {paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
