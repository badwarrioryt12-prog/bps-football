(function () {
  const $ = (q) => document.querySelector(q);
  const page = document.body.dataset.page;
  const d = window.BPSData?.getData ? BPSData.getData() : null;

  function setupBase() {
    BPSData.initData();
    const root = document.documentElement;
    if (localStorage.getItem('bps_theme') === 'dark') root.classList.add('dark');
    $('#themeBtn')?.addEventListener('click', () => {
      root.classList.toggle('dark');
      localStorage.setItem('bps_theme', root.classList.contains('dark') ? 'dark':'light');
    });
    $('#menuBtn')?.addEventListener('click', () => $('#navLinks')?.classList.toggle('open'));
    const sb = $('#scrollTop');
    window.addEventListener('scroll', () => sb && (sb.style.display = window.scrollY > 220 ? 'block' : 'none'));
    sb?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    setTimeout(() => $('#loading')?.remove(), 400);
  }

  const teamName = (id) => d.teams.find(t=>t.id===id)?.name || id;
  const teamLogo = (id) => d.teams.find(t=>t.id===id)?.logo || '?';

  function renderHome() {
    $('#liveBlock').innerHTML = d.matches.filter(m=>m.status==='live').map(m => `<div class='match-row'><div><span class='badge live-dot'>LIVE</span> ${teamName(m.home)} vs ${teamName(m.away)}</div><strong>${m.homeScore}-${m.awayScore} (${m.minute}')</strong></div>`).join('') || 'No live match now.';
    $('#upcomingBlock').innerHTML = d.matches.filter(m=>m.status==='upcoming').map(m => `<div class='match-row'><span>${teamName(m.home)} vs ${teamName(m.away)}</span><span>${new Date(m.date).toLocaleString()}</span></div>`).join('') || 'No upcoming fixtures.';
    $('#resultsBlock').innerHTML = d.matches.filter(m=>m.status==='finished').map(m => `<div class='match-row'><span>${teamName(m.home)} ${m.homeScore}-${m.awayScore} ${teamName(m.away)}</span><a href='match.html?id=${m.id}'>Details</a></div>`).join('') || 'No results yet.';
    $('#standingsPreview').innerHTML = BPSData.pointsTable().slice(0,5).map((t,i)=>`<div class='team-row'><span>${i+1}. ${t.name}</span><strong>${t.pts} pts</strong></div>`).join('');
    $('#scorerPreview').innerHTML = BPSData.topScorers().slice(0,5).map((p,i)=>`<div class='player-row'><span>${i+1}. ${p.name} (${p.teamName})</span><strong>${p.goals}</strong></div>`).join('');
    $('#announcements').innerHTML = d.announcements.map(a=>`<div class='team-row'><span>${a.text}</span><small>${a.date}</small></div>`).join('');
    $('#ytEmbed').src = d.videos[0]?.url || 'https://www.youtube.com/embed?listType=user_uploads&list=siddharthrai5936';
  }

  function renderTeams() {
    $('#teamsGrid').innerHTML = d.teams.map(t=>`<a class='card' href='team.html?id=${t.id}'><div class='team-row'><div style='display:flex;gap:.6rem;align-items:center'><div class='avatar'>${t.logo}</div><div><strong>${t.name}</strong><div class='badge'>MP ${t.mp}</div></div></div><strong>${t.w*3+t.d} pts</strong></div><small>W ${t.w} D ${t.d} L ${t.l} | GF ${t.gf} GA ${t.ga}</small></a>`).join('');
  }

  function renderTeamDetail() {
    const id = new URLSearchParams(location.search).get('id');
    const team = d.teams.find(t=>t.id===id) || d.teams[0];
    $('#teamHead').innerHTML = `<div style='display:flex;gap:.7rem;align-items:center'><div class='avatar'>${team.logo}</div><div><h2>${team.name}</h2><span class='badge'>Points: ${team.w*3+team.d}</span></div></div>`;
    const players = d.players.filter(p=>p.teamId===team.id);
    $('#teamSquad').innerHTML = players.map(p=>`<div class='player-row'><span>${p.name} #${p.number} (${p.position})</span><strong>${p.goals} G / ${p.matches} MP</strong></div>`).join('') || 'No players yet.';
    $('#teamStats').innerHTML = `<div class='team-row'><span>Played</span><strong>${team.mp}</strong></div><div class='team-row'><span>Wins/Draws/Losses</span><strong>${team.w}/${team.d}/${team.l}</strong></div><div class='team-row'><span>Goals For / Against</span><strong>${team.gf}/${team.ga}</strong></div>`;
  }

  function renderPlayers() {
    const render = () => {
      const q = $('#searchPlayer').value.toLowerCase();
      const t = $('#filterTeam').value;
      const p = $('#filterPos').value;
      const rows = d.players.filter(x => (!q || x.name.toLowerCase().includes(q)) && (!t || x.teamId===t) && (!p || x.position===p));
      $('#playersGrid').innerHTML = rows.map(r => `<div class='card'><div class='player-row'><div style='display:flex;gap:.6rem;align-items:center'><div class='avatar'>${r.photo}</div><div><strong>${r.name}</strong><div>${teamName(r.teamId)} | #${r.number}</div></div></div><span>${r.position}</span></div><small>Goals ${r.goals} · Matches ${r.matches} · Assists ${r.assists||0}</small></div>`).join('') || 'No players found.';
    };
    $('#filterTeam').innerHTML = `<option value=''>All Teams</option>${d.teams.map(t=>`<option value='${t.id}'>${t.name}</option>`).join('')}`;
    ['searchPlayer','filterTeam','filterPos'].forEach(id => $('#'+id)?.addEventListener('input', render));
    render();
  }

  function matchCard(m){ return `<a class='card' href='match.html?id=${m.id}'><div class='match-row'><div style='display:flex;gap:.5rem;align-items:center'><div class='avatar'>${teamLogo(m.home)}</div>${teamName(m.home)} vs ${teamName(m.away)}<div class='avatar'>${teamLogo(m.away)}</div></div><strong>${m.homeScore}-${m.awayScore}</strong></div><small>${new Date(m.date).toLocaleString()} · ${m.status.toUpperCase()} ${m.status==='live'?`· ${m.minute}'`:''}</small></a>`; }

  function renderMatches(){
    $('#upcoming').innerHTML = d.matches.filter(m=>m.status==='upcoming').map(matchCard).join('') || 'No upcoming matches.';
    $('#live').innerHTML = d.matches.filter(m=>m.status==='live').map(matchCard).join('') || 'No live matches.';
    $('#finished').innerHTML = d.matches.filter(m=>m.status==='finished').map(matchCard).join('') || 'No completed matches.';
  }

  function renderMatchDetail(){
    const id = new URLSearchParams(location.search).get('id');
    const m = d.matches.find(x=>x.id===id) || d.matches[0];
    $('#matchHead').innerHTML = `<h2>${teamName(m.home)} ${m.homeScore} - ${m.awayScore} ${teamName(m.away)}</h2><span class='badge ${m.status==='live'?'live-dot':''}'>${m.status.toUpperCase()} ${m.status==='live'?`${m.minute}'`:''}</span>`;
    $('#scorers').innerHTML = m.scorers.map(s=>`<li>${s}</li>`).join('') || '<li>No scorers</li>';
    $('#mstats').innerHTML = `<div class='team-row'><span>Possession</span><strong>${m.stats.possession}</strong></div><div class='team-row'><span>Shots</span><strong>${m.stats.shots}</strong></div><div class='team-row'><span>Cards</span><strong>${m.stats.cards}</strong></div>`;
  }

  function renderTable(){
    $('#tableBody').innerHTML = BPSData.pointsTable().map((t,i)=>`<tr><td>${i+1}</td><td>${t.name}</td><td>${t.mp}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf}</td><td>${t.ga}</td><td>${t.gd}</td><td><strong>${t.pts}</strong></td></tr>`).join('');
  }

  function renderScorers(){
    $('#scorersBody').innerHTML = BPSData.topScorers().map((p,i)=>`<tr><td>${i+1}</td><td>${p.name}</td><td>${p.teamName}</td><td>${p.goals}</td></tr>`).join('');
  }

  function renderLive(){
    const live = d.matches.find(m=>m.status==='live');
    if (!live) { $('#liveCenter').innerHTML = '<div class="card">No match live currently.</div>'; return; }
    $('#liveCenter').innerHTML = `<div class='card'><span class='badge live-dot'>LIVE</span><h2>${teamName(live.home)} ${live.homeScore}-${live.awayScore} ${teamName(live.away)}</h2><p id='liveMin'>Minute: ${live.minute}'</p><div>${live.scorers.map(s=>`<div>⚽ ${s}</div>`).join('')}</div></div>`;
    setInterval(()=>{ const el = $('#liveMin'); if(el){ live.minute++; el.textContent = `Minute: ${live.minute}'`; } }, 60000);
  }

  function renderVideos(){
    $('#videoList').innerHTML = d.videos.map(v=>`<div class='card'><h3>${v.title}</h3><iframe width='100%' height='220' src='${v.url}' title='YouTube video' allowfullscreen></iframe></div>`).join('');
  }

  setupBase();
  const handlers = { home:renderHome, teams:renderTeams, team:renderTeamDetail, players:renderPlayers, matches:renderMatches, match:renderMatchDetail, table:renderTable, scorers:renderScorers, live:renderLive, videos:renderVideos };
  handlers[page]?.();
})();
