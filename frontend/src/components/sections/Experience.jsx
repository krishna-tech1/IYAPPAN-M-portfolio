import { useEffect, useRef } from 'react'

export default function Experience({ data }) {
  const content = data?.content || {}
  const items = content.items || []
  const timelineRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.15 }
    )

    const cards = timelineRef.current?.querySelectorAll('.timeline-item')
    cards?.forEach((card) => observer.observe(card))

    return () => observer.disconnect()
  }, [items])

  return (
    <section className="section experience" id="experience">
      <div className="container">
        <div className="section-label">My Journey</div>
        <h2 className="section-title">Work Experience</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', maxWidth: 560 }}>
          A timeline of hands-on roles spanning agri-commodity trading, supply chain, and international project management.
        </p>

        <div className="timeline" ref={timelineRef}>
          {items.map((item, i) => (
            <div key={i} className="timeline-item">
              <div className="timeline-dot" />
              <div className="timeline-card">
                <div className="timeline-period">{item.period}</div>
                <div className="timeline-role">{item.role}</div>
                <div className="timeline-company">{item.company}</div>
                <ul className="timeline-points">
                  {(item.points || []).map((pt, j) => (
                    <li key={j}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
