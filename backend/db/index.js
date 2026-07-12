const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const initDB = async (retries = 5) => {
  let client;
  for (let i = 0; i < retries; i++) {
    try {
      client = await pool.connect();
      break;
    } catch (err) {
      if (i === retries - 1) {
        console.error('❌ Database connection failed after maximum retries');
        throw err;
      }
      console.warn(`⚠️ DB connection failed, retrying in 2 seconds... (Attempt ${i + 1}/${retries})`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS sections (
        id SERIAL PRIMARY KEY,
        section_key VARCHAR(50) UNIQUE NOT NULL,
        title VARCHAR(200),
        content JSONB NOT NULL DEFAULT '{}',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS profile (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) DEFAULT 'Iyappan M',
        photo_url TEXT DEFAULT '/profile_pic.jpeg',
        tagline VARCHAR(300),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL
      );
    `);

    // Seed default profile
    await client.query(`
      INSERT INTO profile (id, name, photo_url, tagline)
      VALUES (1, 'Iyappan M', '/profile_pic.jpeg', 'Agri-Commodity Trader | Tender Coconut, Coconut & Banana Trade')
      ON CONFLICT DO NOTHING;
    `);

    // Seed default sections
    const defaultSections = [
      {
        key: 'hero',
        title: 'Hero',
        content: {
          headline: 'Iyappan M',
          subheadline: 'Agri-Commodity Trader | Tender Coconut, Coconut & Banana Trade',
          tags: ['Procurement', 'Market Analysis', 'Supply Chain', 'Business Development'],
          stats: [
            { num: '6+', lbl: 'Years Trading' },
            { num: '8.4', lbl: 'CGPA TNAU' },
            { num: '4+', lbl: 'Certifications' }
          ],
        },
      },
      {
        key: 'about',
        title: 'About',
        content: {
          paragraphs: [
            "I'm an Agri-Commodity Trader and Agriculture graduate from Tamil Nadu Agricultural University (TNAU) — First Class, 8.4 CGPA — with 6+ years of hands-on experience trading Tender Coconut, Coconut, and Banana across Tamil Nadu.",
            "My journey started at the farm level, managing end-to-end trade operations for my family business — from cultivation and harvesting to price negotiation and market-ready sales. That gave me a ground-level understanding of demand-supply cycles, seasonal trade patterns, and buyer relationships that most traders only learn on paper.",
            "I'm certified in Agri Business Management (ICAR-NAARM) and Agriculture Supply Chain Management (Reliance Foundation), and I bring a mix of commodity trading expertise, supply chain coordination, and business development experience — including a stint managing an international landscaping project in Oman.",
            "Currently building experience in BTL marketing and brand development at Akshyakalpa Organic Food, while continuing to sharpen my expertise in agri-commodity markets, NCDEX/MCX exchanges, and trade operations.",
          ],
        },
      },
      {
        key: 'experience',
        title: 'Experience',
        content: {
          items: [
            {
              role: 'Sales & Marketing Intern (BTL)',
              company: 'Akshyakalpa Organic Food Pvt. Ltd.',
              period: 'Apr 2026 – Jul 2026',
              points: [
                'Executing BTL marketing campaigns for organic food products',
                'Coordinating with retail partners, farmers, and distribution channels',
                'Awarded Best BTL Marketing Intern of the Month (April 2026)',
              ],
            },
            {
              role: 'Management Intern',
              company: 'Kadungkathir Farmers Producer Company Ltd.',
              period: 'Jan 2026 – Feb 2026',
              points: [
                'End-to-end agri procurement, processing, and trading',
                'Farmer procurement, aggregation, and market linkage for FPO members',
              ],
            },
            {
              role: 'Landscape Site In-Charge',
              company: 'Muscat Green Dunes LLC, Oman',
              period: 'Jun 2025 – Nov 2025',
              points: [
                'Managed irrigation & landscaping execution for Grand Blue City, Oman',
                'Client coordination, cost control, stakeholder reporting',
              ],
            },
            {
              role: 'Landscaping Supervisor',
              company: 'GARDEN PRO Landscaping Pvt. Ltd., Chennai',
              period: 'Sep 2024 – Jun 2025',
              points: [
                'Client interaction, site surveys, project budgeting for premium projects including Casa Grand Villas and L&T',
              ],
            },
            {
              role: 'Agri-Commodity Trading & Procurement Specialist',
              company: 'Self-Employed (Family Farm), Thoothukudi',
              period: 'Jun 2018 – Sep 2024',
              points: [
                'End-to-end trading of Tender Coconut, Coconut, and Banana',
                'Procurement, price negotiation, buyer coordination, market linkages',
                'Market price monitoring and seasonal trade pattern analysis',
                'Logistics, storage, and last-mile delivery coordination',
              ],
            },
          ],
        },
      },
      {
        key: 'expertise',
        title: 'Expertise',
        content: {
          items: [
            {
              icon: '🌾',
              title: 'Commodity Trading',
              description: "Tender Coconut, Coconut & Banana trade — procurement, price negotiation, and market analysis across Tamil Nadu's agri markets.",
            },
            {
              icon: '🔗',
              title: 'Supply Chain & Procurement',
              description: 'End-to-end coordination from farm to market — FPO linkage, logistics, trade documentation, and value-chain operations.',
            },
            {
              icon: '📈',
              title: 'Market & Business Development',
              description: 'Demand-supply monitoring, NCDEX/MCX market awareness, client relationship management, and BTL marketing execution.',
            },
            {
              icon: '🌍',
              title: 'Project & Operations Management',
              description: 'Cross-cultural project execution (Oman landscaping project), site supervision, budget control, and stakeholder reporting.',
            },
          ],
        },
      },
      {
        key: 'education',
        title: 'Education',
        content: {
          degrees: [
            {
              degree: 'B.Sc (Hons.) Agriculture — First Class, 8.4 CGPA',
              institution: 'Tamil Nadu Agricultural University (TNAU), AC&RI Killikulam',
              period: '2020–2024',
            },
            {
              degree: 'Agri Business Management Development Programme (ABMDP)',
              institution: 'ICAR-NAARM',
              period: 'Dec 2025 – Feb 2026',
            },
          ],
          certifications: [
            'Agriculture Supply Chain Management — Reliance Foundation',
            '10K FPO Scheme — SFAC',
            'Commercial Nursery Technologies — TNAU',
            'Arboriculture Safety Certification — TCIA',
          ],
        },
      },
      {
        key: 'achievements',
        title: 'Achievements',
        content: {
          items: [
            {
              icon: '🏆',
              title: 'Best BTL Marketing Intern of the Month',
              description: 'Akshyakalpa Organic Food (April 2026)',
            },
            {
              icon: '🏆',
              title: '6+ Years Independent Agri-Commodity Trading',
              description: 'Full trade cycle, farm to market',
            },
            {
              icon: '🏆',
              title: 'International Project Execution',
              description: 'Grand Blue City, Oman',
            },
            {
              icon: '🏆',
              title: 'First Class Graduate (8.4 CGPA)',
              description: 'Tamil Nadu Agricultural University (TNAU)',
            },
          ],
        },
      },
      {
        key: 'contact',
        title: 'Contact',
        content: {
          tagline: 'Open to conversations on agri-commodity markets, trade opportunities, and business development.',
          email: 'iyappanm2003@gmail.com',
          phone: '+91 9025383869',
          linkedin: 'linkedin.com/in/iyappan-m-81bb65329',
          location: 'Tamil Nadu, India',
        },
      },
    ];

    for (const section of defaultSections) {
      await client.query(
        `INSERT INTO sections (section_key, title, content)
         VALUES ($1, $2, $3)
         ON CONFLICT (section_key) DO NOTHING`,
        [section.key, section.title, JSON.stringify(section.content)]
      );
    }

    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ DB init error:', err);
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { pool, initDB };
