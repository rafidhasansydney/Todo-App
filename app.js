const $ = selector => document.querySelector(selector)
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>'
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const uid = () => crypto.randomUUID?.() || crypto.getRandomValues(new Uint32Array(4)).join('-')
function dateKey(offset=0) {
  const d = new Date()
  d.setDate(d.getDate()+offset)
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
const format = (date, options) => new Date(date+'T12:00').toLocaleDateString('en-US',options)
const palette = ['#865acd','#3076ce','#da702e','#168262','#cf527a','#657481']
const views = {'All tasks':'list-checks',Today:'sun',Upcoming:'calendar-days',Important:'star',Completed:'circle-check-big'}
function initial() {
  const lists = ['University','Personal','Work','Health'].map((name,i)=>({name,id:uid(),color:palette[i]}))
  const tasks = [
    ['Finish database assignment',0,'10:00',true],
    ['Review homepage design',2,'11:30',false],
    ['Pick up groceries',1,'15:00',false],
    ['Prepare slides for group presentation',0,'17:00',true],
    ['Evening walk',3,'18:30',false],
    ['Read 10 pages',1,'08:00',false,true],
    ['Morning stretches',3,'07:30',false,true],
    ['Return library books',0,'12:00',false,false,1],
    ['Send project update',2,'09:00',true,false,2]
  ].map(([title,list,time,star,done=false,offset=0])=>({title,list:lists[list].id,time,star,done,date:dateKey(offset),id:uid(),notes:'',sample:true}))
  return {lists,tasks}
}
const key = 'dayleaf-v1'
let data, today=dateKey(), view='Today', collapsed=false, timer
function load() {
  try { data=JSON.parse(localStorage.getItem(key)) || initial() }
  catch { data=initial() }
}
function notice(message,undo) {
  clearTimeout(timer)
  const box=$('#toast')
  box.hidden=false
  box.textContent=message
  if(undo) {
    const button=document.createElement('button')
    button.textContent='Undo'
    button.onclick=()=>{undo();save()}
    box.append(button)
  }
  timer=setTimeout(()=>box.hidden=true,5500)
}
function save() {
  $('#toast').hidden=true
  try { localStorage.setItem(key,JSON.stringify(data)) }
  catch { notice('Storage unavailable. Changes will only last this session.') }
  render()
}
function matches(task,v) {
  switch(v) {
    case 'All tasks': return true
    case 'Today': return task.date===today || (!task.done && task.date && task.date<today)
    case 'Upcoming': return task.date>today
    case 'Important': return task.star
    case 'Completed': return task.done
    default: return task.list===v
  }
}
function nav(id,label,image) {
  const count=data.tasks.filter(t=>matches(t,id)&&(id==='Completed'||!t.done)).length
  return `<button data-view="${id}" class="${view===id?'active':''}">${image}<span>${escapeText(label)}</span><small>${count}</small></button>`
}
function compare(a,b) {
  const dateOrder=((a.date||'z')+(a.time||'z')).localeCompare((b.date||'z')+(b.time||'z'))
  switch($('#sort').value) {
    case 'Title': return a.title.localeCompare(b.title)
    case 'Newest': return data.tasks.indexOf(b)-data.tasks.indexOf(a)
    case 'Important': return b.star-a.star || dateOrder
    case 'Due date': return dateOrder
    default: return Number(!!b.date && b.date<today)-Number(!!a.date && a.date<today) || (view==='Upcoming'?dateOrder:0)
  }
}
function row(task) {
  const list=data.lists.find(l=>l.id===task.list)
  const late=task.date && task.date<today && !task.done
  const date=task.date && (view!=='Today'||late) ? (task.date===today?'Today':format(task.date,{month:'short',day:'numeric',...(task.date.slice(0,4)!==today.slice(0,4)?{year:'numeric'}:{})})):''
  const time=task.time?new Date('2000-01-01T'+task.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):''
  const meta=[late?'Overdue':'',date,time].filter(Boolean).join(' · ')
  return `<article data-id="${task.id}" class="${task.done?'done':''}">
    <button data-action="toggle" aria-label="${task.done?'Reopen':'Complete'} ${escapeText(task.title)}" class="circle">${task.done?icon('check'):''}</button>
    <button class="title" data-action="edit"><strong>${escapeText(task.title)}</strong>
    ${meta?'<small class="'+(late?'late':'')+'">'+icon('clock')+meta+'</small>':''}</button>
    ${list?`<span class="badge" style="--color:${list.color}">${escapeText(list.name)}</span>`:''}
    <button data-action="star" aria-label="Important" aria-pressed="${task.star}" class="star">${icon('star')}</button>
    <button data-action="edit" aria-label="Task options">${icon('ellipsis')}</button>
  </article>`
}
function render() {
  const q=$('#search').value.trim().toLowerCase()
  const list=data.lists.find(l=>l.id===view)
  const name=q?'Search results':list?.name || view
  const tasks=data.tasks.filter(t=>q?[t.title,t.notes,data.lists.find(l=>l.id===t.list)?.name].join(' ').toLowerCase().includes(q):matches(t,view)).sort(compare)
  const open=tasks.filter(t=>!t.done), done=tasks.filter(t=>t.done)
  $('#views').innerHTML=Object.entries(views).map(([v,i])=>nav(v,v,icon(i))).join('')
  $('#lists').innerHTML=data.lists.map(l=>nav(l.id,l.name,'<i style="background:'+l.color+'"></i>')).join('')
  $('#hero').innerHTML=`<div>${format(today,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</div>
  <h1>${escapeText(name)}${q?'<button data-action="clear" aria-label="Clear search">'+icon('x')+'</button>':''}${list&&!q?'<button data-action="editList" aria-label="Edit list">'+icon('pencil')+'</button>':''}</h1>
  <div class="progress"><progress max="${tasks.length||1}" value="${done.length}"></progress>${done.length} of ${tasks.length} completed</div>`
  $('#heading').textContent=view==='Completed'&&!q?'Completed tasks':q?'Matching tasks':'My tasks'
  $('#tasks').innerHTML=open.map(row).join('')+
    (done.length?`<button class="section" data-action="collapse" aria-expanded="${!collapsed}">${icon('chevron-down')}Completed (${done.length})</button>${collapsed?'':done.map(row).join('')}`:'')+
    (!tasks.length?'<p class="empty">'+(q?'No matching tasks. Try a different search.':view==='Today'?'No tasks due today. Add a task to plan your day.':'No tasks here yet.')+'</p>':'')
}
const dialog=$('dialog')
function form(title,body,label,submit,remove) {
  const editor=$('#editor')
  editor.innerHTML=`<div class="top"><h2>${title}</h2><button type="button" data-action="cancel" aria-label="Close">${icon('x')}</button></div>
  ${body}<footer>${remove?'<button type="button" class="danger">Delete</button>':''}<button type="button" data-action="cancel">Cancel</button><button class="primary">${label}</button></footer>`
  if(remove) $('.danger').onclick=()=>{dialog.close();remove()}
  editor.onsubmit=e=>{
    e.preventDefault()
    const values=Object.fromEntries(new FormData(editor))
    if(values.title!==undefined && !values.title.trim()) return editor.elements.title.focus()
    if(submit(values)===false) return
    dialog.close()
    save()
  }
  dialog.showModal()
}
function editTask(task) {
  const t=task || {title:'',date:dateKey(view==='Upcoming'?1:0),time:'',list:view,star:view==='Important',notes:''}
  form(task?'Edit task':'Add task',`
    <label>Task name<input name="title" placeholder="What needs doing?" required maxlength="150" autofocus value="${escapeText(t.title)}"></label>
    <label>Notes<textarea name="notes" rows="3" maxlength="2000" placeholder="Add details">${escapeText(t.notes)}</textarea></label>
    <div class="pair"><label>Due date<input name="date" type="date" max="9999-12-31" value="${t.date}"></label><label>Time<input type="time" name="time" value="${t.time}"></label></div>
    <label>List<select name="list"><option value="">No list</option>${data.lists.map(l=>`<option value="${l.id}" ${l.id===t.list?'selected':''}>${escapeText(l.name)}</option>`).join('')}</select></label>
    <label class="inline"><input type="checkbox" name="star" ${t.star?'checked':''}> Important</label>`,task?'Save changes':'Add task',v=>{
      const item={...v,title:v.title.trim(),star:!!v.star,sample:false}
      if(task) Object.assign(task,item)
      else {
        data.tasks.unshift({...item,done:false,id:uid()})
        if(!matches(item,view)||$('#search').value) go('All tasks')
      }
    },task?()=>{
      const index=data.tasks.indexOf(task)
      data.tasks.splice(index,1)
      save()
      notice('Task deleted',()=>data.tasks.splice(index,0,task))
    }:null)
}
function editList(list) {
  form(list?'Edit list':'New list',`<label>List name<input autofocus required maxlength="28" name="title" value="${escapeText(list?.name||'')}"></label>
  <div class="colors">${palette.map((c,i)=>`<input aria-label="${['Purple','Blue','Orange','Green','Pink','Gray'][i]}" type="radio" name="color" value="${c}" style="background:${c}" ${(list?list.color===c:i===0)?'checked':''}>`).join('')}</div>
  <div class="late" id="warning"></div>`,list?'Save changes':'Create list',v=>{
    const name=v.title.trim()
    if(data.lists.some(l=>l!==list&&l.name.toLowerCase()===name.toLowerCase())){
      $('#warning').textContent='This list already exists.'
      return false
    }
    const item=list||{id:uid()}
    Object.assign(item,{name,color:v.color})
    if(!list) data.lists.push(item)
    go(item.id)
  },list?()=>{
    const old=structuredClone(data)
    data.lists=data.lists.filter(l=>l!==list)
    data.tasks.forEach(t=>{if(t.list===list.id)t.list=''})
    go('All tasks')
    save()
    notice('List removed. Tasks kept.',()=>data=old)
  }:null)
}
function go(id) {
  view=id
  $('#search').value=''
  collapsed=false
  document.body.classList.remove('menu')
  render()
}
const actions={
  clear:()=>go(view),
  menu:()=>document.body.classList.add('menu'),
  close:()=>document.body.classList.remove('menu'),
  cancel:()=>dialog.close(),
  add:()=>editTask(),
  edit:editTask,
  toggle:t=>{t.done=!t.done;t.sample=false;save()},
  star:t=>{t.star=!t.star;t.sample=false;save()},
  newList:()=>editList(),
  editList:()=>editList(data.lists.find(l=>l.id===view)),
  collapse:()=>{collapsed=!collapsed;render()},
  settings:()=>form('Settings','<p>Tasks are saved in this browser on this device.</p>'+(data.tasks.some(t=>t.sample)?'<label class="inline"><input type="checkbox" name="clear"> Remove unmodified sample tasks</label>':'<p>All sample tasks have been removed or changed.</p>'),'Done',v=>{
    if(v.clear)data.tasks=data.tasks.filter(t=>!t.sample)
    actions.close()
  })
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action],[data-view]')
  if(!button)return
  if(button.dataset.view)return go(button.dataset.view)
  const id=button.closest('article')?.dataset.id
  actions[button.dataset.action](data.tasks.find(t=>t.id===id))
})
$('#search').oninput=()=>{collapsed=false;render()}
$('#sort').onchange=e=>{$('#order').textContent=e.target.value||'Sort';render()}
document.addEventListener('keydown',e=>{
  if(dialog.open)return
  if(e.key==='Escape'){actions.close();$('#search').value='';render()}
  if(e.key==='Enter'&&e.target===$('#search'))actions.close()
  if(e.key==='/'&&e.target!==$('#search')){
    e.preventDefault()
    if(innerWidth<=760)actions.menu()
    $('#search').focus()
  }
})
window.addEventListener('storage',e=>{if(e.key===key){load();go('Today');$('#toast').hidden=true}})
setInterval(()=>{if(today!==dateKey()){today=dateKey();render()}},30000)
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
load()
save()

