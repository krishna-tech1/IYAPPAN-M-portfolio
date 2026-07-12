import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getAllContent, updateSection, updateProfile, uploadPhoto } from '../api'
import {
  User, Home, FileText, Briefcase, Zap, BookOpen, Trophy, Mail,
  Globe, LogOut, Save, Upload, ImageIcon, Plus, X, Lock, GraduationCap, BadgeCheck
} from '../components/Icons'

// ── Toast ──────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className={`toast ${type}`}>
      {type === 'success' ? '✅' : '❌'} {message}
    </div>
  )
}

// ── Sidebar ────────────────────────────────────────────────
const NAV = [
  { key: 'profile', label: 'Profile & Photo', Icon: User },
  { key: 'hero', label: 'Hero Section', Icon: Home },
  { key: 'about', label: 'About', Icon: FileText },
  { key: 'experience', label: 'Experience', Icon: Briefcase },
  { key: 'expertise', label: 'Expertise', Icon: Zap },
  { key: 'education', label: 'Education', Icon: BookOpen },
  { key: 'achievements', label: 'Achievements', Icon: Trophy },
  { key: 'contact', label: 'Contact', Icon: Mail },
]

function Sidebar({ active, setActive }) {
  const navigate = useNavigate()
  const username = localStorage.getItem('admin_user') || 'Admin'
  const [isOpen, setIsOpen] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    navigate('/admin')
  }

  const selectNav = (key) => {
    setActive(key)
    setIsOpen(false)
  }

  return (
    <>
      {/* Mobile Top Header for Admin Panel */}
      <div className="admin-mobile-header">
        <div className="admin-mobile-logo">Iyappan<span>.</span>M</div>
        <button 
          className={`admin-menu-toggle ${isOpen ? 'open' : ''}`}
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle admin menu"
        >
          <span className="bar"></span>
          <span className="bar"></span>
          <span className="bar"></span>
        </button>
      </div>

      <aside className={`admin-sidebar ${isOpen ? 'mobile-active' : ''}`}>
        <div className="admin-sidebar-head">
          <div className="admin-sidebar-logo">Iyappan<span>.</span>M</div>
          <div className="admin-sidebar-sub">Admin Panel</div>
        </div>
        <nav className="admin-nav">
          <div className="admin-nav-section">Sections</div>
          {NAV.map((item) => (
            <button
              key={item.key}
              className={`admin-nav-item ${active === item.key ? 'active' : ''}`}
              onClick={() => selectNav(item.key)}
            >
              <span className="admin-nav-icon">
                <item.Icon style={{ width: 16, height: 16 }} />
              </span>
              {item.label}
            </button>
          ))}
          <div className="admin-nav-section" style={{ marginTop: '1rem' }}>Quick Links</div>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="admin-nav-item"
            style={{ display: 'flex', textDecoration: 'none' }}
          >
            <span className="admin-nav-icon"><Globe style={{ width: 16, height: 16 }} /></span>
            View Portfolio
          </a>
        </nav>
        <div className="admin-sidebar-footer">
          <div style={{ fontSize: '0.75rem', color: 'rgba(245,240,232,0.4)', marginBottom: '0.75rem' }}>
            Logged in as <strong style={{ color: 'rgba(245,240,232,0.7)' }}>{username}</strong>
          </div>
          <button className="admin-logout-btn" onClick={handleLogout}>
            <LogOut style={{ width: 15, height: 15 }} /> Logout
          </button>
        </div>
      </aside>

      {/* Overlay to close sidebar on click */}
      {isOpen && <div className="admin-sidebar-overlay" onClick={() => setIsOpen(false)} />}
    </>
  )
}

// Helper to compress image file using Canvas before upload
const compressImage = (file, maxWidth = 1000, maxHeight = 1000, quality = 0.7) => {
  return new Promise((resolve, reject) => {
    // Only compress image formats
    if (!file.type.startsWith('image/')) {
      resolve(file)
      return
    }
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target.result
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height)
            height = maxHeight
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file) // fallback to original file if blob fails
              return
            }
            const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
              type: 'image/jpeg',
              lastModified: Date.now(),
            })
            resolve(compressedFile)
          },
          'image/jpeg',
          quality
        )
      }
      img.onerror = () => resolve(file)
    }
    reader.onerror = () => resolve(file)
  })
}

// ── Profile Editor ─────────────────────────────────────────
function ProfileEditor({ profile, onSave, onToast }) {
  const [form, setForm] = useState({ name: '', tagline: '', photo_url: '' })
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (profile) {
      setForm({ name: profile.name || '', tagline: profile.tagline || '', photo_url: profile.photo_url || '' })
    }
  }, [profile])

  const handleFileUpload = async (file) => {
    if (!file) return
    setUploading(true)
    try {
      // Compress the image before uploading to stay well within Vercel's 4.5MB limit
      const compressedFile = await compressImage(file)
      const { data } = await uploadPhoto(compressedFile)
      setForm((f) => ({ ...f, photo_url: data.url }))
      onToast('Photo uploaded successfully!', 'success')
      onSave({ ...form, photo_url: data.url })
    } catch (err) {
      onToast('Photo upload failed: ' + (err.response?.data?.error || err.message), 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateProfile(form)
      onToast('Profile saved!', 'success')
      onSave(form)
    } catch (err) {
      onToast('Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="editor-card">
        <div className="editor-card-title">👤 Profile Photo</div>
        <div
          className={`photo-upload-area ${dragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFileUpload(e.dataTransfer.files[0]) }}
        >
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFileUpload(e.target.files[0])}
          />
          {form.photo_url && (
            <img
              src={form.photo_url}
              alt="Profile preview"
              className="photo-preview"
              onError={(e) => { e.target.src = '/profile_pic.jpeg' }}
            />
          )}
          <div className="photo-upload-text">
            {uploading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', color: 'var(--amber-dk)' }}>
                <span className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                Uploading to Cloudinary...
              </span>
            ) : (
              <>
                <Upload style={{ width: 28, height: 28, color: 'var(--text-lt)', margin: '0 auto 0.5rem', display: 'block' }} />
                <strong>Click or drag & drop</strong> to upload a new photo
                <br />
                <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>Max 5MB &middot; JPG, PNG, WEBP</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="editor-card">
        <div className="editor-card-title"><User style={{ width: 16, height: 16, marginRight: 6, verticalAlign: 'middle' }} /> Profile Info</div>
        <div className="editor-field">
          <label className="editor-label">Full Name</label>
          <input
            className="editor-input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Iyappan M"
          />
        </div>
        <div className="editor-field">
          <label className="editor-label">Tagline</label>
          <input
            className="editor-input"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="Agri-Commodity Trader | ..."
          />
        </div>
        <button className="admin-save-btn" onClick={handleSave} disabled={saving}>
          {saving ? <><span className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} /> Saving...</> : <><Save style={{ width: 14, height: 14 }} /> Save Profile</>}
        </button>
      </div>
    </>
  )
}

// ── Hero Editor ────────────────────────────────────────────
function HeroEditor({ data, onSave, onToast }) {
  const [content, setContent] = useState({ headline: '', subheadline: '', tags: [], stats: [] })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.content) {
      setContent({
        headline: data.content.headline || '',
        subheadline: data.content.subheadline || '',
        tags: data.content.tags || [],
        stats: data.content.stats || [
          { num: '6+', lbl: 'Years Trading' },
          { num: '8.4', lbl: 'CGPA TNAU' },
          { num: '4+', lbl: 'Certifications' }
        ]
      })
    }
  }, [data])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSection('hero', { title: 'Hero', content })
      onToast('Hero section saved!', 'success')
      onSave()
    } catch { onToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  const updateStat = (index, field, value) => {
    const stats = [...content.stats]
    stats[index] = { ...stats[index], [field]: value }
    setContent({ ...content, stats })
  }

  return (
    <div className="editor-card">
      <div className="editor-card-title"><Home style={{ width: 16, height: 16, marginRight: 6, verticalAlign: 'middle' }} /> Hero Section</div>
      <div className="editor-field">
        <label className="editor-label">Headline (Name)</label>
        <input className="editor-input" value={content.headline} onChange={(e) => setContent({ ...content, headline: e.target.value })} />
      </div>
      <div className="editor-field">
        <label className="editor-label">Sub-Headline / Role</label>
        <input className="editor-input" value={content.subheadline} onChange={(e) => setContent({ ...content, subheadline: e.target.value })} />
      </div>
      
      <div className="editor-field">
        <label className="editor-label">Stat Cards (Max 3 recommended)</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {content.stats.map((stat, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 40px', gap: '0.75rem', alignItems: 'center' }}>
              <input
                className="editor-input"
                placeholder="Number (e.g. 6+)"
                value={stat.num}
                onChange={(e) => updateStat(i, 'num', e.target.value)}
              />
              <input
                className="editor-input"
                placeholder="Label (e.g. Years Trading)"
                value={stat.lbl}
                onChange={(e) => updateStat(i, 'lbl', e.target.value)}
              />
              <button
                className="remove-btn"
                onClick={() => setContent({ ...content, stats: content.stats.filter((_, idx) => idx !== i) })}
                style={{ height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X style={{ width: 13, height: 13 }} />
              </button>
            </div>
          ))}
          {content.stats.length < 3 && (
            <button
              className="add-item-btn"
              onClick={() => setContent({ ...content, stats: [...content.stats, { num: '', lbl: '' }] })}
            >
              + Add Stat Card
            </button>
          )}
        </div>
      </div>

      <div className="editor-field">
        <label className="editor-label">Tags (Skills)</label>
        <div className="array-editor">
          {(content.tags || []).map((tag, i) => (
            <div key={i} className="array-item">
              <input
                className="editor-input array-item-input"
                value={tag}
                onChange={(e) => {
                  const tags = [...content.tags]
                  tags[i] = e.target.value
                  setContent({ ...content, tags })
                }}
              />
              <button className="remove-btn" onClick={() => setContent({ ...content, tags: content.tags.filter((_, j) => j !== i) })}><X style={{ width: 13, height: 13 }} /></button>
            </div>
          ))}
          <button className="add-item-btn" onClick={() => setContent({ ...content, tags: [...(content.tags || []), ''] })}>+ Add Tag</button>
        </div>
      </div>
      <button className="admin-save-btn" onClick={handleSave} disabled={saving}>
        {saving ? <><span className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} /> Saving...</> : <><Save style={{ width: 14, height: 14 }} /> Save Hero</>}
      </button>
    </div>
  )
}

// ── About Editor ───────────────────────────────────────────
function AboutEditor({ data, onSave, onToast }) {
  const [content, setContent] = useState({ paragraphs: [] })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.content) setContent(data.content)
  }, [data])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSection('about', { title: 'About', content })
      onToast('About section saved!', 'success')
      onSave()
    } catch { onToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  return (
    <div className="editor-card">
      <div className="editor-card-title"><FileText style={{ width: 16, height: 16, marginRight: 6, verticalAlign: 'middle' }} /> About Section</div>
      <div className="editor-field">
        <label className="editor-label">Paragraphs</label>
        <div className="array-editor">
          {(content.paragraphs || []).map((para, i) => (
            <div key={i} className="array-item">
              <textarea
                className="editor-textarea array-item-input"
                value={para}
                rows={4}
                onChange={(e) => {
                  const paragraphs = [...content.paragraphs]
                  paragraphs[i] = e.target.value
                  setContent({ ...content, paragraphs })
                }}
              />
              <button className="remove-btn" onClick={() => setContent({ ...content, paragraphs: content.paragraphs.filter((_, j) => j !== i) })}><X style={{ width: 13, height: 13 }} /></button>
            </div>
          ))}
          <button className="add-item-btn" onClick={() => setContent({ ...content, paragraphs: [...(content.paragraphs || []), ''] })}>+ Add Paragraph</button>
        </div>
      </div>
      <button className="admin-save-btn" onClick={handleSave} disabled={saving}>
        {saving ? <><span className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} /> Saving...</> : <><Save style={{ width: 14, height: 14 }} /> Save About</>}
      </button>
    </div>
  )
}

// ── Experience Editor ──────────────────────────────────────
function ExperienceEditor({ data, onSave, onToast }) {
  const [content, setContent] = useState({ items: [] })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.content) setContent(data.content)
  }, [data])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSection('experience', { title: 'Experience', content })
      onToast('Experience saved!', 'success')
      onSave()
    } catch { onToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  const updateItem = (i, field, val) => {
    const items = [...content.items]
    items[i] = { ...items[i], [field]: val }
    setContent({ ...content, items })
  }

  const updatePoint = (i, j, val) => {
    const items = [...content.items]
    const points = [...(items[i].points || [])]
    points[j] = val
    items[i] = { ...items[i], points }
    setContent({ ...content, items })
  }

  const addItem = () => {
    setContent({ ...content, items: [...(content.items || []), { role: '', company: '', period: '', points: [] }] })
  }

  const removeItem = (i) => {
    setContent({ ...content, items: content.items.filter((_, j) => j !== i) })
  }

  return (
    <div className="editor-card">
      <div className="editor-card-title"><Briefcase style={{ width: 16, height: 16, marginRight: 6, verticalAlign: 'middle' }} /> Experience Timeline</div>
      {(content.items || []).map((item, i) => (
        <div key={i} className="exp-block">
          <div className="exp-block-header">
            <span className="exp-block-num">Experience #{i + 1}</span>
            <button className="remove-btn" onClick={() => removeItem(i)}><X style={{ width: 13, height: 13 }} /> Remove</button>
          </div>
          <div className="editor-field">
            <label className="editor-label">Role / Position</label>
            <input className="editor-input" value={item.role} onChange={(e) => updateItem(i, 'role', e.target.value)} />
          </div>
          <div className="editor-field">
            <label className="editor-label">Company / Organization</label>
            <input className="editor-input" value={item.company} onChange={(e) => updateItem(i, 'company', e.target.value)} />
          </div>
          <div className="editor-field">
            <label className="editor-label">Period (e.g. Apr 2026 – Jul 2026)</label>
            <input className="editor-input" value={item.period} onChange={(e) => updateItem(i, 'period', e.target.value)} />
          </div>
          <div className="editor-field">
            <label className="editor-label">Bullet Points</label>
            <div className="array-editor">
              {(item.points || []).map((pt, j) => (
                <div key={j} className="array-item">
                  <input
                    className="editor-input array-item-input"
                    value={pt}
                    onChange={(e) => updatePoint(i, j, e.target.value)}
                  />
                  <button className="remove-btn" onClick={() => {
                    const items = [...content.items]
                    items[i].points = items[i].points.filter((_, k) => k !== j)
                    setContent({ ...content, items })
                  }}><X style={{ width: 13, height: 13 }} /></button>
                </div>
              ))}
              <button className="add-item-btn" onClick={() => updatePoint(i, (item.points || []).length, '')}>+ Add Point</button>
            </div>
          </div>
          {i < content.items.length - 1 && <hr className="section-divider" />}
        </div>
      ))}
      <button className="add-item-btn" style={{ marginBottom: '1rem' }} onClick={addItem}>+ Add Experience</button>
      <br />
      <button className="admin-save-btn" onClick={handleSave} disabled={saving}>
        {saving ? <><span className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} /> Saving...</> : <><Save style={{ width: 14, height: 14 }} /> Save Experience</>}
      </button>
    </div>
  )
}

// ── Expertise Editor ───────────────────────────────────────
function ExpertiseEditor({ data, onSave, onToast }) {
  const [content, setContent] = useState({ items: [] })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.content) setContent(data.content)
  }, [data])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSection('expertise', { title: 'Expertise', content })
      onToast('Expertise saved!', 'success')
      onSave()
    } catch { onToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  const updateItem = (i, field, val) => {
    const items = [...content.items]
    items[i] = { ...items[i], [field]: val }
    setContent({ ...content, items })
  }

  return (
    <div className="editor-card">
      <div className="editor-card-title"><Zap style={{ width: 16, height: 16, marginRight: 6, verticalAlign: 'middle' }} /> Expertise Cards</div>
      {(content.items || []).map((item, i) => (
        <div key={i} className="exp-block">
          <div className="exp-block-header">
            <span className="exp-block-num">Card #{i + 1}</span>
            <button className="remove-btn" onClick={() => setContent({ ...content, items: content.items.filter((_, j) => j !== i) })}><X style={{ width: 13, height: 13 }} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '0.75rem', alignItems: 'start', marginBottom: '0.75rem' }}>
            <div className="editor-field" style={{ marginBottom: 0 }}>
              <label className="editor-label">Icon (emoji)</label>
              <input className="editor-input" value={item.icon} onChange={(e) => updateItem(i, 'icon', e.target.value)} style={{ textAlign: 'center', fontSize: '1.5rem' }} />
            </div>
            <div className="editor-field" style={{ marginBottom: 0 }}>
              <label className="editor-label">Title</label>
              <input className="editor-input" value={item.title} onChange={(e) => updateItem(i, 'title', e.target.value)} />
            </div>
          </div>
          <div className="editor-field">
            <label className="editor-label">Description</label>
            <textarea className="editor-textarea" rows={3} value={item.description} onChange={(e) => updateItem(i, 'description', e.target.value)} />
          </div>
        </div>
      ))}
      <button className="add-item-btn" style={{ marginBottom: '1rem' }} onClick={() => setContent({ ...content, items: [...(content.items || []), { icon: '🌾', title: '', description: '' }] })}>+ Add Card</button>
      <br />
      <button className="admin-save-btn" onClick={handleSave} disabled={saving}>
        {saving ? <><span className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} /> Saving...</> : <><Save style={{ width: 14, height: 14 }} /> Save Expertise</>}
      </button>
    </div>
  )
}

// ── Education Editor ───────────────────────────────────────
function EducationEditor({ data, onSave, onToast }) {
  const [content, setContent] = useState({ degrees: [], certifications: [] })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.content) setContent(data.content)
  }, [data])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSection('education', { title: 'Education', content })
      onToast('Education saved!', 'success')
      onSave()
    } catch { onToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  return (
    <div className="editor-card">
      <div className="editor-card-title"><BookOpen style={{ width: 16, height: 16, marginRight: 6, verticalAlign: 'middle' }} /> Education &amp; Certifications</div>
      <label className="editor-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Degrees / Programmes</label>
      {(content.degrees || []).map((deg, i) => (
        <div key={i} className="exp-block">
          <div className="exp-block-header">
            <span className="exp-block-num">Degree #{i + 1}</span>
            <button className="remove-btn" onClick={() => setContent({ ...content, degrees: content.degrees.filter((_, j) => j !== i) })}><X style={{ width: 13, height: 13 }} /></button>
          </div>
          {['degree', 'institution', 'period'].map((field) => (
            <div key={field} className="editor-field">
              <label className="editor-label">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input className="editor-input" value={deg[field] || ''} onChange={(e) => {
                const degrees = [...content.degrees]
                degrees[i] = { ...degrees[i], [field]: e.target.value }
                setContent({ ...content, degrees })
              }} />
            </div>
          ))}
        </div>
      ))}
      <button className="add-item-btn" style={{ marginBottom: '1.5rem' }} onClick={() => setContent({ ...content, degrees: [...(content.degrees || []), { degree: '', institution: '', period: '' }] })}>+ Add Degree</button>

      <label className="editor-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Certifications</label>
      <div className="array-editor" style={{ marginBottom: '1rem' }}>
        {(content.certifications || []).map((cert, i) => (
          <div key={i} className="array-item">
            <input className="editor-input array-item-input" value={cert} onChange={(e) => {
              const certs = [...content.certifications]
              certs[i] = e.target.value
              setContent({ ...content, certifications: certs })
            }} />
            <button className="remove-btn" onClick={() => setContent({ ...content, certifications: content.certifications.filter((_, j) => j !== i) })}><X style={{ width: 13, height: 13 }} /></button>
          </div>
        ))}
        <button className="add-item-btn" onClick={() => setContent({ ...content, certifications: [...(content.certifications || []), ''] })}>+ Add Certification</button>
      </div>
      <button className="admin-save-btn" onClick={handleSave} disabled={saving}>
        {saving ? <><span className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} /> Saving...</> : <><Save style={{ width: 14, height: 14 }} /> Save Education</>}
      </button>
    </div>
  )
}

// ── Achievements Editor ────────────────────────────────────
function AchievementsEditor({ data, onSave, onToast }) {
  const [content, setContent] = useState({ items: [] })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.content) setContent(data.content)
  }, [data])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSection('achievements', { title: 'Achievements', content })
      onToast('Achievements saved!', 'success')
      onSave()
    } catch { onToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  const updateItem = (i, field, val) => {
    const items = [...content.items]
    items[i] = { ...items[i], [field]: val }
    setContent({ ...content, items })
  }

  return (
    <div className="editor-card">
      <div className="editor-card-title"><Trophy style={{ width: 16, height: 16, marginRight: 6, verticalAlign: 'middle' }} /> Achievements</div>
      {(content.items || []).map((item, i) => (
        <div key={i} className="exp-block">
          <div className="exp-block-header">
            <span className="exp-block-num">Achievement #{i + 1}</span>
            <button className="remove-btn" onClick={() => setContent({ ...content, items: content.items.filter((_, j) => j !== i) })}><X style={{ width: 13, height: 13 }} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '0.75rem', alignItems: 'start', marginBottom: '0.75rem' }}>
            <div className="editor-field" style={{ marginBottom: 0 }}>
              <label className="editor-label">Icon</label>
              <input className="editor-input" value={item.icon} onChange={(e) => updateItem(i, 'icon', e.target.value)} style={{ textAlign: 'center', fontSize: '1.5rem' }} />
            </div>
            <div className="editor-field" style={{ marginBottom: 0 }}>
              <label className="editor-label">Title</label>
              <input className="editor-input" value={item.title} onChange={(e) => updateItem(i, 'title', e.target.value)} />
            </div>
          </div>
          <div className="editor-field">
            <label className="editor-label">Description</label>
            <input className="editor-input" value={item.description} onChange={(e) => updateItem(i, 'description', e.target.value)} />
          </div>
        </div>
      ))}
      <button className="add-item-btn" style={{ marginBottom: '1rem' }} onClick={() => setContent({ ...content, items: [...(content.items || []), { icon: '🏆', title: '', description: '' }] })}>+ Add Achievement</button>
      <br />
      <button className="admin-save-btn" onClick={handleSave} disabled={saving}>
        {saving ? <><span className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} /> Saving...</> : <><Save style={{ width: 14, height: 14 }} /> Save Achievements</>}
      </button>
    </div>
  )
}

// ── Contact Editor ─────────────────────────────────────────
function ContactEditor({ data, onSave, onToast }) {
  const [content, setContent] = useState({ tagline: '', email: '', phone: '', linkedin: '', location: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data?.content) setContent(data.content)
  }, [data])

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSection('contact', { title: 'Contact', content })
      onToast('Contact saved!', 'success')
      onSave()
    } catch { onToast('Save failed', 'error') }
    finally { setSaving(false) }
  }

  const fields = [
    { key: 'tagline', label: 'Tagline', type: 'textarea' },
    { key: 'email', label: 'Email', type: 'input' },
    { key: 'phone', label: 'Phone', type: 'input' },
    { key: 'linkedin', label: 'LinkedIn URL (without https://)', type: 'input' },
    { key: 'location', label: 'Location', type: 'input' },
  ]

  return (
    <div className="editor-card">
      <div className="editor-card-title"><Mail style={{ width: 16, height: 16, marginRight: 6, verticalAlign: 'middle' }} /> Contact Section</div>
      {fields.map(({ key, label, type }) => (
        <div key={key} className="editor-field">
          <label className="editor-label">{label}</label>
          {type === 'textarea' ? (
            <textarea className="editor-textarea" rows={3} value={content[key] || ''} onChange={(e) => setContent({ ...content, [key]: e.target.value })} />
          ) : (
            <input className="editor-input" value={content[key] || ''} onChange={(e) => setContent({ ...content, [key]: e.target.value })} />
          )}
        </div>
      ))}
      <button className="admin-save-btn" onClick={handleSave} disabled={saving}>
        {saving ? <><span className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} /> Saving...</> : <><Save style={{ width: 14, height: 14 }} /> Save Contact</>}
      </button>
    </div>
  )
}

// ── Main Dashboard ─────────────────────────────────────────
export default function AdminDashboard() {
  const { section: paramSection } = useParams()
  const [activeSection, setActiveSection] = useState(paramSection || 'profile')
  const [sections, setSections] = useState({})
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  const hideToast = useCallback(() => setToast(null), [])

  const loadAll = useCallback(async () => {
    try {
      const { data } = await getAllContent()
      const map = {}
      data.sections.forEach((s) => { map[s.section_key] = s })
      setSections(map)
      setProfile(data.profile)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  const currentNav = NAV.find((n) => n.key === activeSection)

  const renderEditor = () => {
    if (loading) return <div className="loading-screen" style={{ minHeight: 400 }}><div className="loading-spinner" /></div>
    const props = { onSave: loadAll, onToast: showToast }
    switch (activeSection) {
      case 'profile': return <ProfileEditor profile={profile} {...props} />
      case 'hero': return <HeroEditor data={sections.hero} {...props} />
      case 'about': return <AboutEditor data={sections.about} {...props} />
      case 'experience': return <ExperienceEditor data={sections.experience} {...props} />
      case 'expertise': return <ExpertiseEditor data={sections.expertise} {...props} />
      case 'education': return <EducationEditor data={sections.education} {...props} />
      case 'achievements': return <AchievementsEditor data={sections.achievements} {...props} />
      case 'contact': return <ContactEditor data={sections.contact} {...props} />
      default: return <div className="editor-card"><p>Select a section from the sidebar.</p></div>
    }
  }

  return (
    <div className="admin-layout">
      <Sidebar active={activeSection} setActive={setActiveSection} />
      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <div className="admin-topbar-title">{currentNav?.label || 'Dashboard'}</div>
            <div className="admin-topbar-breadcrumb">
              Admin → <span>{currentNav?.label || 'Dashboard'}</span>
            </div>
          </div>
          <a href="/" target="_blank" rel="noreferrer" className="admin-save-btn" style={{ textDecoration: 'none' }}>
            <Globe style={{ width: 14, height: 14 }} /> Preview Site
          </a>
        </div>
        <div className="admin-content">
          {renderEditor()}
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </div>
  )
}
