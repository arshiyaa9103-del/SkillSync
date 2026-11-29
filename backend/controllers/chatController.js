import pool from '../config/db.js';

export const chatController = {
  // Get messages for a team
  async getMessages(req, res) {
    try {
      const { teamId } = req.params;
      const currentUserId = req.user?.id || req.query.currentUserId || 'aarav-demo';

      const [rows] = await pool.query(
        `SELECT tm.Message_ID AS id,
                tm.Message_Text AS text,
                tm.Created_At,
                s.Stu_Name AS sender,
                s.Avatar AS avatar,
                s.Primary_Role AS role,
                (tm.Stu_ID = ?) AS isMe
         FROM TEAM_MESSAGES tm
         JOIN STUDENT s ON tm.Stu_ID = s.Stu_ID
         WHERE tm.Team_ID = ?
         ORDER BY tm.Created_At ASC`,
        [currentUserId, teamId]
      );

      const formatted = rows.map((r) => ({
        id: r.id,
        sender: r.sender,
        avatar: r.avatar,
        role: r.role,
        text: r.text,
        time: new Date(r.Created_At).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: Boolean(r.isMe)
      }));

      return res.json(formatted);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  // Post message to team channel
  async sendMessage(req, res) {
    try {
      const { teamId } = req.params;
      const { text } = req.body;
      const senderId = req.user?.id || req.body.senderId || 'aarav-demo';

      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'Message text is required.' });
      }

      const msgId = `msg-${Date.now().toString(36)}`;
      await pool.query(
        `INSERT INTO TEAM_MESSAGES (Message_ID, Team_ID, Stu_ID, Message_Text)
         VALUES (?, ?, ?, ?)`,
        [msgId, teamId, senderId, text.trim()]
      );

      return res.status(201).json({
        id: msgId,
        text: text.trim(),
        time: 'Just now',
        isMe: true
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
};
