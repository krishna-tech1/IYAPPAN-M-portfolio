import { Wheat, Link2, TrendingUp, ClipboardList } from '../Icons'

const ICONS = {
  '🌾': Wheat,
  '🔗': Link2,
  '📈': TrendingUp,
  '🌍': ClipboardList,
}

// Fallback order for icon assignment if data uses emojis or index
const DEFAULT_ICONS = [Wheat, Link2, TrendingUp, ClipboardList]

export default function Expertise({ data }) {
  const content = data?.content || {}
  const items = content.items || []

  return (
    <section className="section expertise" id="expertise">
      <div className="grain-overlay" />
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="section-label">Core Strengths</div>
        <h2 className="section-title">Areas of Expertise</h2>
        <p style={{ color: 'rgba(245,240,232,0.6)', marginBottom: '3rem', maxWidth: 540, fontSize: '0.975rem' }}>
          Built from years of direct market exposure, ground-level trade operations, and cross-functional project experience.
        </p>
        <div className="expertise-grid">
          {items.map((item, i) => {
            const IconComp = ICONS[item.icon] || DEFAULT_ICONS[i % DEFAULT_ICONS.length]
            return (
              <div key={i} className="expertise-card">
                <div className="expertise-icon">
                  <IconComp style={{ width: 26, height: 26, strokeWidth: 1.6 }} />
                </div>
                <div className="expertise-card-title">{item.title}</div>
                <div className="expertise-card-desc">{item.description}</div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
