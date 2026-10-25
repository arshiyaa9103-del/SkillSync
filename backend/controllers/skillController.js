import pool from '../config/db.js';

export const skillController = {
  // Get all skills from master dictionary
  async getAllSkills(req, res) {
    try {
      const [rows] = await pool.query('SELECT * FROM SKILLS_DICTIONARY ORDER BY Skill_Name ASC');
      return res.json(rows);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};
