/* ============================================================
   STATE
============================================================ */
const COLORS = ['#2E5CFF','#FF6B4A','#22B37E','#E8A93B','#8B5CF6','#EC4899'];
function colorFor(seed){
  let h = 0;
  for(const c of seed) h = (h * 31 + c.charCodeAt(0)) % COLORS.length;
  return COLORS[Math.abs(h)];
}
function initials(name){
  return name.split(' ').map(p => p[0]).slice(0,2).join('').toUpperCase();
}
function addDays(n){
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0,10);
}
function uid(prefix){ return prefix + '_' + Math.random().toString(36).slice(2,9); }

let users = [
  { id:'u1', name:'You (Admin)', role:'Project Lead', email:'you@flowdesk.app' },
  { id:'u2', name:'Priya Nair', role:'Product Designer', email:'priya@flowdesk.app' },
  { id:'u3', name:'Daniel Osei', role:'Frontend Engineer', email:'daniel@flowdesk.app' },
  { id:'u4', name:'Mei Lin', role:'QA Engineer', email:'mei@flowdesk.app' },
];

let tasks = [
  { id:uid('t'), title:'Design onboarding flow', desc:'Wireframe the first-run experience for new workspaces.', priority:'high', assignee:'u2', status:'todo', due:addDays(2) },
  { id:uid('t'), title:'Set up CI pipeline', desc:'Automate lint, test and build on every push.', priority:'medium', assignee:'u3', status:'todo', due:addDays(5) },
  { id:uid('t'), title:'Write API docs', desc:'Document the tasks and users endpoints.', priority:'low', assignee:'u1', status:'todo', due:addDays(9) },
  { id:uid('t'), title:'Build kanban drag & drop', desc:'Cards should move between columns smoothly.', priority:'high', assignee:'u3', status:'inprogress', due:addDays(-1) },
  { id:uid('t'), title:'Auth & session handling', desc:'Cover login, logout and token refresh.', priority:'medium', assignee:'u1', status:'inprogress', due:addDays(3) },
  { id:uid('t'), title:'Accessibility pass', desc:'Check color contrast and keyboard nav.', priority:'medium', assignee:'u4', status:'review', due:addDays(1) },
  { id:uid('t'), title:'Fix calendar month overflow', desc:'Days from adjacent months render incorrectly.', priority:'low', assignee:'u4', status:'review', due:addDays(-2) },
  { id:uid('t'), title:'Kickoff meeting notes', desc:'Share scope and milestones with the team.', priority:'low', assignee:'u1', status:'done', due:addDays(-6) },
  { id:uid('t'), title:'Competitive research', desc:'Review three comparable PM tools.', priority:'medium', assignee:'u2', status:'done', due:addDays(-4) },
];

const STATUSES = [
  { key:'todo', label:'To Do' },
  { key:'inprogress', label:'In Progress' },
  { key:'review', label:'Review' },
  { key:'done', label:'Done' },
];

/* ============================================================
   THEME
============================================================ */
const root = document.documentElement;
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  renderDashboard(); // re-render charts so bar colors read correctly on new theme
});

/* ============================================================
   VIEW ROUTING
============================================================ */
const views = document.querySelectorAll('.view');
const navItems = document.querySelectorAll('.nav__item, .bnav__item');
const viewTitle = document.getElementById('view-title');
const titles = { dashboard:'Dashboard', tasks:'Tasks', calendar:'Calendar', team:'Team' };

function goTo(view){
  views.forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
  navItems.forEach(n => n.classList.toggle('active', n.dataset.view === view));
  viewTitle.textContent = titles[view];
  document.getElementById('add-task-btn').style.display = view === 'tasks' ? 'inline-block' : 'inline-block';
  if(view === 'calendar') renderCalendar();
}
navItems.forEach(item => item.addEventListener('click', () => goTo(item.dataset.view)));
document.getElementById('add-task-btn').addEventListener('click', () => openTaskModal());

/* ============================================================
   DASHBOARD
============================================================ */
function renderDashboard(){
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const overdue = tasks.filter(t => t.status !== 'done' && t.due < addDays(0)).length;
  const inProgress = tasks.filter(t => t.status === 'inprogress').length;

  document.getElementById('stat-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-card__label">Total tasks</div>
      <div class="stat-card__value">${total}</div>
      <span class="stat-card__delta up">+${tasks.filter(t=>t.due>=addDays(-7)).length} this week</span>
    </div>
    <div class="stat-card">
      <div class="stat-card__label">Completed</div>
      <div class="stat-card__value">${done}</div>
      <span class="stat-card__delta up">${total ? Math.round(done/total*100) : 0}% of total</span>
    </div>
    <div class="stat-card">
      <div class="stat-card__label">In progress</div>
      <div class="stat-card__value">${inProgress}</div>
      <span class="stat-card__delta up">Across ${new Set(tasks.filter(t=>t.status==='inprogress').map(t=>t.assignee)).size} people</span>
    </div>
    <div class="stat-card">
      <div class="stat-card__label">Overdue</div>
      <div class="stat-card__value">${overdue}</div>
      <span class="stat-card__delta ${overdue ? 'down' : 'up'}">${overdue ? 'Needs attention' : 'All clear'}</span>
    </div>
  `;

  const colors = { todo:'#8B909B', inprogress:'#2E5CFF', review:'#E8A93B', done:'#22B37E' };
  const maxCount = Math.max(...STATUSES.map(s => tasks.filter(t=>t.status===s.key).length), 1);
  document.getElementById('status-chart').innerHTML = STATUSES.map(s => {
    const count = tasks.filter(t => t.status === s.key).length;
    const pct = Math.round(count / maxCount * 100);
    return `
      <div class="status-row">
        <span class="status-row__label">${s.label}</span>
        <span class="status-row__bar"><span class="status-row__fill" style="width:${pct}%; background:${colors[s.key]}"></span></span>
        <span class="status-row__count">${count}</span>
      </div>`;
  }).join('');

  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const weekCounts = dayNames.map((_, i) => {
    return tasks.filter(t => t.status === 'done' && new Date(t.due).getDay() === i).length;
  });
  const maxWeek = Math.max(...weekCounts, 1);
  document.getElementById('week-chart').innerHTML = `<div class="week-chart">${
    dayNames.map((d,i) => `
      <div class="week-chart__col">
        <div class="week-chart__bar" style="height:${weekCounts[i]/maxWeek*100 || 4}%"></div>
        <span class="week-chart__day">${d}</span>
      </div>`).join('')
  }</div>`;

  const recent = [...tasks].sort((a,b) => a.due < b.due ? 1 : -1).slice(0,5);
  document.getElementById('activity-list').innerHTML = recent.map(t => {
    const user = users.find(u => u.id === t.assignee);
    return `<li>
      <div class="avatar" style="background:${colorFor(user ? user.name : '?')}; width:26px; height:26px; font-size:.62rem;">${user ? initials(user.name) : '?'}</div>
      <span>${user ? user.name : 'Unassigned'} — <strong>${t.title}</strong> (${STATUSES.find(s=>s.key===t.status).label})</span>
      <time>${t.due}</time>
    </li>`;
  }).join('');
}

/* ============================================================
   KANBAN BOARD
============================================================ */
function renderBoard(){
  const board = document.getElementById('board');
  board.innerHTML = STATUSES.map(s => `
    <div class="column" data-status="${s.key}">
      <div class="column__head">
        <h3>${s.label}</h3>
        <span class="column__count">${tasks.filter(t=>t.status===s.key).length}</span>
      </div>
      <div class="column__cards"></div>
    </div>
  `).join('');

  STATUSES.forEach(s => {
    const col = board.querySelector(`.column[data-status="${s.key}"] .column__cards`);
    tasks.filter(t => t.status === s.key).forEach(t => col.appendChild(renderCard(t)));
  });

  board.querySelectorAll('.column').forEach(col => {
    col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drag-over'); });
    col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
    col.addEventListener('drop', e => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain');
      const task = tasks.find(t => t.id === id);
      if(task){ task.status = col.parentElement.dataset.status; renderBoard(); renderDashboard(); }
    });
  });
}

function renderCard(t){
  const user = users.find(u => u.id === t.assignee);
  const isOverdue = t.status !== 'done' && t.due < addDays(0);
  const el = document.createElement('div');
  el.className = 'card';
  el.draggable = true;
  el.innerHTML = `
    <span class="card__tag tag-${t.priority}">${t.priority}</span>
    <button class="card__del" aria-label="Delete task" title="Delete task">✕</button>
    <div class="card__title">${t.title}</div>
    <div class="card__desc">${t.desc || ''}</div>
    <div class="card__foot">
      <span class="card__due ${isOverdue ? 'overdue' : ''}">${isOverdue ? 'Overdue · ' : 'Due '}${t.due}</span>
      <div class="avatar" style="background:${colorFor(user ? user.name : '?')}">${user ? initials(user.name) : '?'}</div>
    </div>
  `;
  el.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', t.id));
  el.querySelector('.card__del').addEventListener('click', () => {
    tasks = tasks.filter(x => x.id !== t.id);
    renderBoard(); renderDashboard(); renderCalendar();
  });
  return el;
}

/* ============================================================
   TASK MODAL
============================================================ */
const taskBackdrop = document.getElementById('task-modal-backdrop');
const taskForm = document.getElementById('task-form');
const assigneeSelect = document.getElementById('task-assignee');

function populateAssignees(){
  assigneeSelect.innerHTML = users.map(u => `<option value="${u.id}">${u.name}</option>`).join('');
}

function openTaskModal(){
  populateAssignees();
  taskForm.reset();
  document.getElementById('task-due').value = addDays(3);
  taskBackdrop.hidden = false;
}
document.getElementById('task-cancel').addEventListener('click', () => taskBackdrop.hidden = true);
taskBackdrop.addEventListener('click', e => { if(e.target === taskBackdrop) taskBackdrop.hidden = true; });

taskForm.addEventListener('submit', e => {
  e.preventDefault();
  tasks.push({
    id: uid('t'),
    title: document.getElementById('task-title').value.trim(),
    desc: document.getElementById('task-desc').value.trim(),
    priority: document.getElementById('task-priority').value,
    assignee: assigneeSelect.value,
    status: 'todo',
    due: document.getElementById('task-due').value || addDays(3),
  });
  taskBackdrop.hidden = true;
  renderBoard(); renderDashboard(); renderCalendar();
});

/* ============================================================
   CALENDAR
============================================================ */
let calDate = new Date();
const calGrid = document.getElementById('cal-grid');
const calLabel = document.getElementById('cal-label');

function renderCalendar(){
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  calLabel.textContent = calDate.toLocaleDateString([], { month:'long', year:'numeric' });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const todayStr = addDays(0);

  let cells = [];
  for(let i = firstDay - 1; i >= 0; i--){
    cells.push({ day: daysInPrevMonth - i, muted:true });
  }
  for(let d = 1; d <= daysInMonth; d++){
    cells.push({ day:d, muted:false, dateStr: `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}` });
  }
  while(cells.length % 7 !== 0){
    cells.push({ day: cells.length - (firstDay + daysInMonth) + 1, muted:true });
  }

  const priorityColor = { low:'#22B37E', medium:'#E8A93B', high:'#FF6B4A' };

  calGrid.innerHTML = cells.map(c => {
    if(c.muted) return `<div class="cal__cell muted">${c.day}</div>`;
    const dayTasks = tasks.filter(t => t.due === c.dateStr);
    const dots = dayTasks.slice(0,3).map(t => `<span class="cal__dot" style="background:${priorityColor[t.priority]}"></span>`).join('');
    return `<div class="cal__cell ${c.dateStr === todayStr ? 'today' : ''}" data-date="${c.dateStr}">
      ${c.day}
      <div class="cal__dots">${dots}</div>
    </div>`;
  }).join('');

  calGrid.querySelectorAll('.cal__cell[data-date]').forEach(cell => {
    cell.addEventListener('click', () => openDayPanel(cell.dataset.date));
  });
}

function openDayPanel(dateStr){
  const panel = document.getElementById('cal-day-panel');
  const dayTasks = tasks.filter(t => t.due === dateStr);
  document.getElementById('cal-day-title').textContent =
    new Date(dateStr).toLocaleDateString([], { weekday:'long', month:'long', day:'numeric' });
  document.getElementById('cal-day-tasks').innerHTML = dayTasks.length
    ? dayTasks.map(t => {
        const user = users.find(u => u.id === t.assignee);
        return `<li><span class="card__tag tag-${t.priority}">${t.priority}</span> ${t.title} — <span style="color:var(--text-dim)">${user ? user.name : 'Unassigned'}</span></li>`;
      }).join('')
    : '<li style="color:var(--text-dim)">No tasks due this day.</li>';
  panel.hidden = false;
}
document.getElementById('cal-day-close').addEventListener('click', () => document.getElementById('cal-day-panel').hidden = true);
document.getElementById('cal-prev').addEventListener('click', () => { calDate.setMonth(calDate.getMonth() - 1); renderCalendar(); });
document.getElementById('cal-next').addEventListener('click', () => { calDate.setMonth(calDate.getMonth() + 1); renderCalendar(); });

/* ============================================================
   TEAM
============================================================ */
function renderTeam(){
  document.getElementById('team-count').textContent = `${users.length} member${users.length === 1 ? '' : 's'}`;
  document.getElementById('team-grid').innerHTML = users.map(u => {
    const assigned = tasks.filter(t => t.assignee === u.id).length;
    const completed = tasks.filter(t => t.assignee === u.id && t.status === 'done').length;
    return `
      <div class="team-card">
        <div class="team-card__top">
          <div class="avatar" style="background:${colorFor(u.name)}; width:44px; height:44px; font-size:.8rem;">${initials(u.name)}</div>
          <div>
            <div class="team-card__name">${u.name}</div>
            <div class="team-card__role">${u.role}</div>
          </div>
        </div>
        <div class="team-card__email">${u.email || '—'}</div>
        <div class="team-card__stats">
          <span>${assigned} assigned</span>
          <span>${completed} done</span>
        </div>
        <button class="team-card__remove" data-id="${u.id}">Remove member</button>
      </div>`;
  }).join('');

  document.querySelectorAll('.team-card__remove').forEach(btn => {
    btn.addEventListener('click', () => {
      users = users.filter(u => u.id !== btn.dataset.id);
      renderTeam(); renderDashboard(); renderBoard();
    });
  });
}

/* ============================================================
   INIT
============================================================ */
renderDashboard();
renderBoard();
renderCalendar();
renderTeam();
