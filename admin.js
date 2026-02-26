(function () {
  const page = document.body.dataset.page;
  const ADMIN_USER = 'admin';
  const ADMIN_PASS = 'bpsfootball123';
  const SKEY = 'bps_admin_session';
  const $ = (q) => document.querySelector(q);

  const isAuthed = () => localStorage.getItem(SKEY) === 'true';
  const guard = () => {
    if (!isAuthed()) location.href = 'admin-login.html';
  };

  function loginInit() {
    document.querySelector('#loginForm')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const username = $('#username').value.trim();
      const password = $('#password').value;
      if (username === ADMIN_USER && password === ADMIN_PASS) {
        localStorage.setItem(SKEY, 'true');
        location.href = 'admin-dashboard.html';
      } else {
        $('#loginMsg').textContent = 'Invalid credentials';
      }
    });
  }

  function refresh() {
    location.reload();
  }

  function fillMatchForm(match) {
    $('#mId').value = match.id;
    $('#mHome').value = match.home;
    $('#mAway').value = match.away;
    $('#mDate').value = match.date;
    $('#mStatus').value = match.status;
    $('#mHs').value = match.homeScore;
    $('#mAs').value = match.awayScore;
    $('#mMin').value = match.minute;
    $('#mSc').value = (match.scorers || []).join(', ');
    $('#mPos').value = match.stats?.possession || '-';
    $('#mShots').value = match.stats?.shots || '-';
    $('#mCards').value = match.stats?.cards || '-';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function adminInit() {
    guard();
    const data = BPSData.getData();

    $('#logoutBtn')?.addEventListener('click', () => {
      localStorage.removeItem(SKEY);
      location.href = 'admin-login.html';
    });

    $('#kpi').innerHTML = `<div class='kpi'><small>Total Teams</small><h3>${data.teams.length}</h3></div><div class='kpi'><small>Total Players</small><h3>${data.players.length}</h3></div><div class='kpi'><small>Total Matches</small><h3>${data.matches.length}</h3></div><div class='kpi'><small>Live Matches</small><h3>${data.matches.filter((m) => m.status === 'live').length}</h3></div>`;
    $('#activity').innerHTML = data.activity.map((a) => `<div class='team-row'><span>${a.msg}</span><small>${new Date(a.at).toLocaleString()}</small></div>`).join('') || 'No recent activity';

    $('#teamList').innerHTML = data.teams.map((team) => `<div class='team-row'><span>${team.name}</span><button class='btn secondary' onclick="window.delTeam('${team.id}')">Delete</button></div>`).join('');
    $('#playerList').innerHTML = data.players.map((player) => `<div class='team-row'><span>${player.name} (${data.teams.find((team) => team.id === player.teamId)?.name || '-'})</span><button class='btn secondary' onclick="window.delPlayer('${player.id}')">Delete</button></div>`).join('');
    $('#matchList').innerHTML = data.matches.map((match) => `<div class='team-row'><span>${data.teams.find((team) => team.id === match.home)?.name} vs ${data.teams.find((team) => team.id === match.away)?.name} (${match.status})</span><div style='display:flex;gap:.4rem'><button class='btn secondary' onclick="window.editMatch('${match.id}')">Edit</button><button class='btn secondary' onclick="window.delMatch('${match.id}')">Delete</button></div></div>`).join('');
    $('#announceList').innerHTML = data.announcements.map((a) => `<div class='team-row'><span>${a.text}</span><button class='btn secondary' onclick="window.delAnn('${a.id}')">Delete</button></div>`).join('');

    const teamOptions = data.teams.map((team) => `<option value='${team.id}'>${team.name}</option>`).join('');
    $('#pTeam').innerHTML = teamOptions;
    $('#mHome').innerHTML = teamOptions;
    $('#mAway').innerHTML = teamOptions;

    $('#addTeam').addEventListener('submit', (event) => {
      event.preventDefault();
      const d = BPSData.getData();
      d.teams.push({
        id: BPSData.SID(),
        name: $('#tName').value.trim(),
        logo: $('#tLogo').value.trim() || $('#tName').value.trim().slice(0, 2).toUpperCase(),
        mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0
      });
      BPSData.log(d, 'Team added');
      BPSData.saveData(d);
      refresh();
    });

    $('#addPlayer').addEventListener('submit', (event) => {
      event.preventDefault();
      const d = BPSData.getData();
      d.players.push({
        id: BPSData.SID(),
        name: $('#pName').value.trim(),
        teamId: $('#pTeam').value,
        number: +$('#pNo').value || 0,
        position: $('#pPos').value.trim() || 'Midfielder',
        goals: +$('#pGoals').value || 0,
        matches: +$('#pMp').value || 0,
        assists: +$('#pAst').value || 0,
        photo: $('#pName').value.trim().split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase()
      });
      BPSData.log(d, 'Player added');
      BPSData.saveData(d);
      refresh();
    });

    $('#addMatch').addEventListener('submit', (event) => {
      event.preventDefault();
      const d = BPSData.getData();
      const existingId = $('#mId').value.trim();
      const payload = {
        id: existingId || BPSData.SID(),
        home: $('#mHome').value,
        away: $('#mAway').value,
        date: $('#mDate').value,
        status: $('#mStatus').value,
        homeScore: +$('#mHs').value || 0,
        awayScore: +$('#mAs').value || 0,
        minute: +$('#mMin').value || 0,
        scorers: ($('#mSc').value || '').split(',').map((s) => s.trim()).filter(Boolean),
        stats: {
          possession: $('#mPos').value || '-',
          shots: $('#mShots').value || '-',
          cards: $('#mCards').value || '-'
        }
      };

      const idx = d.matches.findIndex((m) => m.id === payload.id);
      if (idx >= 0) {
        d.matches[idx] = payload;
        BPSData.log(d, 'Match updated');
      } else {
        d.matches.push(payload);
        BPSData.log(d, 'Match added');
      }
      BPSData.saveData(d);
      refresh();
    });

    $('#addAnnouncement').addEventListener('submit', (event) => {
      event.preventDefault();
      const d = BPSData.getData();
      d.announcements.unshift({ id: BPSData.SID(), text: $('#aText').value.trim(), date: new Date().toISOString().slice(0, 10) });
      BPSData.log(d, 'Announcement posted');
      BPSData.saveData(d);
      refresh();
    });

    $('#addVideo').addEventListener('submit', (event) => {
      event.preventDefault();
      const d = BPSData.getData();
      d.videos.unshift({ id: BPSData.SID(), title: $('#vTitle').value.trim(), url: $('#vUrl').value.trim() });
      BPSData.log(d, 'Video link added');
      BPSData.saveData(d);
      refresh();
    });

    window.editMatch = (id) => {
      const current = BPSData.getData();
      const match = current.matches.find((m) => m.id === id);
      if (match) fillMatchForm(match);
    };
  }

  window.delTeam = (id) => {
    const d = BPSData.getData();
    d.teams = d.teams.filter((x) => x.id !== id);
    d.players = d.players.filter((p) => p.teamId !== id);
    d.matches = d.matches.filter((m) => m.home !== id && m.away !== id);
    BPSData.log(d, 'Team deleted');
    BPSData.saveData(d);
    refresh();
  };

  window.delPlayer = (id) => {
    const d = BPSData.getData();
    d.players = d.players.filter((x) => x.id !== id);
    BPSData.log(d, 'Player deleted');
    BPSData.saveData(d);
    refresh();
  };

  window.delMatch = (id) => {
    const d = BPSData.getData();
    d.matches = d.matches.filter((x) => x.id !== id);
    BPSData.log(d, 'Match deleted');
    BPSData.saveData(d);
    refresh();
  };

  window.delAnn = (id) => {
    const d = BPSData.getData();
    d.announcements = d.announcements.filter((x) => x.id !== id);
    BPSData.log(d, 'Announcement deleted');
    BPSData.saveData(d);
    refresh();
  };

  if (page === 'admin-login') loginInit();
  if (page === 'admin-dashboard') adminInit();
})();
