import pool from '../config/db.js';

export const chatController = {
  // Get messages for a team (restricted to team members)
  async getMessages(req, res) {
    try {
      const { teamId } = req.params;
      const currentUserId = req.userId || req.user?.id;

      if (!currentUserId) {
        return res.status(401).json({ error: 'Authentication required to view messages.' });
      }

      // Authorization check: Verify user is an active member or creator of this team
      const [membership] = await pool.query(
        `SELECT 1 FROM TEAM_MEMBERS WHERE Team_ID = ? AND Stu_ID = ? AND Membership_Status = 'Active'
         UNION
         SELECT 1 FROM TEAM WHERE Team_ID = ? AND Created_By = ?`,
        [teamId, currentUserId, teamId, currentUserId]
      );

      if (membership.length === 0) {
        return res.status(403).json({ error: 'Access denied: You must be an active team member to view this chat.' });
      }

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

  // Post message to team channel (strictly authenticated team members)
  async sendMessage(req, res) {
    try {
      const { teamId } = req.params;
      const { text } = req.body;
      const senderId = req.userId || req.user?.id;

      if (!senderId) {
        return res.status(401).json({ error: 'Authentication required to send messages.' });
      }

      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'Message text is required.' });
      }

      // Authorization check: Verify user is an active member or creator of this team
      const [membership] = await pool.query(
        `SELECT 1 FROM TEAM_MEMBERS WHERE Team_ID = ? AND Stu_ID = ? AND Membership_Status = 'Active'
         UNION
         SELECT 1 FROM TEAM WHERE Team_ID = ? AND Created_By = ?`,
        [teamId, senderId, teamId, senderId]
      );

      if (membership.length === 0) {
        return res.status(403).json({ error: 'Access denied: You must be an active team member to post in this chat.' });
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
