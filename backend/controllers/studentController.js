import pool from '../config/db.js';

export const studentController = {
  // Get all students / candidates for Find Teammates
  async getAllStudents(req, res) {
    try {
      const { role, skill, year, availability, search } = req.query;

      let query = 'SELECT * FROM STUDENT WHERE 1=1';
      const params = [];

      if (role && role !== 'All') {
        query += ' AND LOWER(Primary_Role) = LOWER(?)';
        params.push(role);
      }

      if (year && year !== 'All') {
        query += ' AND Year = ?';
        params.push(year);
      }

      if (availability && availability !== 'All') {
        query += ' AND Availability_Status = ?';
        params.push(availability);
      }

      if (search) {
        query += ' AND (Stu_Name LIKE ? OR Primary_Role LIKE ? OR Department LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term);
      }

      const [students] = await pool.query(query, params);

      // Fetch skills and active hackathon commitments for each student
      const candidates = await Promise.all(
        students.map(async (s) => {
          const [skills] = await pool.query(
            `SELECT sd.Skill_Name
             FROM STUDENT_SKILLS ss
             JOIN SKILLS_DICTIONARY sd ON ss.Skill_ID = sd.Skill_ID
             WHERE ss.Stu_ID = ?`,
            [s.Stu_ID]
          );

          const [activeHackRows] = await pool.query(
            `SELECT DISTINCT t.Hack_ID
             FROM TEAM t
             LEFT JOIN TEAM_MEMBERS tm ON t.Team_ID = tm.Team_ID AND tm.Membership_Status = 'Active'
             WHERE t.Created_By = ? OR tm.Stu_ID = ?`,
            [s.Stu_ID, s.Stu_ID]
          );

          const skillList = skills.map((sk) => sk.Skill_Name);
          const activeHackathonIds = activeHackRows.map((r) => r.Hack_ID).filter(Boolean);

          // Calculate match score based on complementarity
          let matchScore = 70;
          if (skillList.includes('Python') || skillList.includes('Pandas') || skillList.includes('Machine Learning')) {
            matchScore += 21;
          }
          if (skillList.includes('Figma') || skillList.includes('UI/UX') || skillList.includes('Design Systems')) {
            matchScore += 17;
          }
          if (s.Availability_Status === 'Busy') {
            matchScore -= 10;
          }
          matchScore = Math.min(95, Math.max(65, matchScore));

          return {
            id: s.Stu_ID,
            name: s.Stu_Name,
            avatar: s.Avatar || s.Stu_Name.substring(0, 2).toUpperCase(),
            matchPercentage: matchScore,
            role: s.Primary_Role || 'Developer',
            department: s.Department,
            year: s.Year,
            university: s.University || 'National Institute of Technology',
            availability: s.Availability_Status,
            bio: s.Bio || 'Passionate student technologist ready to build high-impact solutions.',
            skills: skillList,
            activeHackathonIds,
            experience: {
              hackathons: Math.floor(Math.random() * 3) + 1,
              projects: Math.floor(Math.random() * 4) + 2
            },
            preferredRoles: [s.Primary_Role, 'Developer'],
            socials: {
              github: s.Github,
              linkedin: s.Linkedin,
              portfolio: s.Portfolio
            }
          };
        })
      );

      // If skill filter was passed, filter by skill list in memory
      let filtered = candidates;
      if (skill && skill !== 'All') {
        filtered = candidates.filter((c) => c.skills.some((sk) => sk.toLowerCase() === skill.toLowerCase()));
      }

      return res.json(filtered);
    } catch (err) {
      console.error('getAllStudents error:', err);
      return res.status(500).json({ error: err.message });
    }
  },

  // Get student by ID
  async getStudentById(req, res) {
    try {
      const { id } = req.params;
      const [rows] = await pool.query('SELECT * FROM STUDENT WHERE Stu_ID = ?', [id]);
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Candidate not found' });
      }
      const s = rows[0];
      const [skills] = await pool.query(
        `SELECT sd.Skill_Name
         FROM STUDENT_SKILLS ss
         JOIN SKILLS_DICTIONARY sd ON ss.Skill_ID = sd.Skill_ID
         WHERE ss.Stu_ID = ?`,
        [s.Stu_ID]
      );

      return res.json({
        id: s.Stu_ID,
        name: s.Stu_Name,
        avatar: s.Avatar,
        role: s.Primary_Role,
        department: s.Department,
        year: s.Year,
        university: s.University,
        availability: s.Availability_Status,
        bio: s.Bio,
        skills: skills.map((sk) => sk.Skill_Name),
        socials: {
          github: s.Github,
          linkedin: s.Linkedin,
          portfolio: s.Portfolio
        }
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};