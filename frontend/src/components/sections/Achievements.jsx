import { Trophy, Star, Globe, GraduationCap } from '../Icons'

// Map common achievement emojis to SVG icons
const TROPHY_ICONS = [Trophy, Star, Globe, GraduationCap]

export default function Achievements({ data }) {
  const content = data?.content || {}
  const items = content.items || []

  return (
    <section className="section achievements" id="achievements">
      <div className="container">
        <div className="section-label">Recognition</div>
        <h2 className="section-title">Key Achievements</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '0', maxWidth: 520, fontSize: '0.975rem' }}>
          Milestones that define a career built on hard work, market knowledge, and results.
        </p>

        <div className="achievements-grid">
          {items.map((item, i) => {
            const IconComp = TROPHY_ICONS[i % TROPHY_ICONS.length]
            return (
              <div key={i} className="achievement-card">
                <div className="achievement-trophy">
                  <IconComp style={{ width: 36, height: 36, color: 'var(--amber)', strokeWidth: 1.5 }} />
                </div>
                <div>
                  <div className="achievement-title">{item.title}</div>
                  <div className="achievement-desc">{item.description}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
