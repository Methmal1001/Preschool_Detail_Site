/* =========================================================
   KidCare — Children Learning & Wellbeing Dashboard
   Frontend-only prototype. All data below is sample data.
   ========================================================= */
'use strict';

/* ============================================================
   1. SAMPLE DATA
   ============================================================ */

const SUBJECTS = [
  { id:'mathematics', name:'Mathematics', icon:'📐', c1:'#4A90E2', c2:'#7FB4F0', lessons:12, completed:8, progress:80, category:'Mathematics' },
  { id:'science', name:'Science', icon:'🔬', c1:'#27AE60', c2:'#5FD68E', lessons:10, completed:6, progress:65, category:'Science' },
  { id:'english', name:'English', icon:'📖', c1:'#9B59B6', c2:'#C48AE0', lessons:14, completed:10, progress:75, category:'English' },
  { id:'sinhala', name:'Sinhala', icon:'✒️', c1:'#00A99D', c2:'#4FD9CB', lessons:9, completed:4, progress:44, category:'General Knowledge' },
  { id:'tamil', name:'Tamil', icon:'📝', c1:'#6C5CE7', c2:'#A29BFE', lessons:8, completed:3, progress:38, category:'General Knowledge' },
  { id:'generalknowledge', name:'General Knowledge', icon:'🌍', c1:'#E8930A', c2:'#FDCB6E', lessons:11, completed:7, progress:64, category:'General Knowledge' },
  { id:'creativity', name:'Creativity', icon:'🎨', c1:'#E0568C', c2:'#FD79A8', lessons:9, completed:8, progress:90, category:'Creativity' },
  { id:'environment', name:'Environment', icon:'🌱', c1:'#2ECC71', c2:'#7BE7A6', lessons:7, completed:3, progress:43, category:'Science' },
];

function subjectMeta(name){
  return SUBJECTS.find(s => s.name === name) || { icon:'📘', c1:'#6C5CE7', c2:'#A29BFE' };
}

const DATA = {
  child: { name:'Emma', age:8, level:8, points:1250, streak:7, progress:72, screenTimeToday:84, screenTimeLimit:120 },

  todayActivities: [
    { icon:'📚', c1:'#4A90E2', c2:'#7FB4F0', title:'Mathematics', desc:'Practice Numbers', duration:'20 minutes', progress:40, points:20 },
    { icon:'🎨', c1:'#E0568C', c2:'#FD79A8', title:'Creative Activity', desc:'Color & Draw', duration:'15 minutes', progress:0, points:15 },
    { icon:'🧠', c1:'#6C5CE7', c2:'#A29BFE', title:'Memory Game', desc:'Memory Challenge', duration:'10 minutes', progress:0, points:20 },
  ],

  lessons: [
    { subject:'Mathematics', title:'Understanding Numbers', difficulty:'Beginner', duration:'15 min', progress:80 },
    { subject:'Mathematics', title:'Addition & Subtraction', difficulty:'Beginner', duration:'20 min', progress:60 },
    { subject:'Mathematics', title:'Multiplication Basics', difficulty:'Intermediate', duration:'25 min', progress:30 },
    { subject:'Science', title:'Plants and Growth', difficulty:'Beginner', duration:'18 min', progress:70 },
    { subject:'Science', title:'The Solar System', difficulty:'Intermediate', duration:'22 min', progress:40 },
    { subject:'English', title:'Phonics & Sounds', difficulty:'Beginner', duration:'15 min', progress:90 },
    { subject:'English', title:'Story Time: The Little Fox', difficulty:'Beginner', duration:'12 min', progress:100 },
    { subject:'Creativity', title:'Colors & Shapes', difficulty:'Beginner', duration:'10 min', progress:95 },
    { subject:'Creativity', title:'Drawing Animals', difficulty:'Intermediate', duration:'20 min', progress:50 },
    { subject:'General Knowledge', title:'Countries & Flags', difficulty:'Intermediate', duration:'20 min', progress:25 },
    { subject:'Environment', title:'Recycling Basics', difficulty:'Beginner', duration:'14 min', progress:35 },
    { subject:'Sinhala', title:'Sinhala Alphabet Basics', difficulty:'Beginner', duration:'16 min', progress:20 },
  ],

  videos: [
    { subject:'Mathematics', title:'Fun with Numbers', duration:'8:12', desc:'A fun animated video teaching counting from 1 to 100 with songs.', progress:60 },
    { subject:'Science', title:'How Plants Grow', duration:'6:45', desc:'Discover the journey of a seed becoming a beautiful plant.', progress:100 },
    { subject:'English', title:'The Alphabet Song', duration:'4:30', desc:'Sing along and learn the English alphabet with fun visuals.', progress:0 },
    { subject:'Creativity', title:'Easy Drawing for Kids', duration:'10:05', desc:'A step-by-step guide to drawing your favorite animals.', progress:20 },
    { subject:'Environment', title:'Protecting Our Planet', duration:'7:20', desc:'Learn simple ways to take care of the environment around you.', progress:0 },
    { subject:'General Knowledge', title:'Amazing Animal Facts', duration:'9:15', desc:'Explore fascinating facts about animals from around the world.', progress:45 },
  ],

  activities: [
    { name:'Color & Draw', category:'Drawing', icon:'🎨', difficulty:'Easy', time:'15 min', points:20 },
    { name:'Story Reading', category:'Reading', icon:'📖', difficulty:'Easy', time:'12 min', points:15 },
    { name:'Practice Numbers', category:'Mathematics', icon:'🔢', difficulty:'Medium', time:'20 min', points:25 },
    { name:'Jigsaw Puzzle', category:'Puzzle', icon:'🧩', difficulty:'Medium', time:'18 min', points:30 },
    { name:'Memory Challenge', category:'Memory', icon:'🧠', difficulty:'Medium', time:'10 min', points:20 },
    { name:'Craft Time', category:'Creativity', icon:'✂️', difficulty:'Easy', time:'25 min', points:25 },
    { name:'Shape Sorting', category:'Problem Solving', icon:'🔷', difficulty:'Easy', time:'10 min', points:15 },
    { name:'Pattern Builder', category:'Problem Solving', icon:'🧱', difficulty:'Hard', time:'22 min', points:35 },
  ],

  games: {
    educational: [
      { id:'math-challenge', name:'Math Challenge', desc:'Solve fun number problems against the clock.', icon:'🔢', c1:'#4A90E2', c2:'#7FB4F0', difficulty:'Medium', bestScore:null,
        questions:[
          { q:'What is 7 + 8?', options:['13','15','14','16'], correct:1 },
          { q:'What is 9 × 3?', options:['27','26','29','24'], correct:0 },
          { q:'What is 20 − 6?', options:['16','15','14','13'], correct:2 },
          { q:'What is 36 ÷ 4?', options:['8','9','7','6'], correct:1 },
          { q:'Which number comes next: 2, 4, 6, 8, ?', options:['9','10','11','12'], correct:1 },
        ]},
      { id:'word-builder', name:'Word Builder', desc:'Build vocabulary with fun word puzzles.', icon:'🔤', c1:'#9B59B6', c2:'#C48AE0', difficulty:'Easy', bestScore:null,
        questions:[
          { q:'Choose the correctly spelled word:', options:['Freind','Friend','Frend','Firend'], correct:1 },
          { q:'Which word means "very happy"?', options:['Sad','Joyful','Tired','Angry'], correct:1 },
          { q:'Complete: The cat sat on the ___.', options:['mat','sky','run','blue'], correct:0 },
          { q:'Opposite of "big" is?', options:['Small','Tall','Loud','Fast'], correct:0 },
          { q:'Which of these is a noun?', options:['Quickly','Jump','Elephant','Blue'], correct:2 },
        ]},
      { id:'science-quiz-edu', name:'Science Quiz', desc:'Discover cool facts about the world around us.', icon:'🔬', c1:'#27AE60', c2:'#5FD68E', difficulty:'Medium', bestScore:null,
        questions:[
          { q:'What do plants need to make food?', options:['Sunlight','Moonlight','Sand','Ice'], correct:0 },
          { q:'Which planet is known as the Red Planet?', options:['Earth','Mars','Venus','Jupiter'], correct:1 },
          { q:'How many legs does a spider have?', options:['6','8','10','4'], correct:1 },
          { q:'What is the boiling point of water?', options:['50°C','100°C','150°C','0°C'], correct:1 },
          { q:'Which of these is a mammal?', options:['Shark','Frog','Dolphin','Eagle'], correct:2 },
        ]},
      { id:'gk-edu', name:'General Knowledge', desc:'Test your knowledge of the world.', icon:'🌍', c1:'#E8930A', c2:'#FDCB6E', difficulty:'Easy', bestScore:null,
        questions:[
          { q:'What is the commercial capital of Sri Lanka?', options:['Colombo','Kandy','Galle','Jaffna'], correct:0 },
          { q:'How many days are there in a week?', options:['5','6','7','8'], correct:2 },
          { q:'Which color do you get by mixing blue and yellow?', options:['Purple','Green','Orange','Pink'], correct:1 },
          { q:'Which animal is known as the King of the Jungle?', options:['Elephant','Lion','Tiger','Bear'], correct:1 },
          { q:'How many continents are there on Earth?', options:['5','6','7','8'], correct:2 },
        ]},
    ],
    memory: [
      { id:'memory-match', name:'Memory Match', desc:'What comes next? Spot the pattern.', icon:'🧠', c1:'#6C5CE7', c2:'#A29BFE', difficulty:'Medium', bestScore:null,
        questions:[
          { q:'What comes next? 🔵 🟢 🔵 🟢 ?', options:['🔵','🟢','🟡','🔴'], correct:0 },
          { q:'What comes next? 🔺 🔺 🔻 🔺 🔺 ?', options:['🔺','🔻','⬛','⬜'], correct:1 },
          { q:'What comes next? 1, 2, 1, 2, 1, ?', options:['1','2','3','4'], correct:1 },
          { q:'What comes next? ⭐ ⭐ 🌙 ⭐ ⭐ ?', options:['⭐','🌙','☀️','🌈'], correct:1 },
          { q:'What comes next? 🍎 🍌 🍎 🍌 🍎 ?', options:['🍎','🍌','🍇','🍊'], correct:1 },
        ]},
      { id:'remember-pattern', name:'Remember the Pattern', desc:'Train your brain to remember sequences.', icon:'🔁', c1:'#00A99D', c2:'#4FD9CB', difficulty:'Hard', bestScore:null,
        questions:[
          { q:'What comes next? 🟥 🟦 🟥 🟦 ?', options:['🟥','🟦','🟩','🟨'], correct:0 },
          { q:'What comes next? A B A B A ?', options:['A','B','C','D'], correct:1 },
          { q:'What comes next? 🌞 🌜 🌞 🌜 ?', options:['🌞','🌜','⭐','☁️'], correct:1 },
          { q:'What comes next? 2, 4, 6, 8, ?', options:['9','10','11','12'], correct:1 },
          { q:'What comes next? 🔺 🔷 🔺 🔷 ?', options:['🔺','🔷','🔶','⬛'], correct:0 },
        ]},
      { id:'find-pair', name:'Find the Pair', desc:'Match everyday things that go together.', icon:'🃏', c1:'#E0568C', c2:'#FD79A8', difficulty:'Easy', bestScore:null,
        questions:[
          { q:'Which goes with "Salt"?', options:['Pepper','Sugar','Rice','Milk'], correct:0 },
          { q:'Which goes with "Shoes"?', options:['Socks','Hat','Book','Spoon'], correct:0 },
          { q:'Which goes with "Pen"?', options:['Paper','Cup','Shoe','Ball'], correct:0 },
          { q:'Which goes with "Bread"?', options:['Butter','Rock','Car','Cloud'], correct:0 },
          { q:'Which goes with "Key"?', options:['Lock','Fish','Tree','Star'], correct:0 },
        ]},
    ],
    quiz: [
      { id:'math-quiz', name:'Mathematics Quiz', desc:'Quick-fire maths questions.', icon:'➗', c1:'#4A90E2', c2:'#7FB4F0', difficulty:'Medium', bestScore:null,
        questions:[
          { q:'What is 12 + 15?', options:['25','26','27','28'], correct:2 },
          { q:'What is half of 50?', options:['20','25','30','15'], correct:1 },
          { q:'What shape has 3 sides?', options:['Square','Triangle','Circle','Pentagon'], correct:1 },
          { q:'What is 5 squared?', options:['10','15','20','25'], correct:3 },
          { q:'Which is an even number?', options:['7','9','12','15'], correct:2 },
        ]},
      { id:'science-trivia', name:'Science Trivia', desc:'How much do you know about science?', icon:'🧪', c1:'#27AE60', c2:'#5FD68E', difficulty:'Medium', bestScore:null,
        questions:[
          { q:'What gas do humans breathe in to survive?', options:['Oxygen','Carbon Dioxide','Nitrogen','Helium'], correct:0 },
          { q:'What is the closest star to Earth?', options:['Sirius','The Sun','Polaris','Betelgeuse'], correct:1 },
          { q:'Which part of the body pumps blood?', options:['Lungs','Brain','Heart','Stomach'], correct:2 },
          { q:'What do bees make?', options:['Milk','Honey','Silk','Wool'], correct:1 },
          { q:'Which season comes after winter?', options:['Summer','Spring','Autumn','Fall'], correct:1 },
        ]},
      { id:'english-quiz', name:'English Quiz', desc:'Grammar, words and sentences.', icon:'🔡', c1:'#9B59B6', c2:'#C48AE0', difficulty:'Medium', bestScore:null,
        questions:[
          { q:'Choose the correct plural of "Child":', options:['Childs','Children','Childes','Childrens'], correct:1 },
          { q:'Which word is a verb?', options:['Happy','Run','Blue','Table'], correct:1 },
          { q:'What is the opposite of "Hot"?', options:['Warm','Cold','Cool','Mild'], correct:1 },
          { q:'Choose the correct sentence:', options:['She go to school','She goes to school','She going school','She gone school'], correct:1 },
          { q:'Which word rhymes with "Cat"?', options:['Dog','Hat','Cup','Pen'], correct:1 },
        ]},
      { id:'fun-gk', name:'Fun General Knowledge', desc:'Fun trivia questions for curious minds.', icon:'🎉', c1:'#E8930A', c2:'#FDCB6E', difficulty:'Easy', bestScore:null,
        questions:[
          { q:'How many colors are in a rainbow?', options:['5','6','7','8'], correct:2 },
          { q:'Which is the largest ocean on Earth?', options:['Atlantic','Indian','Pacific','Arctic'], correct:2 },
          { q:'How many sides does a hexagon have?', options:['5','6','7','8'], correct:1 },
          { q:'What do you call a baby dog?', options:['Kitten','Puppy','Cub','Calf'], correct:1 },
          { q:'Which fruit is known as "king of fruits"?', options:['Mango','Durian','Apple','Banana'], correct:0 },
        ]},
    ],
  },

  achievements: [
    { icon:'🎯', title:'First Lesson', desc:'Completed your first lesson', unlocked:true },
    { icon:'🔥', title:'7-Day Streak', desc:'Learned for 7 days in a row', unlocked:true },
    { icon:'🏆', title:'Math Master', desc:'Completed 10 math activities', unlocked:true },
    { icon:'🥇', title:'Quiz Champion', desc:'Scored 90%+ in 5 quizzes', unlocked:true },
    { icon:'⭐', title:'Reading Star', desc:'Finished 5 reading activities', unlocked:true },
    { icon:'🧠', title:'Memory Master', desc:'Scored 95% in Memory Game', unlocked:true },
    { icon:'🎨', title:'Creative Artist', desc:'Completed 8 creativity activities', unlocked:true },
    { icon:'🚀', title:'Super Learner', desc:'Reached Level 8', unlocked:true },
    { icon:'🌅', title:'Early Bird', desc:'Completed a lesson before 9 AM', unlocked:true },
    { icon:'🧭', title:'Explorer', desc:'Tried every subject at least once', unlocked:true },
    { icon:'💰', title:'Point Collector', desc:'Earned 1,000+ points', unlocked:true },
    { icon:'💯', title:'Perfect Score', desc:'Got 100% in a quiz', unlocked:true },
    { icon:'🔥', title:'30-Day Streak', desc:'Learn for 30 days in a row', unlocked:false },
    { icon:'🔬', title:'Science Whiz', desc:'Complete 15 science activities', unlocked:false },
    { icon:'📚', title:'Bookworm', desc:'Finish 20 lessons', unlocked:false },
    { icon:'🧩', title:'Puzzle Pro', desc:'Solve 15 puzzles', unlocked:false },
    { icon:'🗣️', title:'Language Learner', desc:'Complete a Sinhala and Tamil lesson', unlocked:false },
    { icon:'🤝', title:'Team Player', desc:'Complete a group activity', unlocked:false },
    { icon:'🎉', title:'Weekend Warrior', desc:'Complete 5 activities on a weekend', unlocked:false },
    { icon:'🌱', title:'Environment Hero', desc:'Complete all environment lessons', unlocked:false },
    { icon:'📝', title:'Grammar Guru', desc:'Score 100% in an English quiz', unlocked:false },
    { icon:'⚡', title:'Speedy Learner', desc:'Complete a lesson in record time', unlocked:false },
    { icon:'🔥', title:'50-Day Streak', desc:'Learn for 50 days in a row', unlocked:false },
    { icon:'🌟', title:'Master of All', desc:'Reach 100% in every subject', unlocked:false },
    { icon:'👑', title:'Legend', desc:'Unlock every other achievement', unlocked:false },
  ],

  notifications: [
    { icon:'🏆', text:'New achievement unlocked: Perfect Score!', time:'2 min ago', unread:true },
    { icon:'📚', text:"You completed a Mathematics lesson.", time:'1 hour ago', unread:true },
    { icon:'⏱️', text:'You have 36 minutes of screen time remaining.', time:'2 hours ago', unread:true },
    { icon:'🔥', text:'You maintained your 7-day learning streak!', time:'Yesterday', unread:false },
    { icon:'⭐', text:'You earned 50 points from Memory Match!', time:'Yesterday', unread:false },
  ],

  history: [
    { activity:'Math Challenge', subject:'Mathematics', type:'Game', date:'Sep 10', duration:'20 min', durMin:20, score:92, status:'Completed' },
    { activity:'Understanding Numbers', subject:'Mathematics', type:'Lesson', date:'Sep 9', duration:'15 min', durMin:15, score:88, status:'Completed' },
    { activity:'Color & Draw', subject:'Creativity', type:'Activity', date:'Sep 9', duration:'15 min', durMin:15, score:null, status:'Completed' },
    { activity:'The Solar System', subject:'Science', type:'Lesson', date:'Sep 8', duration:'22 min', durMin:22, score:75, status:'In Progress' },
    { activity:'Memory Match', subject:'General Knowledge', type:'Game', date:'Sep 8', duration:'10 min', durMin:10, score:95, status:'Completed' },
    { activity:'Phonics & Sounds', subject:'English', type:'Lesson', date:'Sep 7', duration:'15 min', durMin:15, score:100, status:'Completed' },
    { activity:'Story Reading', subject:'English', type:'Activity', date:'Sep 6', duration:'12 min', durMin:12, score:null, status:'Completed' },
    { activity:'Science Quiz', subject:'Science', type:'Game', date:'Sep 6', duration:'10 min', durMin:10, score:80, status:'Completed' },
    { activity:'Jigsaw Puzzle', subject:'General Knowledge', type:'Activity', date:'Sep 5', duration:'18 min', durMin:18, score:null, status:'In Progress' },
    { activity:'Countries & Flags', subject:'General Knowledge', type:'Lesson', date:'Sep 4', duration:'20 min', durMin:20, score:70, status:'Completed' },
  ],

  weekLabels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
  weeklyLearningMinutes:[45,60,30,50,40,65,35],
  screenTimeWeeklyMinutes:[80,105,70,125,90,130,84],
  screenTimeCategories:[
    { name:'Learning', minutes:40, color:'#6C5CE7' },
    { name:'Games', minutes:20, color:'#00CEC9' },
    { name:'Videos', minutes:14, color:'#FD79A8' },
    { name:'Other', minutes:10, color:'#FDCB6E' },
  ],
  weeklyMoodScores:[4,5,3,2,4,5,4],

  moodQuickReplies:{
    Happy:["I'm feeling great!","I had fun today","I learned something new"],
    Sad:["I miss someone","I feel a bit down","I want to talk about it"],
    Angry:["Something upset me","I need a break","I want to talk about it"],
    Frustrated:["This was hard for me","I need some help","I want to try again"],
    Neutral:["Just a normal day","Nothing special happened","I'm doing okay"],
  },
  moodHistory: [
    { mood:'Neutral', emoji:'😐', note:'Woke up okay', time:'8:30 AM' },
    { mood:'Happy', emoji:'😊', note:'I had fun today', time:'11:15 AM' },
  ],
};

const ALL_GAMES = [...DATA.games.educational, ...DATA.games.memory, ...DATA.games.quiz];

/* ============================================================
   2. STATE + STORAGE
   ============================================================ */

const state = {
  points: DATA.child.points,
  screenTimeUsed: DATA.child.screenTimeToday,
  screenTimeLimit: DATA.child.screenTimeLimit,
  game: null,
};

function loadStorage(){
  try{
    const p = localStorage.getItem('kc_points'); if(p) state.points = parseInt(p,10);
    const l = localStorage.getItem('kc_limit'); if(l) state.screenTimeLimit = parseInt(l,10);
    const b = localStorage.getItem('kc_bestScores');
    if(b){ const scores = JSON.parse(b); ALL_GAMES.forEach(g=>{ if(scores[g.id]!=null) g.bestScore = scores[g.id]; }); }
    const m = localStorage.getItem('kc_mood');
    if(m) DATA.moodHistory = JSON.parse(m);
  }catch(e){ /* storage unavailable — continue with defaults */ }
}
function savePoints(){ try{ localStorage.setItem('kc_points', String(state.points)); }catch(e){} }
function saveLimit(){ try{ localStorage.setItem('kc_limit', String(state.screenTimeLimit)); }catch(e){} }
function saveBestScores(){
  try{
    const scores = {}; ALL_GAMES.forEach(g=>{ scores[g.id]=g.bestScore; });
    localStorage.setItem('kc_bestScores', JSON.stringify(scores));
  }catch(e){}
}
function saveMood(){ try{ localStorage.setItem('kc_mood', JSON.stringify(DATA.moodHistory)); }catch(e){} }

/* ============================================================
   3. HELPERS
   ============================================================ */

function fmtMinutes(mins){
  const h = Math.floor(mins/60), m = mins%60;
  if(h<=0) return `${m}m`;
  if(m===0) return `${h}h`;
  return `${h}h ${m}m`;
}
function diffClass(diff){ return `diff-${diff.replace(/\s+/g,'')}`; }
function statusClass(status){ return `status-${status.replace(/\s+/g,'')}`; }
function emptyState(emoji, text, btnLabel, btnAttr){
  return `<div class="empty-state"><div class="es-emoji">${emoji}</div><p>${text}</p>${btnLabel?`<button class="btn btn-primary-grad btn-pill" ${btnAttr||''}>${btnLabel}</button>`:''}</div>`;
}

function showToast(icon, text){
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'kc-toast';
  const iconSpan = document.createElement('span'); iconSpan.className='kt-icon'; iconSpan.textContent = icon;
  const textSpan = document.createElement('span'); textSpan.className='kt-text'; textSpan.textContent = text;
  el.appendChild(iconSpan); el.appendChild(textSpan);
  container.appendChild(el);
  setTimeout(()=>{
    el.style.transition = '.3s';
    el.style.opacity = '0';
    el.style.transform = 'translateX(30px)';
    setTimeout(()=> el.remove(), 300);
  }, 3200);
}

function updatePointsDisplay(){
  document.querySelectorAll('[data-points-display]').forEach(el=>{ el.textContent = state.points.toLocaleString(); });
}

/* Chart.js gives a canvas 0×0 dimensions if it's created while its page/tab
   is display:none. Rather than track exactly which chart lives on which
   panel, just nudge every chart to re-measure whenever navigation happens —
   resize() is cheap and a no-op on charts that are already sized correctly. */
function resizeAllCharts(){
  requestAnimationFrame(()=>{
    [dashChart, weeklyChart, moodChart, screenTimeWeeklyChart, parentWeeklyChart, parentSubjectChart, parentScreenTimeChart]
      .forEach(c=>{ if(c) c.resize(); });
  });
}

/* ============================================================
   4. NAVIGATION (SPA-style section switching)
   ============================================================ */

const VALID_PAGES = ['dashboard','learning','games','progress','achievements','mood','screentime','parent','settings','profile'];

function navigateTo(page, opts){
  if(!VALID_PAGES.includes(page)) page = 'dashboard';
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const target = document.getElementById('page-'+page);
  if(target) target.classList.add('active');
  document.querySelectorAll('.side-link').forEach(l=>l.classList.toggle('active', l.dataset.nav===page));
  document.getElementById('mainContent').scrollTo({top:0,behavior:'smooth'});
  window.scrollTo({top:0,behavior:'smooth'});
  const ocEl = document.getElementById('sidebar');
  if(window.bootstrap){
    const oc = bootstrap.Offcanvas.getInstance(ocEl);
    if(oc) oc.hide();
  }
  closeSearchResults();
  resizeAllCharts();
  if(!(opts && opts.skipHash) && location.hash.slice(1) !== page){
    history.pushState(null, '', '#'+page);
  }
}

function initNavigation(){
  document.querySelectorAll('[data-nav]').forEach(el=>{
    el.addEventListener('click', e=>{ e.preventDefault(); navigateTo(el.dataset.nav); });
  });
  window.addEventListener('popstate', ()=>{
    navigateTo(location.hash.slice(1) || 'dashboard', { skipHash:true });
  });
}

function activateSubtab(container, attr, value){
  container.querySelectorAll('.subtab').forEach(b=>{
    const match = b.dataset[attr] === value;
    b.classList.toggle('active', match);
    b.setAttribute('aria-selected', match ? 'true':'false');
  });
}

function initSubtabs(){
  document.querySelectorAll('#page-learning .subtab[data-tab]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      activateSubtab(btn.closest('.subtabs'), 'tab', btn.dataset.tab);
      document.querySelectorAll('#page-learning .tab-panel').forEach(p=>p.classList.remove('active'));
      document.getElementById('tab-'+btn.dataset.tab).classList.add('active');
    });
  });
  document.querySelectorAll('#page-parent .subtab[data-ptab]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      activateSubtab(btn.closest('.subtabs'), 'ptab', btn.dataset.ptab);
      document.querySelectorAll('#page-parent .tab-panel').forEach(p=>p.classList.remove('active'));
      document.getElementById('ptab-'+btn.dataset.ptab).classList.add('active');
      resizeAllCharts();
    });
  });
}

function goToLessonsFor(subjectName){
  navigateTo('learning');
  document.querySelector('#page-learning .subtab[data-tab="lessons"]').click();
  const sel = document.getElementById('lessonSubjectFilter');
  sel.value = subjectName;
  renderLessons();
}

/* ============================================================
   5. RINGS
   ============================================================ */
function initRings(){
  document.querySelectorAll('.ring-progress[data-value]').forEach(el=>{
    el.style.setProperty('--val', el.dataset.value);
  });
}

/* ============================================================
   6. DASHBOARD
   ============================================================ */

function renderTodayActivities(){
  const wrap = document.getElementById('todayActivities');
  if(!DATA.todayActivities.length){ wrap.innerHTML = emptyState('🎯','No activities scheduled for today.'); return; }
  wrap.innerHTML = DATA.todayActivities.map((a,i)=>`
    <div class="activity-item">
      <div class="activity-icon" style="background:linear-gradient(135deg,${a.c1},${a.c2})">${a.icon}</div>
      <div class="activity-info">
        <div class="a-title">${a.title}</div>
        <div class="a-desc">${a.desc}</div>
        <div class="a-duration"><i class="fa-regular fa-clock"></i> ${a.duration}</div>
        <div class="kc-progress"><div class="progress-bar bg-grad-primary" style="width:${a.progress}%"></div></div>
      </div>
      <button class="activity-start-btn" data-idx="${i}" ${a.progress>=100?'disabled':''}>${a.progress>=100?'✓ Done':(a.progress>0?'Continue':'Start')}</button>
    </div>`).join('');
}

function renderSubjectProgressList(){
  const wrap = document.getElementById('subjectProgressList');
  const featured = ['Mathematics','Science','English','Creativity'];
  wrap.innerHTML = featured.map(name=>{
    const s = subjectMeta(name);
    return `<div class="subject-progress-row">
      <div class="spr-top"><span>${s.icon} ${name}</span><span>${s.progress}%</span></div>
      <div class="kc-progress"><div class="progress-bar" style="width:${s.progress}%;background:linear-gradient(90deg,${s.c1},${s.c2})"></div></div>
    </div>`;
  }).join('');
}

function renderRecentAchievements(){
  const wrap = document.getElementById('recentAchievements');
  const recent = DATA.achievements.filter(a=>a.unlocked).slice(-3).reverse();
  wrap.innerHTML = recent.map(a=>`
    <div class="achievement-mini">
      <div class="am-emoji">${a.icon}</div>
      <div><div class="am-title">${a.title}</div><div class="am-desc">${a.desc}</div></div>
    </div>`).join('');
}

let dashChart;
function screenTimeStatus(used, limit){
  const pct = (used/limit)*100;
  if(pct < 75) return { cls:'status-good', icon:'fa-circle-check', text:"You're within today's limit" };
  if(pct < 100) return { cls:'status-warn', icon:'fa-triangle-exclamation', text:'Getting close to today\'s limit' };
  return { cls:'status-bad', icon:'fa-circle-exclamation', text:"Today's limit has been reached" };
}

function renderDashScreenTime(){
  const used = state.screenTimeUsed, limit = state.screenTimeLimit;
  const remaining = Math.max(limit-used,0);
  document.getElementById('stUsedText').textContent = fmtMinutes(used);
  document.getElementById('stRemainText').textContent = fmtMinutes(remaining);
  document.getElementById('stLimitText').textContent = fmtMinutes(limit);
  document.getElementById('screenLimitDisplay').textContent = fmtMinutes(limit);
  document.getElementById('limitValueText').textContent = fmtMinutes(limit);

  const st = screenTimeStatus(used, limit);
  const pill = document.getElementById('stStatusPill');
  pill.className = 'status-pill ' + st.cls;
  pill.innerHTML = `<i class="fa-solid ${st.icon}"></i> ${st.text}`;

  const label = document.getElementById('dashScreenTimeLabel');
  label.innerHTML = `<span class="big">${fmtMinutes(used)}</span><span class="small">of ${fmtMinutes(limit)}</span>`;

  const ctx = document.getElementById('dashScreenTimeChart');
  const chartData = [Math.min(used,limit), remaining];
  if(dashChart){
    dashChart.data.datasets[0].data = chartData;
    dashChart.update();
  } else {
    dashChart = new Chart(ctx, {
      type:'doughnut',
      data:{ labels:['Used','Remaining'], datasets:[{ data:chartData, backgroundColor:['#6C5CE7','#EDEFF7'], borderWidth:0, cutout:'76%' }] },
      options:{ responsive:true, plugins:{ legend:{display:false}, tooltip:{callbacks:{label:c=>`${c.label}: ${fmtMinutes(c.raw)}`}} } }
    });
  }
}

function initDashboard(){
  renderTodayActivities();
  renderSubjectProgressList();
  renderRecentAchievements();
  renderDashScreenTime();

  document.getElementById('todayActivities').addEventListener('click', e=>{
    const btn = e.target.closest('[data-idx]');
    if(!btn || btn.disabled) return;
    const idx = +btn.dataset.idx;
    const a = DATA.todayActivities[idx];
    btn.textContent = 'In progress…';
    btn.disabled = true;
    openActivityModal({ icon:a.icon, name:a.title, category:a.desc, time:a.duration, points:a.points }, ()=>{
      a.progress = 100;
      renderTodayActivities();
    });
  });
}

/* ============================================================
   7. LEARNING — Subjects / Lessons / Videos / Activities
   ============================================================ */

function initChipFilters(containerId, onChange){
  const container = document.getElementById(containerId);
  container.addEventListener('click', e=>{
    const chip = e.target.closest('.chip');
    if(!chip) return;
    container.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));
    chip.classList.add('active');
    onChange(chip.dataset.filter);
  });
}

function renderSubjectsGrid(filter='all'){
  const grid = document.getElementById('subjectsGrid');
  const list = SUBJECTS.filter(s=> filter==='all' || s.category===filter);
  if(!list.length){ grid.innerHTML = `<div class="col-12">${emptyState('📚','No subjects found in this category.')}</div>`; return; }
  grid.innerHTML = list.map(s=>`
    <div class="col-md-6 col-lg-4 col-xl-3">
      <div class="subject-card" style="background:linear-gradient(135deg,${s.c1},${s.c2})">
        <span class="sc-icon">${s.icon}</span>
        <h3>${s.name}</h3>
        <div class="sc-meta"><span>${s.lessons} Lessons</span><span>${s.completed} Completed</span></div>
        <div class="kc-progress"><div class="progress-bar" style="width:${s.progress}%"></div></div>
        <div class="d-flex justify-content-between align-items-center">
          <span class="fw-bold">${s.progress}%</span>
          <button class="sc-btn" data-subject="${s.name}">Continue Learning <i class="fa-solid fa-arrow-right"></i></button>
        </div>
      </div>
    </div>`).join('');
}

function populateLessonSubjectFilter(){
  const sel = document.getElementById('lessonSubjectFilter');
  SUBJECTS.forEach(s=>{
    const opt = document.createElement('option'); opt.value = s.name; opt.textContent = s.name; sel.appendChild(opt);
  });
  const rsel = document.getElementById('reportSubjectFilter');
  SUBJECTS.forEach(s=>{
    const opt = document.createElement('option'); opt.value = s.name; opt.textContent = s.name; rsel.appendChild(opt);
  });
}

function renderLessons(){
  const search = document.getElementById('lessonSearch').value.trim().toLowerCase();
  const subject = document.getElementById('lessonSubjectFilter').value;
  const difficulty = document.getElementById('lessonDifficultyFilter').value;
  const list = DATA.lessons.filter(l=>
    (subject==='all' || l.subject===subject) &&
    (difficulty==='all' || l.difficulty===difficulty) &&
    (!search || l.title.toLowerCase().includes(search))
  );
  const wrap = document.getElementById('lessonsList');
  if(!list.length){ wrap.innerHTML = emptyState('🔍','No lessons match your search or filters.'); return; }
  wrap.innerHTML = list.map((l,i)=>{
    const idx = DATA.lessons.indexOf(l);
    const s = subjectMeta(l.subject);
    const label = l.progress>=100 ? 'Review' : (l.progress>0 ? 'Continue' : 'Start');
    return `<div class="lesson-card">
      <div class="lesson-thumb" style="background:linear-gradient(135deg,${s.c1},${s.c2})">${s.icon}</div>
      <div class="lesson-info">
        <div class="li-subject">${l.subject}</div>
        <div class="li-title">${l.title}</div>
        <div class="li-meta">
          <span class="diff-badge ${diffClass(l.difficulty)}">${l.difficulty}</span>
          <span class="text-muted small"><i class="fa-regular fa-clock"></i> ${l.duration}</span>
        </div>
        <div class="kc-progress"><div class="progress-bar bg-grad-primary" style="width:${l.progress}%"></div></div>
      </div>
      <div class="lc-side">
        <span class="lc-percent">${l.progress}%</span>
        <button class="btn btn-outline-soft btn-sm" data-lesson="${idx}">${label} →</button>
      </div>
    </div>`;
  }).join('');
}

function renderVideos(){
  const grid = document.getElementById('videosGrid');
  grid.innerHTML = DATA.videos.map((v,i)=>{
    const s = subjectMeta(v.subject);
    return `<div class="col-md-6 col-lg-4">
      <div class="video-card" data-video="${i}">
        <div class="video-thumb" style="background:linear-gradient(135deg,${s.c1},${s.c2})">
          <div class="vt-play"><i class="fa-solid fa-play"></i></div>
          <span class="vt-duration">${v.duration}</span>
        </div>
        <div class="video-body">
          <span class="badge-tag mb-2 d-inline-block">${v.subject}</span>
          <h3>${v.title}</h3>
          <p class="vb-desc">${v.desc}</p>
          <div class="kc-progress"><div class="progress-bar bg-grad-pink" style="width:${v.progress}%"></div></div>
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderActivitiesGrid(filter='all'){
  const grid = document.getElementById('activitiesGrid');
  const list = DATA.activities.filter(a=> filter==='all' || a.category===filter);
  if(!list.length){ grid.innerHTML = `<div class="col-12">${emptyState('🎯','No activities in this category yet.')}</div>`; return; }
  grid.innerHTML = list.map((a,i)=>{
    const idx = DATA.activities.indexOf(a);
    const s = SUBJECTS[idx % SUBJECTS.length];
    return `<div class="col-6 col-md-4 col-lg-3">
      <div class="activity-card">
        <div class="ac-icon" style="background:linear-gradient(135deg,${s.c1},${s.c2})">${a.icon}</div>
        <h3>${a.name}</h3>
        <div class="ac-meta">
          <span><i class="fa-solid fa-chart-simple"></i> ${a.difficulty}</span>
          <span><i class="fa-regular fa-clock"></i> ${a.time}</span>
        </div>
        <div class="ac-points mb-2"><i class="fa-solid fa-star"></i> ${a.points} pts</div>
        <button class="btn btn-primary-grad btn-pill btn-sm w-100" data-activity="${idx}">Start</button>
      </div>
    </div>`;
  }).join('');
}

function initLearningPage(){
  populateLessonSubjectFilter();
  renderSubjectsGrid();
  renderLessons();
  renderVideos();
  renderActivitiesGrid();

  initChipFilters('subjectCategoryFilters', renderSubjectsGrid);
  initChipFilters('activityCategoryFilters', renderActivitiesGrid);

  document.getElementById('subjectsGrid').addEventListener('click', e=>{
    const btn = e.target.closest('[data-subject]');
    if(btn) goToLessonsFor(btn.dataset.subject);
  });

  document.getElementById('lessonSearch').addEventListener('input', renderLessons);
  document.getElementById('lessonSubjectFilter').addEventListener('change', renderLessons);
  document.getElementById('lessonDifficultyFilter').addEventListener('change', renderLessons);

  document.getElementById('lessonsList').addEventListener('click', e=>{
    const btn = e.target.closest('[data-lesson]');
    if(!btn) return;
    const l = DATA.lessons[+btn.dataset.lesson];
    l.progress = Math.min(100, l.progress + 20);
    renderLessons();
    if(l.progress>=100) showToast('🎉', `You completed "${l.title}"!`);
  });

  document.getElementById('videosGrid').addEventListener('click', e=>{
    const card = e.target.closest('[data-video]');
    if(!card) return;
    const v = DATA.videos[+card.dataset.video];
    document.getElementById('videoModalLabel').textContent = v.title;
    document.getElementById('videoModalSubject').textContent = v.subject;
    document.getElementById('videoModalDuration').textContent = v.duration;
    document.getElementById('videoModalDesc').textContent = v.desc;
    const s = subjectMeta(v.subject);
    document.getElementById('videoPlaceholder').style.background = `linear-gradient(135deg,${s.c1},${s.c2})`;
    v.progress = Math.min(100, v.progress + 15);
    bootstrap.Modal.getOrCreateInstance(document.getElementById('videoModal')).show();
    document.getElementById('videoModal').addEventListener('hidden.bs.modal', renderVideos, {once:true});
  });

  document.getElementById('activitiesGrid').addEventListener('click', e=>{
    const btn = e.target.closest('[data-activity]');
    if(!btn) return;
    const a = DATA.activities[+btn.dataset.activity];
    openActivityModal({ icon:a.icon, name:a.name, category:a.category, time:a.time, points:a.points });
  });
}

/* ============================================================
   8. GAMES + GAME MODAL ENGINE
   ============================================================ */

function gameCardTemplate(g){
  return `<div class="col-md-6 col-lg-3">
    <div class="game-card">
      <div class="gc-icon" style="background:linear-gradient(135deg,${g.c1},${g.c2})">${g.icon}</div>
      <h3>${g.name}</h3>
      <p class="gc-desc">${g.desc}</p>
      <div class="gc-stats">
        <span class="diff-badge ${diffClass(g.difficulty)}">${g.difficulty}</span>
        <span class="text-muted"><i class="fa-solid fa-star text-warning"></i> ${g.bestScore!=null ? g.bestScore+'%' : '—'}</span>
      </div>
      <button class="btn btn-primary-grad btn-pill gc-play" data-game="${g.id}"><i class="fa-solid fa-play"></i> Play</button>
    </div>
  </div>`;
}

function renderGames(){
  document.getElementById('gamesEducational').innerHTML = DATA.games.educational.map(gameCardTemplate).join('');
  document.getElementById('gamesMemory').innerHTML = DATA.games.memory.map(gameCardTemplate).join('');
  document.getElementById('gamesQuiz').innerHTML = DATA.games.quiz.map(gameCardTemplate).join('');
}

function initGames(){
  renderGames();
  document.getElementById('page-games').addEventListener('click', e=>{
    const btn = e.target.closest('[data-game]');
    if(btn) openGameModal(btn.dataset.game);
  });
}

function openGameModal(id){
  const game = ALL_GAMES.find(g=>g.id===id);
  if(!game) return;
  state.game = { game, idx:0, correctCount:0, answered:false, selected:null };
  document.getElementById('gameModalIcon').textContent = game.icon;
  document.getElementById('gameModalTitle').textContent = game.name;
  document.getElementById('gameOptions').hidden = false;
  document.getElementById('gameQuestionText').hidden = false;
  document.getElementById('gameResult').hidden = true;
  document.getElementById('gameSubmitBtn').hidden = false;
  document.getElementById('gamePlayAgainBtn').hidden = true;
  renderGameQuestion();
  bootstrap.Modal.getOrCreateInstance(document.getElementById('gameModal')).show();
}

function renderGameQuestion(){
  const gs = state.game;
  const total = gs.game.questions.length;
  const q = gs.game.questions[gs.idx];
  document.getElementById('gameProgressText').textContent = `Question ${gs.idx+1} of ${total}`;
  document.getElementById('gameProgressBar').style.width = `${(gs.idx/total)*100}%`;
  document.getElementById('gameQuestionText').textContent = q.q;
  const opts = document.getElementById('gameOptions');
  opts.innerHTML = q.options.map((opt,i)=>`<div class="game-option" data-i="${i}">${opt}</div>`).join('');
  document.getElementById('gameFeedback').hidden = true;
  document.getElementById('gameSubmitBtn').textContent = 'Submit';
  gs.answered = false; gs.selected = null;
}

function initGameModal(){
  document.getElementById('gameOptions').addEventListener('click', e=>{
    const opt = e.target.closest('.game-option');
    if(!opt || state.game.answered) return;
    document.querySelectorAll('#gameOptions .game-option').forEach(o=>o.classList.remove('selected'));
    opt.classList.add('selected');
    state.game.selected = +opt.dataset.i;
  });

  document.getElementById('gameSubmitBtn').addEventListener('click', ()=>{
    const gs = state.game;
    if(!gs.answered){
      if(gs.selected==null){ showToast('⚠️','Please choose an answer first'); return; }
      const q = gs.game.questions[gs.idx];
      const correct = gs.selected === q.correct;
      const opts = document.querySelectorAll('#gameOptions .game-option');
      opts[q.correct].classList.add('correct');
      if(!correct) opts[gs.selected].classList.add('incorrect');
      if(correct) gs.correctCount++;
      const fb = document.getElementById('gameFeedback');
      fb.hidden = false;
      fb.className = 'game-feedback ' + (correct ? 'correct':'incorrect');
      fb.textContent = correct ? '✅ Correct! Well done.' : '❌ Not quite — the correct answer is highlighted.';
      gs.answered = true;
      document.getElementById('gameSubmitBtn').textContent = (gs.idx < gs.game.questions.length-1) ? 'Next Question' : 'See Results';
    } else {
      gs.idx++;
      if(gs.idx >= gs.game.questions.length){ showGameResult(); }
      else { renderGameQuestion(); }
    }
  });

  document.getElementById('gamePlayAgainBtn').addEventListener('click', ()=>{
    const game = state.game.game;
    openGameModal(game.id);
  });
}

function showGameResult(){
  const gs = state.game;
  const total = gs.game.questions.length;
  const pct = Math.round((gs.correctCount/total)*100);
  document.getElementById('gameQuestionText').hidden = true;
  document.getElementById('gameOptions').hidden = true;
  document.getElementById('gameFeedback').hidden = true;
  document.getElementById('gameProgressBar').style.width = '100%';
  document.getElementById('gameProgressText').textContent = 'Completed!';
  document.getElementById('gameResult').hidden = false;
  document.getElementById('gameFinalScore').textContent = `${gs.correctCount}/${total} (${pct}%)`;
  const pointsEarned = gs.correctCount * 10;
  document.getElementById('gamePointsEarned').textContent = pointsEarned;
  document.getElementById('gameSubmitBtn').hidden = true;
  document.getElementById('gamePlayAgainBtn').hidden = false;

  if(gs.game.bestScore==null || pct > gs.game.bestScore){ gs.game.bestScore = pct; saveBestScores(); }
  renderGames();

  state.points += pointsEarned;
  updatePointsDisplay();
  savePoints();
  showToast('🏆', `${gs.game.name} complete! +${pointsEarned} points`);
}

/* ============================================================
   9. ACTIVITY MODAL (shared by dashboard + activities)
   ============================================================ */

function openActivityModal(item, onComplete){
  document.getElementById('activityModalEmoji').textContent = item.icon;
  document.getElementById('activityModalTitle').textContent = item.name;
  document.getElementById('activityModalDesc').textContent = `${item.category} • ${item.time}`;
  document.getElementById('activityModalSpinner').hidden = false;
  document.getElementById('activityModalDone').hidden = true;
  const modalEl = document.getElementById('activityModal');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();

  const timer = setTimeout(()=>{
    document.getElementById('activityModalSpinner').hidden = true;
    document.getElementById('activityModalDone').hidden = false;
    document.getElementById('activityModalPoints').textContent = item.points;
    state.points += item.points;
    updatePointsDisplay();
    savePoints();
  }, 1300);

  const onHidden = ()=>{
    clearTimeout(timer);
    if(!document.getElementById('activityModalDone').hidden){
      showToast('✅', `${item.name} completed! +${item.points} points`);
      if(onComplete) onComplete();
    }
    modalEl.removeEventListener('hidden.bs.modal', onHidden);
  };
  modalEl.addEventListener('hidden.bs.modal', onHidden);
}

/* ============================================================
   10. MY PROGRESS
   ============================================================ */

let weeklyChart;
function initWeeklyLearningChart(){
  weeklyChart = new Chart(document.getElementById('weeklyLearningChart'), {
    type:'bar',
    data:{ labels:DATA.weekLabels, datasets:[{ label:'Minutes learned', data:DATA.weeklyLearningMinutes, backgroundColor:'#6C5CE7', borderRadius:8, maxBarThickness:38 }] },
    options:{ responsive:true, plugins:{legend:{display:false}}, scales:{ y:{ beginAtZero:true, ticks:{ callback:v=>v+'m' } } } }
  });
}

function renderProgressSubjectCards(){
  const featured = ['Mathematics','Science','English','Creativity'];
  const wrap = document.getElementById('progressSubjectCards');
  wrap.innerHTML = featured.map(name=>{
    const s = subjectMeta(name);
    return `<div class="col-md-6 col-lg-3">
      <div class="subject-progress-card">
        <div class="spc-top"><span class="spc-icon" style="background:linear-gradient(135deg,${s.c1},${s.c2})">${s.icon}</span><strong>${name}</strong></div>
        <div class="spc-pct">${s.progress}%</div>
        <div class="kc-progress"><div class="progress-bar" style="width:${s.progress}%;background:linear-gradient(90deg,${s.c1},${s.c2})"></div></div>
      </div>
    </div>`;
  }).join('');
}

function historyTableTemplate(rows){
  if(!rows.length) return emptyState('🎯','No activity history yet. Start learning today!');
  return `<table>
    <thead><tr><th>Activity</th><th>Subject</th><th>Date</th><th>Duration</th><th>Score</th><th>Status</th></tr></thead>
    <tbody>${rows.map(r=>`<tr>
      <td>${r.activity}</td><td>${r.subject}</td><td>${r.date}</td><td>${r.duration}</td>
      <td>${r.score!=null ? r.score+'%' : '—'}</td>
      <td><span class="status-chip ${statusClass(r.status)}">${r.status}</span></td>
    </tr>`).join('')}</tbody>
  </table>`;
}

function renderActivityHistoryTable(){
  document.getElementById('activityHistoryTable').innerHTML = historyTableTemplate(DATA.history);
}

function initProgressPage(){
  renderProgressSubjectCards();
  renderActivityHistoryTable();
  initWeeklyLearningChart();
}

/* ============================================================
   11. ACHIEVEMENTS
   ============================================================ */

function renderAchievements(){
  const grid = document.getElementById('achievementsGrid');
  const unlockedCount = DATA.achievements.filter(a=>a.unlocked).length;
  document.getElementById('achievementCount').textContent = `${unlockedCount} / ${DATA.achievements.length}`;
  grid.innerHTML = DATA.achievements.map(a=>`
    <div class="col-6 col-md-4 col-lg-3">
      <div class="achievement-card ${a.unlocked?'unlocked':'locked'}">
        ${!a.unlocked?'<i class="fa-solid fa-lock lock-tag"></i>':''}
        <div class="ach-emoji">${a.icon}</div>
        <h3>${a.title}</h3>
        <p>${a.desc}</p>
      </div>
    </div>`).join('');
}

/* ============================================================
   12. MOOD
   ============================================================ */

let moodChart;
function renderMoodHistory(){
  const wrap = document.getElementById('moodHistoryList');
  if(!DATA.moodHistory.length){ wrap.innerHTML = emptyState('💛','No mood logged yet today.'); return; }
  wrap.innerHTML = DATA.moodHistory.slice().reverse().map(m=>`
    <div class="mood-history-item">
      <span class="mh-emoji">${m.emoji}</span>
      <span>${m.note}</span>
      <span class="mh-time">${m.time}</span>
    </div>`).join('');
}

function initMoodWeeklyChart(){
  const emojiMap = {1:'😡',2:'😣',3:'😐',4:'🙂',5:'😊'};
  moodChart = new Chart(document.getElementById('moodWeeklyChart'), {
    type:'line',
    data:{ labels:DATA.weekLabels, datasets:[{ label:'Mood', data:DATA.weeklyMoodScores, borderColor:'#6C5CE7', backgroundColor:'rgba(108,92,231,.15)', fill:true, tension:.4, pointRadius:5, pointBackgroundColor:'#6C5CE7' }] },
    options:{ responsive:true, plugins:{ legend:{display:false}, tooltip:{callbacks:{label:c=>emojiMap[c.raw]||c.raw}} }, scales:{ y:{ min:0, max:6, ticks:{ stepSize:1, callback:v=>emojiMap[v]||'' } } } }
  });
}

function initMoodPage(){
  renderMoodHistory();
  initMoodWeeklyChart();

  const picker = document.getElementById('moodPicker');
  const followup = document.getElementById('moodFollowup');
  picker.addEventListener('click', e=>{
    const btn = e.target.closest('.mood-btn');
    if(!btn) return;
    picker.querySelectorAll('.mood-btn').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    const mood = btn.dataset.mood, emoji = btn.dataset.emoji;
    document.getElementById('moodSelectedText').textContent = `${emoji} ${mood}`;
    followup.hidden = false;
    const replies = DATA.moodQuickReplies[mood] || [];
    document.getElementById('moodQuickReplies').innerHTML = replies.map(r=>`<button data-mood="${mood}" data-emoji="${emoji}">${r}</button>`).join('');
  });

  document.getElementById('moodQuickReplies').addEventListener('click', e=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    DATA.moodHistory.push({ mood:btn.dataset.mood, emoji:btn.dataset.emoji, note:btn.textContent, time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) });
    saveMood();
    renderMoodHistory();
    followup.hidden = true;
    picker.querySelectorAll('.mood-btn').forEach(b=>b.classList.remove('selected'));
    showToast('💛', 'Thanks for sharing how you feel!');
  });
}

/* ============================================================
   13. SCREEN TIME
   ============================================================ */

let screenTimeWeeklyChart;
function initScreenTimeWeeklyChart(){
  screenTimeWeeklyChart = new Chart(document.getElementById('screenTimeWeeklyChart'), {
    type:'bar',
    data:{ labels:DATA.weekLabels, datasets:[{ label:'Screen time', data:DATA.screenTimeWeeklyMinutes, backgroundColor:'#00CEC9', borderRadius:8, maxBarThickness:38 }] },
    options:{ responsive:true, plugins:{ legend:{display:false}, tooltip:{callbacks:{label:c=>fmtMinutes(c.raw)}} }, scales:{ y:{ beginAtZero:true, ticks:{ callback:v=>fmtMinutes(v) } } } }
  });
}

function categoryListTemplate(){
  const total = DATA.screenTimeCategories.reduce((s,c)=>s+c.minutes,0) || 1;
  return DATA.screenTimeCategories.map(c=>`
    <div class="category-usage-row">
      <div class="cu-top"><span>${c.name}</span><span>${fmtMinutes(c.minutes)}</span></div>
      <div class="kc-progress"><div class="progress-bar" style="width:${Math.round(c.minutes/total*100)}%;background:${c.color}"></div></div>
    </div>`).join('');
}

function renderScreenTimeCategories(){
  document.getElementById('screenTimeCategoryList').innerHTML = categoryListTemplate();
  document.getElementById('parentCategoryUsage').innerHTML = categoryListTemplate();
}

function initLimitControl(){
  const STEP = 15;
  document.getElementById('limitMinus').addEventListener('click', ()=>{
    state.screenTimeLimit = Math.max(30, state.screenTimeLimit - STEP);
    document.getElementById('limitValueText').textContent = fmtMinutes(state.screenTimeLimit);
  });
  document.getElementById('limitPlus').addEventListener('click', ()=>{
    state.screenTimeLimit = Math.min(360, state.screenTimeLimit + STEP);
    document.getElementById('limitValueText').textContent = fmtMinutes(state.screenTimeLimit);
  });
  document.getElementById('saveLimitBtn').addEventListener('click', ()=>{
    saveLimit();
    renderDashScreenTime();
    showToast('✅', 'Screen-time limit updated');
  });
}

function initScreenTimePage(){
  renderScreenTimeCategories();
  initScreenTimeWeeklyChart();
  initLimitControl();
}

/* ============================================================
   14. PARENT DASHBOARD
   ============================================================ */

let parentWeeklyChart, parentSubjectChart, parentScreenTimeChart;

function initParentCharts(){
  parentWeeklyChart = new Chart(document.getElementById('parentWeeklyChart'), {
    type:'line',
    data:{ labels:DATA.weekLabels, datasets:[{ label:'Minutes learned', data:DATA.weeklyLearningMinutes, borderColor:'#6C5CE7', backgroundColor:'rgba(108,92,231,.15)', fill:true, tension:.4, pointRadius:4 }] },
    options:{ responsive:true, plugins:{legend:{display:false}}, scales:{ y:{ beginAtZero:true, ticks:{ callback:v=>v+'m' } } } }
  });

  const subjNames = ['Mathematics','Science','English','Creativity','General Knowledge'];
  const subjShortLabels = ['Mathematics','Science','English','Creativity','Gen. Knowledge'];
  parentSubjectChart = new Chart(document.getElementById('parentSubjectChart'), {
    type:'radar',
    data:{ labels:subjShortLabels, datasets:[{ label:'Progress %', data:subjNames.map(n=>subjectMeta(n).progress), backgroundColor:'rgba(108,92,231,.25)', borderColor:'#6C5CE7', pointBackgroundColor:'#6C5CE7' }] },
    options:{
      responsive:true,
      layout:{ padding:16 },
      plugins:{legend:{display:false}},
      scales:{ r:{ min:0, max:100, ticks:{ display:false }, pointLabels:{ font:{ size:11 } } } }
    }
  });

  parentScreenTimeChart = new Chart(document.getElementById('parentScreenTimeChart'), {
    type:'bar',
    data:{ labels:DATA.weekLabels, datasets:[{ label:'Screen time', data:DATA.screenTimeWeeklyMinutes, backgroundColor:'#FD79A8', borderRadius:8, maxBarThickness:38 }] },
    options:{ responsive:true, plugins:{ legend:{display:false}, tooltip:{callbacks:{label:c=>fmtMinutes(c.raw)}} }, scales:{ y:{ beginAtZero:true, ticks:{ callback:v=>fmtMinutes(v) } } } }
  });
}

function renderParentQuizScores(){
  const scores = [
    { label:'Mathematics Quiz', value:'92%' },
    { label:'Science Trivia', value:'85%' },
    { label:'English Quiz', value:'78%' },
    { label:'General Knowledge', value:'88%' },
    { label:'Current Streak', value:'🔥 7 Days' },
  ];
  document.getElementById('parentQuizScores').innerHTML = scores.map(s=>`
    <div class="quiz-score-chip"><strong>${s.value}</strong><span>${s.label}</span></div>`).join('');
}

function initAlertThresholdGroup(){
  document.getElementById('alertThresholdGroup').addEventListener('change', e=>{
    if(e.target.name==='alertThreshold') showToast('🔔', `Alert set for ${e.target.value}% of daily limit`);
  });
}

function reportRows(){
  const subject = document.getElementById('reportSubjectFilter').value;
  const type = document.getElementById('reportTypeFilter').value;
  const status = document.getElementById('reportStatusFilter').value;
  return DATA.history.filter(r=>
    (subject==='all' || r.subject===subject) &&
    (type==='all' || r.type===type) &&
    (status==='all' || r.status===status)
  );
}

function reportsTableTemplate(rows){
  if(!rows.length) return emptyState('📊','No activity reports match these filters.');
  return `<table>
    <thead><tr><th>Date</th><th>Activity</th><th>Category</th><th>Duration</th><th>Score</th><th>Status</th></tr></thead>
    <tbody>${rows.map(r=>`<tr>
      <td>${r.date}</td><td>${r.activity}</td><td>${r.subject}</td><td>${r.duration}</td>
      <td>${r.score!=null ? r.score+'%' : '—'}</td>
      <td><span class="status-chip ${statusClass(r.status)}">${r.status}</span></td>
    </tr>`).join('')}</tbody>
  </table>`;
}

function renderReports(){
  const rows = reportRows();
  document.getElementById('reportsTable').innerHTML = reportsTableTemplate(rows);
  document.getElementById('reportTotal').textContent = rows.length;
  document.getElementById('reportCompleted').textContent = rows.filter(r=>r.status==='Completed').length;
  const scored = rows.filter(r=>r.score!=null);
  const avg = scored.length ? Math.round(scored.reduce((s,r)=>s+r.score,0)/scored.length) : 0;
  document.getElementById('reportAvgScore').textContent = avg + '%';
  const totalMin = rows.reduce((s,r)=>s+r.durMin,0);
  document.getElementById('reportTime').textContent = fmtMinutes(totalMin);
}

function initReportsPage(){
  renderReports();
  ['reportDateRange','reportSubjectFilter','reportTypeFilter','reportStatusFilter'].forEach(id=>{
    document.getElementById(id).addEventListener('change', renderReports);
  });
}

function initParentDashboard(){
  initParentCharts();
  renderParentQuizScores();
  initAlertThresholdGroup();
  initReportsPage();
}

/* ============================================================
   15. SETTINGS
   ============================================================ */

function renderPreferredSubjects(){
  const wrap = document.getElementById('preferredSubjects');
  const preselected = ['Mathematics','Creativity'];
  wrap.innerHTML = SUBJECTS.map(s=>`
    <label><input type="checkbox" value="${s.name}" ${preselected.includes(s.name)?'checked':''}> ${s.icon} ${s.name}</label>`).join('');
}

function initSettingsPage(){
  renderPreferredSubjects();

  document.getElementById('dailyGoal').addEventListener('input', e=>{
    document.getElementById('dailyGoalVal').textContent = e.target.value;
  });

  document.getElementById('childProfileForm').addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('settingsName').value.trim() || 'Emma';
    const avatar = document.getElementById('settingsAvatar').value;
    document.querySelectorAll('.profile-name').forEach(el=>{ el.innerHTML = `${name} <i class="fa-solid fa-chevron-down small-caret"></i>`; });
    document.querySelectorAll('.avatar').forEach(el=>{ el.textContent = avatar; });
    const heroTitle = document.querySelector('.hero-title');
    if(heroTitle) heroTitle.innerHTML = `Good Morning, ${name}! <span aria-hidden="true">👋</span>`;
    const profileH1 = document.querySelector('#page-profile h1');
    if(profileH1) profileH1.textContent = name;
    showToast('✅','Profile saved successfully');
  });

  document.getElementById('learningPrefForm').addEventListener('submit', e=>{
    e.preventDefault();
    showToast('✅','Learning preferences saved');
  });

  document.querySelectorAll('#page-settings .form-check-input').forEach(sw=>{
    sw.addEventListener('change', ()=> showToast('🔔','Setting updated'));
  });

  document.getElementById('editProfileBtn').addEventListener('click', ()=> showToast('👤','Edit profile from the Child Profile section above'));
  document.getElementById('changePasswordBtn').addEventListener('click', ()=> showToast('🔑','Password change link sent (demo)'));
  document.getElementById('settingsLogoutBtn').addEventListener('click', doLogout);
  document.getElementById('logoutBtn').addEventListener('click', e=>{ e.preventDefault(); doLogout(); });
}

function doLogout(){
  showToast('👋','You have been logged out (demo)');
}

/* ============================================================
   16. PROFILE PAGE
   ============================================================ */

function renderFavoriteSubjects(){
  const top = SUBJECTS.slice().sort((a,b)=>b.progress-a.progress).slice(0,4);
  const wrap = document.getElementById('favoriteSubjects');
  wrap.innerHTML = top.map(s=>`
    <div class="favorite-subject-row">
      <span class="fs-icon" style="background:linear-gradient(135deg,${s.c1},${s.c2})">${s.icon}</span>
      <div class="flex-grow-1">
        <div class="fw-bold small">${s.name}</div>
        <div class="kc-progress"><div class="progress-bar" style="width:${s.progress}%;background:linear-gradient(90deg,${s.c1},${s.c2})"></div></div>
      </div>
      <span class="fw-bold small">${s.progress}%</span>
    </div>`).join('');
}

function renderProfileRecentActivities(){
  const icons = { Lesson:'📖', Game:'🎮', Activity:'🎨' };
  document.getElementById('profileRecentActivities').innerHTML = DATA.history.slice(0,5).map(r=>`
    <div class="recent-activity-row">
      <span class="ra-icon">${icons[r.type]||'📌'}</span>
      <span>${r.activity} <span class="text-muted small">· ${r.subject}</span></span>
      <span class="ra-time">${r.date}</span>
    </div>`).join('');
}

function initProfilePage(){
  renderFavoriteSubjects();
  renderProfileRecentActivities();
}

/* ============================================================
   17. NOTIFICATIONS
   ============================================================ */

function renderNotifications(){
  const list = document.getElementById('notifList');
  list.innerHTML = DATA.notifications.map((n,i)=>`
    <div class="notif-item ${n.unread?'unread':''}" data-idx="${i}">
      <span class="ni-icon">${n.icon}</span>
      <div><div class="ni-text">${n.text}</div><div class="ni-time">${n.time}</div></div>
    </div>`).join('');
  updateNotifBadge();
}

function updateNotifBadge(){
  const count = DATA.notifications.filter(n=>n.unread).length;
  const badge = document.getElementById('notifBadge');
  badge.textContent = count;
  badge.style.display = count>0 ? 'flex' : 'none';
}

function initNotifications(){
  renderNotifications();
  document.getElementById('notifList').addEventListener('click', e=>{
    const item = e.target.closest('.notif-item');
    if(!item) return;
    DATA.notifications[+item.dataset.idx].unread = false;
    renderNotifications();
  });
  document.getElementById('markAllReadBtn').addEventListener('click', ()=>{
    DATA.notifications.forEach(n=>n.unread=false);
    renderNotifications();
  });
}

/* ============================================================
   18. SEARCH
   ============================================================ */

function buildSearchIndex(){
  const idx = [];
  SUBJECTS.forEach(s=> idx.push({ type:'Subject', icon:s.icon, title:s.name, meta:`${s.progress}% complete`, go:()=>goToLessonsFor(s.name) }));
  DATA.lessons.forEach(l=> idx.push({ type:'Lesson', icon:subjectMeta(l.subject).icon, title:l.title, meta:l.subject, go:()=>goToLessonsFor(l.subject) }));
  DATA.videos.forEach(v=> idx.push({ type:'Video', icon:'🎬', title:v.title, meta:v.subject, go:()=>{ navigateTo('learning'); document.querySelector('#page-learning .subtab[data-tab="videos"]').click(); } }));
  DATA.activities.forEach(a=> idx.push({ type:'Activity', icon:a.icon, title:a.name, meta:a.category, go:()=>{ navigateTo('learning'); document.querySelector('#page-learning .subtab[data-tab="activities"]').click(); } }));
  ALL_GAMES.forEach(g=> idx.push({ type:'Game', icon:g.icon, title:g.name, meta:g.difficulty, go:()=> navigateTo('games') }));
  return idx;
}

function closeSearchResults(){
  document.getElementById('searchResults').classList.remove('show');
}

function initSearch(){
  const index = buildSearchIndex();
  const input = document.getElementById('globalSearch');
  const results = document.getElementById('searchResults');

  input.addEventListener('input', ()=>{
    const q = input.value.trim().toLowerCase();
    if(!q){ closeSearchResults(); return; }
    const matches = index.filter(item => item.title.toLowerCase().includes(q)).slice(0,8);
    if(!matches.length){
      results.innerHTML = `<div class="search-empty">No results for "${input.value}"</div>`;
    } else {
      results.innerHTML = matches.map((m,i)=>`
        <div class="search-result-item" data-i="${i}">
          <span class="sr-icon">${m.icon}</span>
          <div><div class="sr-title">${m.title}</div><div class="sr-meta">${m.type} · ${m.meta}</div></div>
        </div>`).join('');
      results.dataset.matches = 'ok';
      results._matches = matches;
    }
    results.classList.add('show');
  });

  results.addEventListener('click', e=>{
    const item = e.target.closest('.search-result-item');
    if(!item || !results._matches) return;
    const match = results._matches[+item.dataset.i];
    if(match){ match.go(); input.value=''; closeSearchResults(); }
  });

  document.addEventListener('click', e=>{
    if(!e.target.closest('.header-search')) closeSearchResults();
  });
  document.addEventListener('keydown', e=>{
    if(e.key === 'Escape') closeSearchResults();
  });
}

/* ============================================================
   19. TOOLTIPS (Bootstrap)
   ============================================================ */
function initTooltips(){
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el=> new bootstrap.Tooltip(el));
}

/* ============================================================
   20. INIT
   ============================================================ */

document.addEventListener('DOMContentLoaded', ()=>{
  loadStorage();

  initNavigation();
  initSubtabs();
  initRings();
  initTooltips();

  initDashboard();
  initLearningPage();
  initGames();
  initGameModal();
  initProgressPage();
  renderAchievements();
  initMoodPage();
  initScreenTimePage();
  initParentDashboard();
  initSettingsPage();
  initProfilePage();
  initNotifications();
  initSearch();

  updatePointsDisplay();

  const startPage = location.hash.slice(1);
  if(startPage && VALID_PAGES.includes(startPage)) navigateTo(startPage, { skipHash:true });

  showToast('👋', 'Welcome back, Emma! Ready to learn something new?');
});
