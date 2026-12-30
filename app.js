(() => {
  const KEY = 'nevamind-dashboard-v1';
  const defaults = { aura:0, energy:100, energyInitialized:true, relationships:0, tasks:[], name:'', breakMinutes:25, streak:0, lastVisit:null, activity:[], breakUsed:false, breakPending:false, breakChoice:'' };
  let state = load(); let seconds = 0, running = false, timer = null, promptedThisSession = false, toastTimer;
  const $ = id => document.getElementById(id);
  function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');const loaded={...defaults,...saved};if(saved.energyInitialized!==true){loaded.energy=100;loaded.energyInitialized=true;}return loaded}catch{return {...defaults}}}
  function save(){localStorage.setItem(KEY,JSON.stringify(state));}
  function todayKey(){const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`}
  function updateStreak(){const today=todayKey();if(state.lastVisit!==today){const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const y=`${yesterday.getFullYear()}-${yesterday.getMonth()+1}-${yesterday.getDate()}`;state.streak=state.lastVisit===y?state.streak+1:1;state.lastVisit=today;save()}}
  function dateLabel(){return new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long'}).format(new Date()).toUpperCase()}
  function greeting(){const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function formatTaskDate(value){
    if(!value)return 'No date selected';
    // Keep older saved labels such as "Today" or "Tomorrow" readable.
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return value;
    const [year,month,day]=value.split('-').map(Number);
    return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'}).format(new Date(year,month-1,day));
  }
  function taskMarkup(task){const done=task.done;const social=task.category==='social';return `<article class="task-card ${done?'completed':''}"><span class="task-icon ${social?'social':''} ${done?'done':''}">${done?'✓':social?'♡':'▧'}</span><div class="task-copy"><strong>${escapeHtml(task.title)}</strong><div class="task-meta">${social?'SOCIAL':'EDUCATIONAL'} · ${escapeHtml(formatTaskDate(task.due))}</div></div>${done?'<span class="task-status done">Completed</span>':`<div class="task-actions"><button class="complete-button" data-complete="${task.id}">Complete</button><span class="task-status">${task.started?'In progress':'Planned'}</span></div>`}</article>`}
  function render(){ $('today-label').textContent=dateLabel();$('greeting').textContent=`${greeting()}${state.name?' '+escapeHtml(state.name):''}!`;$('avatar-button').textContent=state.name?state.name[0].toUpperCase():'N';$('aura-value').textContent=state.aura;$('energy-value').textContent=state.energy;$('relationship-value').textContent=state.relationships;
    const pending=state.tasks.filter(t=>!t.done);$('dashboard-task-list').innerHTML=pending.slice(0,5).map(taskMarkup).join('');$('dashboard-empty').classList.toggle('hidden',pending.length>0);$('dashboard-task-list').classList.toggle('hidden',pending.length===0);
    $('all-task-list').innerHTML=filteredTasks().map(taskMarkup).join('');$('tasks-empty').classList.toggle('hidden',filteredTasks().length>0);
    $('progress-aura').textContent=state.aura;$('progress-energy').textContent=state.energy;$('progress-relationship').textContent=state.relationships;$('streak-value').textContent=state.streak;
    $('activity-list').innerHTML=state.activity.length?state.activity.slice(0,8).map(a=>`<div class="activity-item"><span>${escapeHtml(a.text)}</span><small>${escapeHtml(a.date)}</small></div>`).join(''):'<p class="muted">Your completed activities will appear here.</p>';
    $('user-name').value=state.name;$('break-minutes').value=String(state.breakMinutes);renderBobber();}
  let filter='all';function filteredTasks(){return state.tasks.filter(t=>filter==='all'||(filter==='done'?t.done:t.category===filter&&!t.done))}
  function setBobberMood(mood){const face=$('bobber-face');if(!face)return;face.classList.remove('mood-neutral','mood-happy','mood-sad','mood-excited');face.classList.add(`mood-${mood}`);}
  function renderBobber(){const count=state.tasks.filter(t=>t.done).length;if(state.breakPending){setBobberMood('sad');$('bobber-title').innerHTML='A little time<br>for yourself?';$('bobber-message').textContent='You have been studying for a while. A short break can help you recharge.'}else if(state.energy<=20){setBobberMood('sad');$('bobber-title').innerHTML='Your energy is<br>running low!';$('bobber-message').textContent='You have been studying for a while. A short break can help you recharge.'}else if(count>0){setBobberMood('happy');$('bobber-title').innerHTML='Look at you<br>making progress!';$('bobber-message').textContent='Every little step counts. Keep finding a balance that feels right for you.'}else{setBobberMood('neutral');$('bobber-title').innerHTML='You have been<br>working hard!';$('bobber-message').textContent='A short break can help you recharge. How about stepping outside or listening to a favourite song?'}}
  function showToast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
  function addTask(title,category,due){state.tasks.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title,category,due:due||'',done:false,started:false});save();render();showToast('Task added. One step at a time!')}
  function completeTask(id){const task=state.tasks.find(t=>t.id===id);if(!task||task.done)return;task.done=true;if(task.category==='social'){state.relationships+=10;logActivity(`Completed social task: ${task.title} · +10 Relationship`, 'Today')}else{state.aura+=10;logActivity(`Completed educational task: ${task.title} · +10 Aura`, 'Today')}save();render();setBobberMood('excited');showToast(task.category==='social'?'+10 Relationship Points!':'+10 Aura Points!')}
  function logActivity(text,date){state.activity.unshift({text,date})}
  function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===`view-${name}`));document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===name));if(name==='tasks')render();if(name==='progress')render();window.scrollTo({top:0,behavior:'smooth'})}
  document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));$('avatar-button').addEventListener('click',()=>showView('settings'));
  function openTaskModal(){$('task-modal').showModal();setTimeout(()=>$('task-title').focus(),50)}
  ['add-task-top','add-task-page','empty-add'].forEach(id=>$(id).addEventListener('click',openTaskModal));
  $('close-task-modal').addEventListener('click',()=>{$('task-modal').close();$('task-form').reset();});
  $('task-form').addEventListener('submit',e=>{e.preventDefault();const title=$('task-title').value.trim();if(!title)return;addTask(title,$('task-category').value,$('task-due').value);$('task-form').reset();$('task-modal').close();});
  document.body.addEventListener('click',e=>{const b=e.target.closest('[data-complete]');if(b)completeTask(b.dataset.complete)});
  document.querySelectorAll('.filter-chip').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;document.querySelectorAll('.filter-chip').forEach(x=>x.classList.toggle('selected',x===b));render()}));
  function formatTime(s){return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`}
  function tick(){seconds++;$('timer-display').textContent=formatTime(seconds);$('timer-subtitle').textContent='You are doing great. Keep going at your own pace.';if(seconds%25===0&&state.energy>0){state.energy=Math.max(0,state.energy-10);save();render();showToast('Energy −10. Remember to take care of yourself.');}if((state.energy<=20||seconds>=Number(state.breakMinutes)*60)&&!promptedThisSession){promptedThisSession=true;state.breakPending=true;save();renderBobber();$('break-modal').showModal();}}
  $('timer-toggle').addEventListener('click',()=>{if(running){clearInterval(timer);running=false;$('timer-toggle').textContent='Resume studying';}else{running=true;promptedThisSession=state.breakUsed;timer=setInterval(tick,1000);$('timer-toggle').textContent='Pause session';state.tasks.forEach(t=>{if(!t.done&&t.category==='educational')t.started=true});save();render()}});
  $('timer-reset').addEventListener('click',()=>{clearInterval(timer);running=false;seconds=0;promptedThisSession=false;state.breakUsed=false;state.breakPending=false;$('timer-display').textContent='00:00';$('timer-toggle').textContent='Start studying';$('timer-subtitle').textContent='A little focus goes a long way.';save();renderBobber()});
  $('break-open').addEventListener('click',()=>$('break-modal').showModal());
  $('decline-break').addEventListener('click',()=>{$('break-modal').close();state.breakPending=false;state.breakUsed=true;promptedThisSession=true;save();renderBobber();showToast('No worries. Your points stay the same.')});
  $('accept-break').addEventListener('click',()=>{const custom=$('custom-break').value.trim();const choice=custom||document.querySelector('input[name="break-choice"]:checked').value;state.breakChoice=choice;state.breakPending=false;state.breakUsed=true;save();$('break-modal').close();$('break-summary').textContent=`You chose to: ${choice.toLowerCase()}. When you've finished, confirm your break to receive your Energy Points.`;$('confirm-modal').showModal();});
  $('confirm-break').addEventListener('click',()=>{state.energy=Math.min(100,state.energy+10);logActivity(`Completed break: ${state.breakChoice} · +10 Energy`,'Today');save();$('confirm-modal').close();render();if(state.energy>20)setBobberMood('happy');showToast('Break completed! +10 Energy');});
  $('settings-form').addEventListener('submit',e=>{e.preventDefault();const minutes=Number($('break-minutes').value);if(!Number.isInteger(minutes)||minutes<1||minutes>240){$('break-minutes').setCustomValidity('Enter a whole number between 1 and 240.');$('break-minutes').reportValidity();return}$('break-minutes').setCustomValidity('');state.name=$('user-name').value.trim();state.breakMinutes=minutes;save();render();$('settings-message').textContent='Your settings have been saved.';});
  $('break-minutes').addEventListener('input',()=> $('break-minutes').setCustomValidity('')); 
  $('reset-data').addEventListener('click',()=>{if(confirm('Reset all tasks, points and progress? This cannot be undone.')){localStorage.removeItem(KEY);state={...defaults};seconds=0;running=false;clearInterval(timer);$('timer-display').textContent='00:00';$('timer-toggle').textContent='Start studying';render();showToast('Your NevaMind space has been reset.')}});
  // First-visit introduction: shown once per browser, until site data is reset.
  const ONBOARDING_KEY='nevamind-onboarding-seen-v1';
  function closeOnboarding(){ $('onboarding-modal').close(); localStorage.setItem(ONBOARDING_KEY,'true'); }
  $('close-onboarding').addEventListener('click',closeOnboarding);
  $('start-nevamind').addEventListener('click',closeOnboarding);
  updateStreak();render();
  if(!localStorage.getItem(ONBOARDING_KEY)){
    $('onboarding-modal').showModal();
  }
})();