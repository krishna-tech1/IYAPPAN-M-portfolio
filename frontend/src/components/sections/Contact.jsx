import { useState } from 'react'
import { Mail, Phone, Linkedin, MapPin } from '../Icons'

export default function Contact({ data }) {
  const content = data?.content || {}
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

  const contactItems = [
    {
      Icon: Mail,
      label: 'Email',
      value: content.email || 'iyappanm2003@gmail.com',
      href: `mailto:${content.email || 'iyappanm2003@gmail.com'}`,
    },
    {
      Icon: Phone,
      label: 'Phone',
      value: content.phone || '+91 9025383869',
      // Convert +91 9025383869 to 919025383869 for WhatsApp Link
      href: `https://wa.me/${(content.phone || '+91 9025383869').replace(/\D/g, '')}`,
      external: true,
    },
    {
      Icon: Linkedin,
      label: 'LinkedIn',
      value: content.linkedin || 'linkedin.com/in/iyappan-m',
      href: `https://${content.linkedin || 'linkedin.com/in/iyappan-m-81bb65329'}`,
      external: true,
    },
    {
      Icon: MapPin,
      label: 'Location',
      value: content.location || 'Tamil Nadu, India',
      href: null,
    },
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    const { name, email, message } = form
    const mailtoLink = `mailto:${content.email || 'iyappanm2003@gmail.com'}?subject=Portfolio Inquiry from ${name}&body=From: ${name}%0AEmail: ${email}%0A%0A${message}`
    window.location.href = mailtoLink
    setSent(true)
    setTimeout(() => setSent(false), 3000)
  }

  return (
    <section className="section contact" id="contact">
      <div className="grain-overlay" />
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="section-label">Get In Touch</div>
        <h2 className="section-title">Let's Connect</h2>
        <p className="contact-tagline">
          {content.tagline || 'Open to conversations on agri-commodity markets, trade opportunities, and business development.'}
        </p>

        <div className="contact-grid">
          <div className="contact-info">
            {contactItems.map(({ Icon, label, value, href, external }, i) =>
              href ? (
                <a
                  key={i}
                  href={href}
                  className="contact-item"
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                >
                  <div className="contact-icon">
                    <Icon style={{ width: 18, height: 18, strokeWidth: label === 'LinkedIn' ? undefined : 1.8 }} />
                  </div>
                  <div>
                    <div className="contact-item-label">{label}</div>
                    <div className="contact-item-value">{value}</div>
                  </div>
                </a>
              ) : (
                <div key={i} className="contact-item">
                  <div className="contact-icon">
                    <Icon style={{ width: 18, height: 18, strokeWidth: 1.8 }} />
                  </div>
                  <div>
                    <div className="contact-item-label">{label}</div>
                    <div className="contact-item-value">{value}</div>
                  </div>
                </div>
              )
            )}
          </div>

          <div className="contact-form-card">
            <h3>Send a Message</h3>
            {sent ? (
              <p style={{ color: 'var(--amber-lt)', textAlign: 'center', padding: '2rem 0' }}>
                Opening your email client...
              </p>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Your Name</label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Message</label>
                  <textarea
                    placeholder="Tell me about your requirement or opportunity..."
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
