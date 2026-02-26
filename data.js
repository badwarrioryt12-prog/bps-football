(function () {
  const KEY = 'bps_league_v1';
  const SID = () => Math.random().toString(36).slice(2, 10);

  const seed = {
    teams: [
      { id: 't1', name: 'BPS Blazers', logo: 'BB', mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 },
      { id: 't2', name: 'Pilani Panthers', logo: 'PP', mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 },
      { id: 't3', name: 'Desert Warriors', logo: 'DW', mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 },
      { id: 't4', name: 'Scholars United', logo: 'SU', mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }
    ],
    players: [
      { id: 'p1', teamId: 't1', name: 'Arjun Mehta', number: 9, position: 'Forward', goals: 4, matches: 3, assists: 1, photo: 'AM' },
      { id: 'p2', teamId: 't2', name: 'Rahul Singh', number: 10, position: 'Midfielder', goals: 3, matches: 3, assists: 2, photo: 'RS' },
      { id: 'p3', teamId: 't3', name: 'Kabir Jain', number: 1, position: 'Goalkeeper', goals: 0, matches: 3, assists: 0, photo: 'KJ' },
      { id: 'p4', teamId: 't4', name: 'Ishaan Roy', number: 7, position: 'Forward', goals: 2, matches: 3, assists: 0, photo: 'IR' }
    ],
    matches: [
      { id: 'm1', home: 't1', away: 't2', date: '2026-03-10T15:30', status: 'finished', homeScore: 2, awayScore: 1, minute: 90, scorers: ['Arjun 22\'', 'Rahul 49\'', 'Arjun 71\''], stats: { possession: '55-45', shots: '12-9', cards: '1-2' } },
      { id: 'm2', home: 't3', away: 't4', date: '2026-03-12T16:00', status: 'live', homeScore: 1, awayScore: 1, minute: 63, scorers: ['Ishaan 11\'', 'Kabir(OG) 58\''], stats: { possession: '49-51', shots: '7-8', cards: '2-1' } },
      { id: 'm3', home: 't2', away: 't3', date: '2026-03-18T15:00', status: 'upcoming', homeScore: 0, awayScore: 0, minute: 0, scorers: [], stats: { possession: '-', shots: '-', cards: '-' } }
    ],
    announcements: [
      { id: 'a1', text: 'BPS Football League opening ceremony starts at 4 PM on Saturday.', date: '2026-03-01' },
      { id: 'a2', text: 'Fair-play week: captains to attend briefing in the school auditorium.', date: '2026-03-05' }
    ],
    videos: [
      { id: 'v1', title: 'BPS Football League Live', url: 'https://www.youtube.com/embed?listType=user_uploads&list=siddharthrai5936' }
    ],
    activity: []
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const teamBy = (data, id) => data.teams.find((team) => team.id === id);

  const resetTeamStats = (team) => {
    team.mp = 0; team.w = 0; team.d = 0; team.l = 0; team.gf = 0; team.ga = 0;
  };

  const recomputeFromMatches = (data) => {
    data.teams.forEach(resetTeamStats);
    data.matches
      .filter((match) => match.status === 'finished')
      .forEach((match) => {
        const home = teamBy(data, match.home);
        const away = teamBy(data, match.away);
        if (!home || !away) return;

        home.mp += 1; away.mp += 1;
        home.gf += Number(match.homeScore) || 0;
        home.ga += Number(match.awayScore) || 0;
        away.gf += Number(match.awayScore) || 0;
        away.ga += Number(match.homeScore) || 0;

        if (match.homeScore > match.awayScore) {
          home.w += 1; away.l += 1;
        } else if (match.homeScore < match.awayScore) {
          away.w += 1; home.l += 1;
        } else {
          home.d += 1; away.d += 1;
        }
      });
  };

  const initData = () => {
    if (!localStorage.getItem(KEY)) {
      const initial = clone(seed);
      recomputeFromMatches(initial);
      localStorage.setItem(KEY, JSON.stringify(initial));
    }
  };

  const getData = () => {
    initData();
    return JSON.parse(localStorage.getItem(KEY));
  };

  const saveData = (data) => {
    recomputeFromMatches(data);
    localStorage.setItem(KEY, JSON.stringify(data));
  };

  const log = (data, msg) => {
    data.activity.unshift({ id: SID(), msg, at: new Date().toISOString() });
    data.activity = data.activity.slice(0, 20);
  };

  const pointsTable = () => {
    const data = getData();
    const table = data.teams.map((team) => ({ ...team, gd: team.gf - team.ga, pts: team.w * 3 + team.d }));
    table.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
    return table;
  };

  const topScorers = () => {
    const data = getData();
    return data.players
      .map((player) => ({ ...player, teamName: teamBy(data, player.teamId)?.name || '-' }))
      .sort((a, b) => b.goals - a.goals);
  };

  window.BPSData = {
    KEY,
    SID,
    initData,
    getData,
    saveData,
    clone,
    log,
    pointsTable,
    topScorers,
    teamBy,
    recomputeFromMatches
  };
})();
