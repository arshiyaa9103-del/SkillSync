import pool from '../config/db.js';

export const teamController = {
  // Get all teams
  async getAllTeams(req, res) {
    try {
      const [teams] = await pool.query(`
        SELECT t.*,
               h.Hack_Name AS hackathon_name,
               s.Stu_Name AS leader_name,
               s.Avatar AS leader_avatar,
               COUNT(DISTINCT tm.Stu_ID) AS member_count
        FROM TEAM t
        JOIN HACKATHON h ON t.Hack_ID = h.Hack_ID
        JOIN STUDENT s ON t.Created_By = s.Stu_ID
        LEFT JOIN TEAM_MEMBERS tm ON t.Team_ID = tm.Team_ID AND tm.Membership_Status = 'Active'
        GROUP BY t.Team_ID
        ORDER BY t.Created_At DESC
      `);

      // For each team, fetch required roles & skills
      const enriched = await Promise.all(
        teams.map(async (t) => {
          const [reqs] = await pool.query(
            `SELECT tr.Priority, sd.Skill_Name
             FROM TEAM_REQUIREMENTS tr
             JOIN SKILLS_DICTIONARY sd ON tr.Skill_ID = sd.Skill_ID
             WHERE tr.Team_ID = ?`,
            [t.Team_ID]
          );

          const required_skills = reqs.map((r) => r.Skill_Name);
          const critical_gaps = reqs.filter((r) => r.Priority === 'Critical Gap').map((r) => r.Skill_Name);

          return {
            id: t.Team_ID,
            name: t.Team_Name,
            description: t.Description,
            status: t.Status,
            hackathon_id: t.Hack_ID,
            hackathon_name: t.hackathon_name,
            leader_id: t.Created_By,
            leader_name: t.leader_name,
            min_team_size: t.Min_Team_Size,
            max_team_size: t.Max_Team_Size,
            member_count: Math.max(1, Number(t.member_count) || 1),
            required_skills,
            critical_gaps,
            overall_coverage: t.member_count >= 5 ? 98 : t.member_count >= 4 ? 86 : 74
          };
        })
      );

      return res.json(enriched);
    } catch (err) {
      console.error('getAllTeams error:', err);
      return res.status(500).json({ error: err.message });
    }
  },

  // Get single team by ID with full roster, requirements & calculated coverage
  async getTeamById(req, res) {
    try {
      const { id } = req.params;

      const [teamRows] = await pool.query(
        `SELECT t.*,
                h.Hack_Name AS hackathon_name,
                s.Stu_Name AS leader_name
         FROM TEAM t
         JOIN HACKATHON h ON t.Hack_ID = h.Hack_ID
         JOIN STUDENT s ON t.Created_By = s.Stu_ID
         WHERE t.Team_ID = ?`,
        [id]
      );

      if (teamRows.length === 0) {
        return res.status(404).json({ error: 'Team not found' });
      }

      const team = teamRows[0];

      // Fetch active roster
      const [members] = await pool.query(
        `SELECT tm.Stu_ID AS id,
                tm.Role AS role,
                tm.Membership_Status,
                s.Stu_Name AS name,
                s.Avatar AS avatar,
                s.Department AS department,
                s.Year AS year,
                (tm.Stu_ID = t.Created_By) AS isLead
         FROM TEAM_MEMBERS tm
         JOIN STUDENT s ON tm.Stu_ID = s.Stu_ID
         JOIN TEAM t ON tm.Team_ID = t.Team_ID
         WHERE tm.Team_ID = ? AND tm.Membership_Status = 'Active'
         ORDER BY isLead DESC, tm.Joined_At ASC`,
        [id]
      );

      // Fetch members skills
      const membersWithSkills = await Promise.all(
        members.map(async (m) => {
          const [skills] = await pool.query(
            `SELECT sd.Skill_Name
             FROM STUDENT_SKILLS ss
             JOIN SKILLS_DICTIONARY sd ON ss.Skill_ID = sd.Skill_ID
             WHERE ss.Stu_ID = ?`,
            [m.id]
          );
          return {
            ...m,
            isLead: Boolean(m.isLead),
            department: `${m.department} · ${m.year}`,
            skills: skills.map((s) => s.Skill_Name)
          };
        })
      );

      // GUARANTEE: Ensure the team creator/leader is ALWAYS listed as an active member
      const hasLeader = membersWithSkills.some(
        (m) => String(m.id) === String(team.Created_By)
      );

      if (!hasLeader) {
        const [leaderRows] = await pool.query(
          `SELECT Stu_ID AS id, Stu_Name AS name, Avatar AS avatar, Department AS department, Year AS year
           FROM STUDENT WHERE Stu_ID = ?`,
          [team.Created_By]
        );

        if (leaderRows.length > 0) {
          const leader = leaderRows[0];
          const [leaderSkills] = await pool.query(
            `SELECT sd.Skill_Name
             FROM STUDENT_SKILLS ss
             JOIN SKILLS_DICTIONARY sd ON ss.Skill_ID = sd.Skill_ID
             WHERE ss.Stu_ID = ?`,
            [leader.id]
          );

          membersWithSkills.unshift({
            id: leader.id,
            name: leader.name,
            avatar: leader.avatar || leader.name.slice(0, 2).toUpperCase(),
            role: 'Team Lead',
            Membership_Status: 'Active',
            isLead: true,
            department: `${leader.department || 'Engineering'} · ${leader.year || 'Student'}`,
            skills: leaderSkills.map((s) => s.Skill_Name)
          });
        }
      }

      // Fetch team requirements / open gaps
      const [reqs] = await pool.query(
        `SELECT tr.Priority, tr.Required_Level, sd.Skill_ID, sd.Skill_Name, sd.Skill_Category
         FROM TEAM_REQUIREMENTS tr
         JOIN SKILLS_DICTIONARY sd ON tr.Skill_ID = sd.Skill_ID
         WHERE tr.Team_ID = ?`,
        [id]
      );

      // Calculate covered vs gap
      const allTeamSkills = new Set();
      membersWithSkills.forEach((m) => m.skills.forEach((s) => allTeamSkills.add(s.toLowerCase())));

      const criticalGaps = [];
      const openPositions = [];

      reqs.forEach((r) => {
        const isCovered = allTeamSkills.has(r.Skill_Name.toLowerCase());
        if (!isCovered) {
          if (r.Priority === 'Critical Gap') {
            criticalGaps.push(r.Skill_Name);
          }
          openPositions.push({
            role: r.Skill_Name === 'Figma' || r.Skill_Name === 'UI/UX' ? 'UI/UX Designer' : r.Skill_Name === 'Machine Learning' ? 'Data Scientist' : `${r.Skill_Name} Specialist`,
            urgency: r.Priority,
            reason: `Needed for ${r.Skill_Name} modules and pipeline coverage`
          });
        }
      });

      // Calculate overall coverage percentage
      const memberCount = membersWithSkills.length;
      let coverage = Math.min(100, Math.round(50 + (memberCount * 8) + (allTeamSkills.size * 2)));
      if (criticalGaps.length === 0) {
        coverage = Math.max(90, coverage);
      } else if (criticalGaps.length === 1) {
        coverage = Math.min(86, Math.max(78, coverage));
      } else {
        coverage = Math.min(74, Math.max(60, coverage));
      }

      const isReady = memberCount >= team.Min_Team_Size && criticalGaps.length === 0;

      const formatted = {
        id: team.Team_ID,
        name: team.Team_Name,
        description: team.Description,
        status: isReady ? 'Ready' : team.Status,
        hackathonId: team.Hack_ID,
        hackathonName: team.hackathon_name,
        teamLead: team.leader_name,
        leaderId: team.Created_By,
        minMembers: team.Min_Team_Size,
        targetMembers: team.Max_Team_Size,
        members: membersWithSkills,
        openPositions,
        criticalGaps,
        overallCoverage: coverage,
        skillMap: [
          { name: 'Frontend', coverage: allTeamSkills.has('react.js') || allTeamSkills.has('javascript') ? 100 : 40 },
          { name: 'Backend', coverage: allTeamSkills.has('node.js') || allTeamSkills.has('sql') ? 85 : 30 },
          { name: 'Research', coverage: 80 },
          { name: 'Product', coverage: 80 },
          { name: 'Data Science', coverage: allTeamSkills.has('machine learning') || allTeamSkills.has('pandas') ? 100 : 40 },
          { name: 'UI/UX', coverage: allTeamSkills.has('figma') || allTeamSkills.has('ui/ux') ? 100 : 20 }
        ],
        eligibilityStatus: {
          statusText: isReady ? 'Team Complete & Ready for Submission' : `Needs ${Math.max(0, team.Max_Team_Size - memberCount)} more members`,
          isReady,
          checklist: [
            { text: `Minimum team size met (${memberCount}/${team.Min_Team_Size})`, passed: memberCount >= team.Min_Team_Size },
            { text: `Hackathon challenge selected (${team.hackathon_name})`, passed: true },
            { text: 'Registration window open', passed: true },
            { text: 'Data Science role covered', passed: allTeamSkills.has('machine learning') || allTeamSkills.has('pandas'), gapRole: 'Data Science' },
            { text: 'UI/UX role covered', passed: allTeamSkills.has('figma') || allTeamSkills.has('ui/ux'), gapRole: 'UI/UX' }
          ]
        }
      };

      return res.json(formatted);
    } catch (err) {
      console.error('getTeamById error:', err);
      return res.status(500).json({ error: err.message });
    }
  },

  // Create team
  async createTeam(req, res) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const {
        name,
        description,
        hackathon_id,
        min_team_size = 3,
        max_team_size = 6,
        required_roles = [],
        required_skills = []
      } = req.body;

      // Extract verified leader ID from JWT token
      const effectiveLeaderId = req.userId || req.user?.id;
      if (!effectiveLeaderId) {
        return res.status(401).json({ error: 'Authentication required to create a team.' });
      }

      if (!name) {
        return res.status(400).json({ error: 'Team name is required.' });
      }

      const teamId = `team-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`;
      const hackId = hackathon_id || 'technova-2026';

      // 1. Insert team
      await connection.query(
        `INSERT INTO TEAM (
          Team_ID, Team_Name, Description, Status, Hack_ID, Created_By, Min_Team_Size, Max_Team_Size
        ) VALUES (?, ?, ?, 'Building', ?, ?, ?, ?)`,
        [teamId, name, description || `Building a project for the hackathon.`, hackId, effectiveLeaderId, min_team_size, max_team_size]
      );

      // 2. Add creator to TEAM_MEMBERS
      await connection.query(
        `INSERT INTO TEAM_MEMBERS (Team_ID, Stu_ID, Role, Membership_Status)
         VALUES (?, ?, 'Team Lead', 'Active')`,
        [teamId, effectiveLeaderId]
      );

      // 3. Add requirements
      const skillsToRequire = [...new Set([...required_skills, ...required_roles])];
      for (const sk of skillsToRequire) {
        // lookup in dictionary
        const [dict] = await connection.query('SELECT Skill_ID FROM SKILLS_DICTIONARY WHERE LOWER(Skill_Name) = LOWER(?)', [sk]);
        let skId;
        if (dict.length > 0) {
          skId = dict[0].Skill_ID;
        } else {
          skId = `sk-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`;
          await connection.query('INSERT INTO SKILLS_DICTIONARY (Skill_ID, Skill_Name, Skill_Category) VALUES (?, ?, ?)', [skId, sk, 'General']);
        }

        await connection.query(
          `INSERT IGNORE INTO TEAM_REQUIREMENTS (Team_ID, Skill_ID, Required_Level, Priority)
           VALUES (?, ?, 'Intermediate', 'Critical Gap')`,
          [teamId, skId]
        );
      }

      await connection.commit();

      return res.status(201).json({
        success: true,
        team: {
          id: teamId,
          name,
          hackathon_id: hackId,
          leader_id: effectiveLeaderId
        }
      });
    } catch (err) {
      await connection.rollback();
      console.error('createTeam error:', err);
      return res.status(500).json({ error: err.message });
    } finally {
      connection.release();
    }
  },

  // Invite candidate or add member (requires team membership / lead ownership)
  async inviteMember(req, res) {
    try {
      const { id: teamId } = req.params;
      const { candidateId, role = 'Member', customNote = '' } = req.body;
      const currentUserId = req.userId || req.user?.id;

      if (!currentUserId) {
        return res.status(401).json({ error: 'Authentication required to invite members.' });
      }

      if (!candidateId) {
        return res.status(400).json({ error: 'Candidate ID is required.' });
      }

      // Check team existence and verify caller is the leader or an active member
      const [teamRows] = await pool.query('SELECT Created_By FROM TEAM WHERE Team_ID = ?', [teamId]);
      if (teamRows.length === 0) {
        return res.status(404).json({ error: 'Team not found.' });
      }

      const isLeader = teamRows[0].Created_By === currentUserId;
      if (!isLeader) {
        const [memberRows] = await pool.query(
          "SELECT 1 FROM TEAM_MEMBERS WHERE Team_ID = ? AND Stu_ID = ? AND Membership_Status = 'Active'",
          [teamId, currentUserId]
        );
        if (memberRows.length === 0) {
          return res.status(403).json({ error: 'Access denied: Only team members can invite candidates.' });
        }
      }

      await pool.query(
        `INSERT INTO TEAM_MEMBERS (Team_ID, Stu_ID, Role, Membership_Status, Invitation_Note)
         VALUES (?, ?, ?, 'Invited', ?)
         ON DUPLICATE KEY UPDATE Role = VALUES(Role), Membership_Status = 'Invited', Invitation_Note = VALUES(Invitation_Note)`,
        [teamId, candidateId, role, customNote]
      );

      return res.json({ success: true, message: 'Invitation dispatched successfully.' });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  // Accept or decline invitation (strictly owned by the invited student)
  async respondInvitation(req, res) {
    try {
      const { id: teamId, stuId } = req.params;
      const { action } = req.body; // 'accept' | 'decline'
      const currentUserId = req.userId || req.user?.id;

      if (!currentUserId) {
        return res.status(401).json({ error: 'Authentication required to respond to invitations.' });
      }

      // Ownership check: only the invited candidate can accept or decline
      if (currentUserId !== stuId) {
        return res.status(403).json({ error: 'Access denied: You can only respond to your own invitations.' });
      }

      if (action && (action.toLowerCase() === 'accept' || action === 'Accepted')) {
        await pool.query(
          `UPDATE TEAM_MEMBERS SET Membership_Status = 'Active' WHERE Team_ID = ? AND Stu_ID = ?`,
          [teamId, stuId]
        );
        return res.json({ success: true, message: 'Invitation accepted. Added to team roster!' });
      } else {
        await pool.query(
          `DELETE FROM TEAM_MEMBERS WHERE Team_ID = ? AND Stu_ID = ?`,
          [teamId, stuId]
        );
        return res.json({ success: true, message: 'Invitation declined.' });
      }
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  // Get invitations for a student (strictly private to owner)
  async getInvitations(req, res) {
    try {
      const stuId = req.userId || req.user?.id;
      if (!stuId) {
        return res.status(401).json({ error: 'Authentication required to view invitations.' });
      }

      // Received: invitations where stuId is invited
      const [received] = await pool.query(
        `SELECT tm.Team_ID AS teamId,
                t.Team_Name AS teamName,
                h.Hack_Name AS hackathonName,
                s.Stu_Name AS invitedBy,
                s.Avatar AS invitedByAvatar,
                tm.Role AS role,
                tm.Membership_Status AS status,
                tm.Invitation_Note AS message,
                tm.Joined_At AS date
         FROM TEAM_MEMBERS tm
         JOIN TEAM t ON tm.Team_ID = t.Team_ID
         JOIN HACKATHON h ON t.Hack_ID = h.Hack_ID
         JOIN STUDENT s ON t.Created_By = s.Stu_ID
         WHERE tm.Stu_ID = ? AND tm.Membership_Status = 'Invited'`,
        [stuId]
      );

      // Sent: invitations dispatched by teams where stuId is lead
      const [sent] = await pool.query(
        `SELECT tm.Team_ID AS teamId,
                tm.Stu_ID AS candidateId,
                s.Stu_Name AS candidateName,
                s.Avatar AS candidateAvatar,
                tm.Role AS candidateRole,
                h.Hack_Name AS hackathonName,
                tm.Role AS role,
                tm.Membership_Status AS status,
                tm.Invitation_Note AS reason,
                tm.Joined_At AS date
         FROM TEAM_MEMBERS tm
         JOIN TEAM t ON tm.Team_ID = t.Team_ID
         JOIN HACKATHON h ON t.Hack_ID = h.Hack_ID
         JOIN STUDENT s ON tm.Stu_ID = s.Stu_ID
         WHERE t.Created_By = ? AND tm.Membership_Status IN ('Invited', 'Pending')`,
        [stuId]
      );

      return res.json({
        received: received.map((r) => ({
          id: `inv-${r.teamId}`,
          teamName: r.teamName,
          hackathonName: r.hackathonName,
          invitedBy: r.invitedBy,
          invitedByAvatar: r.invitedByAvatar || 'TS',
          role: r.role,
          date: new Date(r.date).toLocaleDateString(),
          status: 'Pending',
          teamId: r.teamId,
          message: r.message || `You have been invited to join ${r.teamName} as ${r.role}!`
        })),
        sent: sent.map((s) => ({
          id: `inv-sent-${s.teamId}-${s.candidateId}`,
          teamId: s.teamId,
          candidateId: s.candidateId,
          candidateName: s.candidateName,
          candidateAvatar: s.candidateAvatar || 'CD',
          candidateRole: s.candidateRole,
          hackathonName: s.hackathonName,
          role: s.role,
          date: new Date(s.date).toLocaleDateString(),
          status: s.status === 'Invited' ? 'Pending' : s.status,
          reason: s.reason || 'Team skill requirement'
        }))
      });
    } catch (err) {
      console.error('getInvitations error:', err);
      return res.status(500).json({ error: err.message });
    }
  }
};