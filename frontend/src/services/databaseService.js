import { api } from './api';
import { initialTeam, initialHackathons, initialCurrentUser } from '../data/mockData';

// Local persistent keys for fallback demo mode
const STORAGE_KEYS = {
  TEAMS: 'skillsync_db_teams_v2',
  MEMBERS: 'skillsync_db_members_v2',
  SAVED_HACKATHONS: 'skillsync_db_saved_hackathons_v2',
};

// Seed initial data if not already present in localStorage
const initializeLocalStorage = () => {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(STORAGE_KEYS.TEAMS)) {
    const defaultTeams = [
      {
        id: initialTeam.id,
        name: initialTeam.name,
        description: initialTeam.description,
        hackathon_id: initialTeam.hackathonId,
        hackathon_name: initialTeam.hackathonName,
        leader_id: 'aarav-demo',
        leader_name: initialTeam.teamLead,
        min_team_size: initialTeam.minMembers,
        max_team_size: initialTeam.targetMembers,
        required_roles: ['Data Scientist', 'UI/UX Designer'],
        required_skills: ['Python', 'Pandas', 'Figma', 'UI/UX'],
        status: initialTeam.status,
        overall_coverage: initialTeam.overallCoverage,
        critical_gaps: initialTeam.criticalGaps,
        created_at: new Date('2026-10-01').toISOString(),
        updated_at: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(defaultTeams));
  }

  if (!localStorage.getItem(STORAGE_KEYS.MEMBERS)) {
    const defaultMembers = initialTeam.members.map((m) => ({
      id: `mem-${m.id}`,
      team_id: initialTeam.id,
      user_id: m.id === 'user-aarav' ? 'aarav-demo' : m.id,
      name: m.name,
      avatar: m.avatar,
      role: m.role,
      is_lead: m.isLead,
      department: m.department,
      skills: m.skills,
      joined_at: new Date('2026-10-01').toISOString()
    }));
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(defaultMembers));
  }
};

initializeLocalStorage();

// ==========================================
// DATABASE SERVICE (MySQL + Express Backend)
// ==========================================

export const databaseService = {
  // Fetch all teams
  async getTeams() {
    // 1. Try real MySQL backend
    const res = await api.get('/teams');
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return { data: res.data, error: null };
    }

    // 2. Fallback to localStorage
    const localTeams = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEAMS) || '[]');
    const localMembers = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS) || '[]');

    const enriched = localTeams.map((team) => {
      const members = localMembers.filter((m) => m.team_id === team.id);
      return {
        ...team,
        member_count: members.length,
        members
      };
    });

    return { data: enriched, error: null };
  },

  // Fetch team by ID
  async getTeamById(teamId) {
    // 1. Try real MySQL backend
    const res = await api.get(`/teams/${teamId}`);
    if (res.data && res.data.id) {
      return { data: res.data, error: null };
    }

    // 2. Fallback to localStorage
    const localTeams = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEAMS) || '[]');
    const localMembers = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS) || '[]');

    const team = localTeams.find((t) => t.id === teamId);
    if (!team) {
      return { data: null, error: 'Team not found' };
    }

    const members = localMembers.filter((m) => m.team_id === teamId);
    return {
      data: {
        ...team,
        members,
        member_count: members.length
      },
      error: null
    };
  },

  // Create a new team and persist to DB
  async createTeam(teamPayload) {
    // 1. Try real MySQL backend
    const res = await api.post('/teams', teamPayload);
    if (res.data && res.data.success && res.data.team) {
      return { data: res.data.team, error: null };
    }

    // 2. Fallback to local storage
    const {
      name,
      description,
      hackathon_id,
      hackathon_name,
      leader_id,
      leader_name,
      leader_avatar = 'U',
      leader_role = 'Team Lead',
      min_team_size = 3,
      max_team_size = 6,
      required_roles = [],
      required_skills = []
    } = teamPayload;

    const newTeamId = `team-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const newTeamRecord = {
      id: newTeamId,
      name,
      description: description || `Building a project for ${hackathon_name || 'the hackathon'}.`,
      hackathon_id: hackathon_id || null,
      hackathon_name: hackathon_name || 'Open Challenge',
      leader_id: leader_id || 'aarav-demo',
      leader_name: leader_name || 'Aarav Mehta',
      min_team_size: Number(min_team_size) || 3,
      max_team_size: Number(max_team_size) || 6,
      required_roles,
      required_skills,
      status: 'Building',
      overall_coverage: 50,
      critical_gaps: required_roles.slice(0, 3),
      created_at: now,
      updated_at: now
    };

    const newMemberRecord = {
      id: `mem-${Date.now().toString(36)}`,
      team_id: newTeamId,
      user_id: leader_id || 'aarav-demo',
      name: leader_name || 'Aarav Mehta',
      avatar: leader_avatar || 'AM',
      role: leader_role || 'Team Lead',
      is_lead: true,
      department: 'Computer Science',
      skills: ['Full Stack', 'System Design'],
      joined_at: now
    };

    const localTeams = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEAMS) || '[]');
    const localMembers = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBERS) || '[]');

    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify([newTeamRecord, ...localTeams]));
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify([...localMembers, newMemberRecord]));

    return {
      data: {
        ...newTeamRecord,
        members: [newMemberRecord],
        member_count: 1
      },
      error: null
    };
  },

  // Save / Bookmark a hackathon
  async saveHackathon(hackathonId, stuId = 'aarav-demo') {
    // 1. Try real MySQL backend
    const res = await api.post(`/hackathons/${hackathonId}/save`, { stuId });
    if (res.data && res.data.saved) {
      localStorage.setItem(STORAGE_KEYS.SAVED_HACKATHONS, JSON.stringify(res.data.saved));
      return { isSaved: res.data.isSaved, saved: res.data.saved };
    }

    // 2. Fallback
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED_HACKATHONS) || '[]');
    if (!saved.includes(hackathonId)) {
      const updated = [...saved, hackathonId];
      localStorage.setItem(STORAGE_KEYS.SAVED_HACKATHONS, JSON.stringify(updated));
      return { isSaved: true, saved: updated };
    } else {
      const updated = saved.filter((id) => id !== hackathonId);
      localStorage.setItem(STORAGE_KEYS.SAVED_HACKATHONS, JSON.stringify(updated));
      return { isSaved: false, saved: updated };
    }
  },

  async getSavedHackathonIds(stuId = 'aarav-demo') {
    const res = await api.get('/hackathons/saved', { stuId });
    if (res.data && Array.isArray(res.data)) {
      return res.data;
    }
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED_HACKATHONS) || '[]');
  },

  // Hackathons
  async getHackathons(filters = {}) {
    const res = await api.get('/hackathons', filters);
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return initialHackathons;
  },

  async getHackathonById(id) {
    const res = await api.get(`/hackathons/${id}`);
    if (res.data && res.data.id) {
      return res.data;
    }
    return initialHackathons.find((h) => h.id === id) || null;
  },

  async createHackathon(payload) {
    return await api.post('/hackathons', payload);
  },

  // Students & Candidates
  async getStudents(filters = {}) {
    const res = await api.get('/students', filters);
    if (res.data && Array.isArray(res.data) && res.data.length > 0) {
      return res.data;
    }
    return null;
  },

  // Invitations
  async getInvitations(stuId = 'aarav-demo') {
    const res = await api.get('/teams/invitations', { stuId });
    if (res.data && (Array.isArray(res.data.received) || Array.isArray(res.data.sent))) {
      return res.data;
    }
    return null;
  },

  async sendInvitation(teamId, candidateId, role, note) {
    return await api.post(`/teams/${teamId}/invite`, { candidateId, role, customNote: note });
  },

  async respondInvitation(teamId, stuId, action) {
    return await api.post(`/teams/${teamId}/members/${stuId}/respond`, { action });
  },

  // Team Chat
  async getChatMessages(teamId, currentUserId) {
    const res = await api.get(`/chat/${teamId}`, { currentUserId });
    if (res.data && Array.isArray(res.data)) {
      return res.data;
    }
    return null;
  },

  async sendChatMessage(teamId, senderId, text) {
    return await api.post(`/chat/${teamId}`, { senderId, text });
  }
};
