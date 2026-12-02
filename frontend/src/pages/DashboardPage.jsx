import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { databaseService } from '../services/databaseService';
import ProgressBar from '../components/common/ProgressBar';
import Button from '../components/common/Button';
import Avatar from '../components/common/Avatar';
import StatusBadge from '../components/common/StatusBadge';
import MatchCard from '../components/cards/MatchCard';
import {
  Trophy,
  Users,
  TrendingUp,
  Inbox,
  AlertTriangle,
  ArrowRight,
  UserPlus,
  Layers,
  CheckCircle2,
  PlusCircle
} from 'lucide-react';

const DashboardPage = () => {
  const {
    authState,
    currentUser,
    team: defaultTeamNova,
    candidates,
    invitations,
    dbTeams
  } = useApp();

  const [primaryTeamDetail, setPrimaryTeamDetail] = useState(null);
  const [loadingPrimaryTeam, setLoadingPrimaryTeam] = useState(false);

  // Top 3 recommended candidates for the dashboard
  const topRecommendations = candidates.slice(0, 3);
  const pendingInvitesCount =
    invitations.sent.filter((i) => i.status === 'Pending').length + invitations.received.length;

  const currentUserId = authState?.userId || currentUser?.id;
  const currentUserName = (currentUser?.name || '').trim().toLowerCase();

  // Teams created/led by the currently logged-in user from the database
  const myCreatedTeams = dbTeams.filter(
    (t) =>
      t.id !== 'team-nova' &&
      authState?.isAuthenticated &&
      String(t.leader_id) === String(currentUserId)
  );

  // Check if the logged-in user is actually the leader or a member of Team Nova
  const isPartOfTeamNova = Boolean(
    authState?.isAuthenticated &&
    defaultTeamNova &&
    (String(defaultTeamNova.leaderId) === String(currentUserId) ||
      (defaultTeamNova.teamLead &&
        defaultTeamNova.teamLead.trim().toLowerCase() === currentUserName) ||
      (Array.isArray(defaultTeamNova.members) &&
        defaultTeamNova.members.some(
          (m) =>
            String(m.id) === String(currentUserId) ||
            (m.name && m.name.trim().toLowerCase() === currentUserName)
        )))
  );

  // Determine the user's primary team (prioritize their own created DB team, else Team Nova ONLY if they belong to it)
  const primaryDbTeam = myCreatedTeams[0] || null;
  const additionalCreatedTeams = primaryDbTeam ? myCreatedTeams.slice(1) : [];

  useEffect(() => {
    let isMounted = true;
    if (primaryDbTeam?.id) {
      setLoadingPrimaryTeam(true);
      databaseService
        .getTeamById(primaryDbTeam.id)
        .then((res) => {
          if (isMounted && res?.data) {
            setPrimaryTeamDetail(res.data);
          }
        })
        .catch(() => { })
        .finally(() => {
          if (isMounted) setLoadingPrimaryTeam(false);
        });
    } else {
      setPrimaryTeamDetail(null);
    }
    return () => {
      isMounted = false;
    };
  }, [primaryDbTeam?.id]);

  // Build normalized active team object for the logged-in user (or null if they have no team)
  const activeUserTeam = (() => {
    if (primaryDbTeam) {
      const src = primaryTeamDetail || primaryDbTeam;
      const leaderName = src.teamLead || src.leader_name || currentUser?.name || 'Team Lead';
      const members =
        Array.isArray(src.members) && src.members.length > 0
          ? src.members
          : [
            {
              id: currentUserId,
              name: leaderName,
              avatar: leaderName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase(),
              role: 'Team Lead',
              isLead: true
            }
          ];
      const targetMembers = src.targetMembers || src.max_team_size || 6;
      const minMembers = src.minMembers || src.min_team_size || 3;
      const coverage = src.overallCoverage || src.overall_coverage || 74;
      const criticalGaps = src.criticalGaps || src.critical_gaps || [];
      const skillMap =
        Array.isArray(src.skillMap) && src.skillMap.length > 0
          ? src.skillMap
          : [
            { name: 'Frontend', coverage: 40 },
            { name: 'Backend', coverage: 30 },
            { name: 'Research', coverage: 80 },
            { name: 'Product', coverage: 80 },
            { name: 'Data Science', coverage: 40 },
            { name: 'UI/UX', coverage: 20 }
          ];

      return {
        id: src.id,
        name: src.name,
        hackathonName: src.hackathonName || src.hackathon_name || 'Hackathon Challenge',
        status: src.status || 'Building',
        teamLead: leaderName,
        members,
        targetMembers,
        minMembers,
        overallCoverage: coverage,
        criticalGaps,
        skillMap,
        eligibilityStatus: src.eligibilityStatus || {
          statusText:
            members.length >= minMembers && criticalGaps.length === 0
              ? 'Team Complete & Ready for Submission'
              : `Needs ${Math.max(0, targetMembers - members.length)} more members`
        }
      };
    }

    if (isPartOfTeamNova) {
      return defaultTeamNova;
    }

    return null;
  })();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Good afternoon, {currentUser.name.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Here's what needs your attention today.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!activeUserTeam && (
            <Link to="/create-team">
              <Button variant="primary" size="md" icon={PlusCircle}>
                Create a Team
              </Button>
            </Link>
          )}
          <Link to="/find-teammates">
            <Button variant={activeUserTeam ? 'primary' : 'outline'} size="md" icon={UserPlus}>
              Find Teammates
            </Button>
          </Link>
          <Link to="/hackathons">
            <Button variant="outline" size="md" icon={Trophy}>
              Browse Hackathons
            </Button>
          </Link>
        </div>
      </div>

      {/* Top Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Stat 1: Active Hackathons */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Active Hackathons
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#0F172A]">2</span>
            <span className="text-xs font-semibold text-[#16A34A] bg-[#F0FDF4] px-1.5 py-0.5 rounded">
              Registered
            </span>
          </div>
        </div>

        {/* Stat 2: Team Members */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Team Members
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-[#0891B2] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            {activeUserTeam ? (
              <>
                <span className="text-3xl font-black text-[#0F172A]">
                  {activeUserTeam.members.length}{' '}
                  <span className="text-lg text-[#64748B] font-medium">
                    / {activeUserTeam.targetMembers}
                  </span>
                </span>
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                  {activeUserTeam.targetMembers - activeUserTeam.members.length > 0
                    ? `${activeUserTeam.targetMembers - activeUserTeam.members.length} Open`
                    : 'Full'}
                </span>
              </>
            ) : (
              <>
                <span className="text-3xl font-black text-[#0F172A]">0</span>
                <Link to="/create-team" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  Create Team
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Stat 3: Skill Coverage */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Skill Coverage
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#16A34A] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            {activeUserTeam ? (
              <>
                <span className="text-3xl font-black text-[#2563EB]">
                  {activeUserTeam.overallCoverage}%
                </span>
                <span
                  className={`text-xs font-semibold px-1.5 py-0.5 rounded ${activeUserTeam.overallCoverage >= 85
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-blue-50 text-[#2563EB]'
                    }`}
                >
                  {activeUserTeam.overallCoverage >= 85 ? 'High Readiness' : 'Building'}
                </span>
              </>
            ) : (
              <>
                <span className="text-3xl font-black text-[#0F172A]">—</span>
                <span className="text-xs font-semibold text-[#64748B] bg-slate-100 px-1.5 py-0.5 rounded">
                  No Team Yet
                </span>
              </>
            )}
          </div>
        </div>

        {/* Stat 4: Pending Invites */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Pending Invites
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#0F172A]">{pendingInvitesCount}</span>
            <Link to="/invitations" className="text-xs font-semibold text-[#2563EB] hover:underline">
              View All
            </Link>
          </div>
        </div>
      </div>

      {/* Main Team Overview & Skill Gap Grid (or Empty State if user has no team) */}
      {activeUserTeam ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: USER'S TEAM CARD (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#06B6D4] text-white flex items-center justify-center font-black text-sm shadow-xs">
                    {activeUserTeam.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-[#0F172A] tracking-tight">
                      {activeUserTeam.name}
                    </h2>
                    <p className="text-xs text-[#2563EB] font-semibold">
                      {activeUserTeam.hackathonName}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <StatusBadge status={activeUserTeam.status} />
                <span className="text-xs font-bold text-[#64748B] bg-slate-100 px-2.5 py-1 rounded-full">
                  Members: {activeUserTeam.members.length} / {activeUserTeam.targetMembers}
                </span>
              </div>
            </div>

            {/* Team Progress Indicator */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-[#0F172A]">Overall Team Readiness</span>
                <span className="font-bold text-[#2563EB]">{activeUserTeam.overallCoverage}%</span>
              </div>
              <ProgressBar value={activeUserTeam.overallCoverage} showValue={false} height="lg" />
              <p className="text-[11px] text-[#64748B]">
                {activeUserTeam.eligibilityStatus.statusText} — target is 90%+ skill coverage with all core roles covered.
              </p>
            </div>

            {/* Active Members Grid */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                  Current Roster ({activeUserTeam.members.length})
                </span>
                <span className="text-xs text-[#64748B]">
                  Team Lead: {activeUserTeam.teamLead}
                </span>
              </div>
              {loadingPrimaryTeam ? (
                <p className="text-xs text-[#64748B] py-4">Loading team roster...</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeUserTeam.members.map((member, i) => (
                    <div
                      key={member.id || i}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={member.name} initials={member.avatar} size="sm" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#0F172A] truncate">
                            {member.name}{' '}
                            {(member.isLead || member.is_lead) && (
                              <span className="text-[10px] text-blue-600 font-semibold">(Lead)</span>
                            )}
                          </p>
                          <p className="text-[11px] text-[#2563EB] truncate font-medium">
                            {member.role}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
              <Link to={`/teams/${activeUserTeam.id}`} className="w-full sm:w-auto flex-1">
                <Button variant="outline" size="md" className="w-full" icon={Layers}>
                  Manage Team
                </Button>
              </Link>
              <Link to="/find-teammates" className="w-full sm:w-auto flex-1">
                <Button variant="primary" size="md" className="w-full" icon={UserPlus}>
                  Find Teammates
                </Button>
              </Link>
            </div>
          </div>

          {/* RIGHT: USER'S TEAM SKILL MAP & GAPS (5 Cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Your team's skill map</h3>
                <p className="text-xs text-[#64748B]">
                  Live balance of {activeUserTeam.name}'s tech stack coverage
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-black text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                  {activeUserTeam.overallCoverage}%
                </span>
              </div>
            </div>

            {/* Skill Map Horizontal Bars */}
            <div className="space-y-3.5">
              {activeUserTeam.skillMap.map((skill, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-[#0F172A]">{skill.name}</span>
                    <span
                      className={`font-bold ${skill.coverage >= 80
                          ? 'text-[#16A34A]'
                          : skill.coverage >= 50
                            ? 'text-[#0891B2]'
                            : 'text-[#EF4444]'
                        }`}
                    >
                      {skill.coverage}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/40">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ease-out ${skill.coverage >= 80
                          ? 'bg-[#16A34A]'
                          : skill.coverage >= 50
                            ? 'bg-[#06B6D4]'
                            : 'bg-[#EF4444]'
                        }`}
                      style={{ width: `${skill.coverage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Critical Gaps Banner */}
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  {activeUserTeam.criticalGaps.length} critical{' '}
                  {activeUserTeam.criticalGaps.length === 1 ? 'gap' : 'gaps'} detected
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {activeUserTeam.criticalGaps.length > 0 ? (
                  activeUserTeam.criticalGaps.map((gap, i) => (
                    <span
                      key={i}
                      className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-[#DC2626] border border-red-200 shadow-xs flex items-center gap-1"
                    >
                      ⚠ {gap}
                    </span>
                  ))
                ) : (
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    All critical team roles covered!
                  </span>
                )}
              </div>

              <div className="pt-2">
                <Link to="/find-teammates">
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full bg-[#D97706] hover:bg-[#B45309]"
                  >
                    Find people for these gaps
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* EMPTY STATE: User hasn't created or joined a team yet */
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8 sm:p-10 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" />
          </div>
          <div className="max-w-lg mx-auto space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
              You haven't created or joined a team yet
            </h2>
            <p className="text-sm text-[#64748B]">
              Create your own hackathon squad to unlock your live team skill map and roster tracker, or browse recommended teammates below to start building.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link to="/create-team">
              <Button variant="primary" size="md" icon={PlusCircle}>
                Create a Team
              </Button>
            </Link>
            <Link to="/find-teammates">
              <Button variant="outline" size="md" icon={UserPlus}>
                Explore Teammates
              </Button>
            </Link>
            <Link to="/invitations">
              <Button variant="outline" size="md" icon={Inbox}>
                Check Invitations ({pendingInvitesCount})
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* ADDITIONAL CREATED TEAMS (If the logged-in user leads more than 1 team) */}
      {additionalCreatedTeams.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#2563EB]" />
                Your Additional Created Teams ({additionalCreatedTeams.length})
              </h2>
              <p className="text-xs text-[#64748B]">Other active teams created and led by you</p>
            </div>
            <Link to="/create-team">
              <Button variant="outline" size="sm" icon={UserPlus}>
                Create Another Team
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {additionalCreatedTeams.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#0F172A]">{t.name}</h3>
                    <StatusBadge status={t.status || 'Building'} />
                  </div>
                  <p className="text-xs text-[#2563EB] font-medium flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" />
                    {t.hackathon_name}
                  </p>
                  <p className="text-xs text-[#64748B] line-clamp-2">{t.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">
                    {t.member_count || (t.members ? t.members.length : 1)} / {t.max_team_size || 6}{' '}
                    Members
                  </span>
                  <Link to={`/teams/${t.id}`}>
                    <Button variant="primary" size="sm">
                      View Team
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RECOMMENDED TEAMMATES SECTION */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Recommended teammates
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B]">
              {activeUserTeam
                ? `People who could strengthen ${activeUserTeam.name} based on skill complementarity.`
                : 'Top candidates you can invite once you create a team.'}
            </p>
          </div>

          <Link to="/find-teammates">
            <Button variant="outline" size="sm" icon={ArrowRight} iconPosition="right">
              View All Candidates
            </Button>
          </Link>
        </div>

        {/* Candidate Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topRecommendations.map((cand) => (
            <MatchCard key={cand.id} candidate={cand} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;