import pool from '../config/db.js';

export const hackathonController = {
  // Get all hackathons
  async getAllHackathons(req, res) {
    try {
      const { status, domain, mode, search } = req.query;

      let query = `
        SELECT h.*,
               COUNT(t.Team_ID) AS registeredTeams
        FROM HACKATHON h
        LEFT JOIN TEAM t ON h.Hack_ID = t.Hack_ID
        WHERE 1=1
      `;
      const params = [];

      if (status && status !== 'All') {
        query += ' AND LOWER(h.Status) = LOWER(?)';
        params.push(status);
      }

      if (mode && mode !== 'All') {
        query += ' AND LOWER(h.Mode) = LOWER(?)';
        params.push(mode);
      }

      if (domain && domain !== 'All') {
        query += ' AND h.Domains LIKE ?';
        params.push(`%${domain}%`);
      }

      if (search) {
        query += ' AND (h.Hack_Name LIKE ? OR h.Tagline LIKE ? OR h.Domains LIKE ? OR h.Location LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term, term);
      }

      query += ' GROUP BY h.Hack_ID ORDER BY h.Start_Date ASC';

      const [rows] = await pool.query(query, params);

      const formatted = rows.map((h) => {
        const domainsArray = h.Domains ? h.Domains.split(',').map((d) => d.trim()).filter(Boolean) : [];
        const start = new Date(h.Start_Date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        const end = new Date(h.End_Date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        const deadline = h.Registration_Deadline
          ? new Date(h.Registration_Deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
          : 'Open';

        return {
          id: h.Hack_ID,
          title: h.Hack_Name,
          tagline: h.Tagline || '',
          status: h.Status,
          dates: `${start} – ${end}`,
          startDate: h.Start_Date,
          endDate: h.End_Date,
          registrationDeadline: deadline,
          teamSize: `${h.Min_Team_Size}–${h.Max_Team_Size} members`,
          minTeamSize: h.Min_Team_Size,
          maxTeamSize: h.Max_Team_Size,
          mode: h.Mode,
          location: h.Location,
          domains: domainsArray,
          prizePool: h.Prize_Pool || '₹2,00,000',
          registeredTeams: Number(h.registeredTeams) || 0,
          spotsLeft: Math.max(0, 150 - (Number(h.registeredTeams) || 0)),
          overview: h.Overview || 'Explore challenge tracks and assemble your project squad.',
          eligibility: [
            'Currently enrolled undergraduate or postgraduate students from any recognized university.',
            `Teams must consist of ${h.Min_Team_Size} to ${h.Max_Team_Size} active members.`,
            'Inter-college and multi-disciplinary teams are strongly encouraged.',
            'All submissions must be original code authored during the hackathon period.'
          ],
          rules: [
            'No pre-built repositories or commercial templates allowed before kickoff.',
            'Use of open-source libraries and public APIs is permitted with proper attribution.',
            'Teams must commit source code regularly to the designated platform repository.'
          ],
          prizes: [
            { rank: '1st Place (Grand Champion)', amount: h.Prize_Pool ? `60% of ${h.Prize_Pool}` : '₹1,50,000', perks: 'Cloud Credits + Fast-track Interviews' },
            { rank: '2nd Place (Runner Up)', amount: h.Prize_Pool ? `30% of ${h.Prize_Pool}` : '₹75,000', perks: 'Ecosystem Mentorship + Hardware Kits' },
            { rank: '3rd Place (Innovation Award)', amount: h.Prize_Pool ? `10% of ${h.Prize_Pool}` : '₹25,000', perks: 'Incubation Access & Subscriptions' }
          ],
          timeline: [
            { date: `${start}`, event: 'Kickoff & Challenge Track Reveal' },
            { date: 'Mid-Sprint', event: 'Mentorship & Architecture Check' },
            { date: `${end}`, event: 'Final Code Freeze & Pitch Presentations' }
          ]
        };
      });

      return res.json(formatted);
    } catch (err) {
      console.error('getAllHackathons error:', err);
      return res.status(500).json({ error: err.message });
    }
  },

  // Get single hackathon by ID
  async getHackathonById(req, res) {
    try {
      const { id } = req.params;
      const [rows] = await pool.query(
        `SELECT h.*, COUNT(t.Team_ID) AS registeredTeams
         FROM HACKATHON h
         LEFT JOIN TEAM t ON h.Hack_ID = t.Hack_ID
         WHERE h.Hack_ID = ?
         GROUP BY h.Hack_ID`,
        [id]
      );

      if (rows.length === 0) {
        return res.status(404).json({ error: 'Hackathon not found' });
      }

      const h = rows[0];
      const domainsArray = h.Domains ? h.Domains.split(',').map((d) => d.trim()).filter(Boolean) : [];
      const start = new Date(h.Start_Date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const end = new Date(h.End_Date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

      const hackathon = {
        id: h.Hack_ID,
        title: h.Hack_Name,
        tagline: h.Tagline,
        status: h.Status,
        dates: `${start} – ${end}`,
        startDate: h.Start_Date,
        endDate: h.End_Date,
        registrationDeadline: h.Registration_Deadline ? new Date(h.Registration_Deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Open',
        teamSize: `${h.Min_Team_Size}–${h.Max_Team_Size} members`,
        minTeamSize: h.Min_Team_Size,
        maxTeamSize: h.Max_Team_Size,
        mode: h.Mode,
        location: h.Location,
        domains: domainsArray,
        prizePool: h.Prize_Pool || '₹2,00,000',
        registeredTeams: Number(h.registeredTeams) || 0,
        spotsLeft: Math.max(0, 150 - (Number(h.registeredTeams) || 0)),
        overview: h.Overview || 'Explore challenge tracks and assemble your project squad.',
        eligibility: [
          'Currently enrolled undergraduate or postgraduate students from any recognized university.',
          `Teams must consist of ${h.Min_Team_Size} to ${h.Max_Team_Size} active members.`,
          'Inter-college and multi-disciplinary teams are strongly encouraged.',
          'All submissions must be original code authored during the hackathon period.'
        ],
        rules: [
          'No pre-built repositories or commercial templates allowed before kickoff.',
          'Use of open-source libraries and public APIs is permitted with proper attribution.',
          'Teams must commit source code regularly to the designated platform repository.'
        ],
        prizes: [
          { rank: '1st Place (Grand Champion)', amount: h.Prize_Pool ? `60% of ${h.Prize_Pool}` : '₹1,50,000', perks: 'Cloud Credits + Fast-track Interviews' },
          { rank: '2nd Place (Runner Up)', amount: h.Prize_Pool ? `30% of ${h.Prize_Pool}` : '₹75,000', perks: 'Ecosystem Mentorship + Hardware Kits' },
          { rank: '3rd Place (Innovation Award)', amount: h.Prize_Pool ? `10% of ${h.Prize_Pool}` : '₹25,000', perks: 'Incubation Access & Subscriptions' }
        ],
        timeline: [
          { date: `${start}`, event: 'Kickoff & Challenge Track Reveal' },
          { date: 'Mid-Sprint', event: 'Mentorship & Architecture Check' },
          { date: `${end}`, event: 'Final Code Freeze & Pitch Presentations' }
        ]
      };

      return res.json(hackathon);
    } catch (err) {
      console.error('getHackathonById error:', err);
      return res.status(500).json({ error: err.message });
    }
  },

  // Create new hackathon (requires authentication)
  async createHackathon(req, res) {
    try {
      const creatorId = req.userId || req.user?.id;
      if (!creatorId) {
        return res.status(401).json({ error: 'Authentication required to publish a hackathon challenge.' });
      }

      const {
        title,
        tagline,
        organizer,
        startDate,
        endDate,
        mode,
        location,
        prizePool,
        domains
      } = req.body;

      if (!title || !startDate || !endDate) {
        return res.status(400).json({ error: 'Title, Start Date, and End Date are required.' });
      }

      const hackId = `hack-${Date.now().toString(36)}`;
      const domainString = Array.isArray(domains) ? domains.join(', ') : domains || 'Web, AI/ML';

      await pool.query(
        `INSERT INTO HACKATHON (
          Hack_ID, Hack_Name, Start_Date, End_Date, Status, Tagline,
          Prize_Pool, Mode, Location, Domains, Overview
        ) VALUES (?, ?, ?, ?, 'Open', ?, ?, ?, ?, ?, ?)`,
        [
          hackId,
          title,
          startDate,
          endDate,
          tagline || `Organized by ${organizer || 'Tech Club'}`,
          prizePool || '₹1,00,000',
          mode || 'Hybrid',
          location || 'Campus / Virtual',
          domainString,
          tagline || 'Student challenge focused on innovation and problem solving.'
        ]
      );

      return res.status(201).json({
        success: true,
        message: 'Hackathon registered successfully',
        hackathonId: hackId
      });
    } catch (err) {
      console.error('createHackathon error:', err);
      return res.status(500).json({ error: err.message });
    }
  },

  // Toggle bookmark saved hackathon (strictly authenticated user)
  async toggleSaveHackathon(req, res) {
    try {
      const { hackathonId } = req.params;
      const stuId = req.userId || req.user?.id;

      if (!stuId) {
        return res.status(401).json({ error: 'Authentication required to save hackathons.' });
      }

      const [existing] = await pool.query(
        'SELECT * FROM SAVED_HACKATHONS WHERE Stu_ID = ? AND Hack_ID = ?',
        [stuId, hackathonId]
      );

      if (existing.length > 0) {
        await pool.query('DELETE FROM SAVED_HACKATHONS WHERE Stu_ID = ? AND Hack_ID = ?', [stuId, hackathonId]);
        const [savedRows] = await pool.query('SELECT Hack_ID FROM SAVED_HACKATHONS WHERE Stu_ID = ?', [stuId]);
        return res.json({ isSaved: false, saved: savedRows.map((r) => r.Hack_ID) });
      } else {
        await pool.query('INSERT INTO SAVED_HACKATHONS (Stu_ID, Hack_ID) VALUES (?, ?)', [stuId, hackathonId]);
        const [savedRows] = await pool.query('SELECT Hack_ID FROM SAVED_HACKATHONS WHERE Stu_ID = ?', [stuId]);
        return res.json({ isSaved: true, saved: savedRows.map((r) => r.Hack_ID) });
      }
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  // Get saved hackathons (strictly authenticated user)
  async getSavedHackathons(req, res) {
    try {
      const stuId = req.userId || req.user?.id;
      if (!stuId) {
        return res.status(401).json({ error: 'Authentication required to view saved hackathons.' });
      }

      const [rows] = await pool.query('SELECT Hack_ID FROM SAVED_HACKATHONS WHERE Stu_ID = ?', [stuId]);
      return res.json(rows.map((r) => r.Hack_ID));
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};
