import { GraduationCap, BadgeCheck, CheckCircle } from '../Icons'

export default function Education({ data }) {
  const content = data?.content || {}
  const degrees = content.degrees || []
  const certifications = content.certifications || []

  return (
    <section className="section education" id="education">
      <div className="container">
        <div className="section-label">Academic Background</div>
        <h2 className="section-title">Education & Certifications</h2>

        <div className="education-grid">
          <div className="edu-block">
            <h3>
              <GraduationCap style={{ width: 20, height: 20, marginRight: 8, verticalAlign: 'middle', color: 'var(--amber-dk)' }} />
              Degrees & Programmes
            </h3>
            {degrees.map((deg, i) => (
              <div key={i} className="edu-item">
                <div className="edu-degree">{deg.degree}</div>
                <div className="edu-institution">{deg.institution}</div>
                <div className="edu-period">{deg.period}</div>
              </div>
            ))}
          </div>

          <div className="edu-block">
            <h3>
              <BadgeCheck style={{ width: 20, height: 20, marginRight: 8, verticalAlign: 'middle', color: 'var(--amber-dk)' }} />
              Certifications
            </h3>
            <div className="cert-list">
              {certifications.map((cert, i) => (
                <div key={i} className="cert-item">
                  <div className="cert-icon">
                    <CheckCircle style={{ width: 14, height: 14, color: 'var(--forest)', strokeWidth: 2.5 }} />
                  </div>
                  <span>{cert}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
