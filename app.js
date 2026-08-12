let D, mw=JSON.parse(localStorage.getItem('mcu_watched')||'[]'),xw=JSON.parse(localStorage.getItem('xmen_watched')||'[]');const $=s=>document.querySelector(s),slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,''),img=t=>'public/images/'+slug(t)+'.jpg',yt=t=>'https://www.youtube.com/results?search_query='+encodeURIComponent(t+' official trailer'),date=d=>new Date(d).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}),esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));function next(a,w){return a.find(x=>!w.includes(x.title))}function poster(item){
  const title = typeof item === 'string' ? item : item.title;
  const file = typeof item === 'string' ? null : item.poster;
  const src = file ? 'public/images/' + file : 'public/images/' + slug(title) + '.jpg';
  return `<img src="${src}" alt="${esc(title)}" onerror="this.onerror=null;this.src='images/${file || slug(title)+'.jpg'}';">`;
}
function save(){localStorage.setItem('mcu_watched',JSON.stringify(mw));localStorage.setItem('xmen_watched',JSON.stringify(xw))}function stats(){let n=D.mcu.filter(x=>mw.includes(x.title)).length,p=Math.round(n/D.mcu.length*100);$('#stats').innerHTML=[n,D.mcu.length-n,D.mcu.length,p+'%'].map((v,i)=>'<div class="stat"><div class="num">'+v+'</div><div class="lab">'+['WATCHED','REMAINING','MCU ENTRIES','COMPLETE'][i]+'</div></div>').join('');$('#bar').style.width=p+'%'}function nextCard(a,w,label,anchor){
  let n=next(a,w);
  if(!n)return '<div class="next"><div class="copy"><small>✓ COMPLETE</small><h2>ROAD COMPLETE</h2></div></div>';
  let navLabel=label==='MCU'?'X-MEN UP NEXT ↓':'MCU UP NEXT ↓';
  let navTarget=label==='MCU'?'#xmen-up-next':'#next';
  return '<div class="next" style="--poster:url('+JSON.stringify(img(n.title))+')"><div class="copy"><small>▸ '+label+' UP NEXT</small><h2>'+esc(n.title)+'</h2><div class="meta">'+n.phase+' · '+n.type+' · '+date(n.release_date)+'</div><div class="desc">Your current destination. Check it off and the journey advances automatically.</div><a class="btn" href="#'+anchor+slug(n.title)+'">GO TO ↓</a><a class="btn" href="'+navTarget+'">'+navLabel+'</a></div><div class="poster">'+poster(n)+'</div></div>';
}
function card(x,w,prefix){let checked=w.includes(x.title),id=prefix+slug(x.title);return '<details class="card" id="'+id+'"><summary>'+ (x.type==='Show'?'📺':'🎬')+' '+esc(x.title)+' · '+date(x.release_date)+'</summary><div class="details"><div>'+poster(x)+'</div><div><h3>'+esc(x.title)+'</h3><div class="meta">'+x.type+' · '+x.phase+' · '+date(x.release_date)+'</div><a class="btn" href="'+yt(x.title)+'" target="_blank">WATCH TRAILER ↗</a><label class="check"><input type="checkbox" data-k="'+prefix+'" data-t="'+esc(x.title)+'" '+(checked?'checked':'')+'> I\'ve watched this</label></div></div></details>'}function render(){let q=$('#q').value.toLowerCase(),ty=$('#type').value,ph=$('#phase').value;let m=D.mcu.filter(x=>(!q||x.title.toLowerCase().includes(q))&&(ty==='All'||x.type===ty)&&(ph==='All'||x.phase===ph));$('#next').innerHTML=nextCard(D.mcu,mw,'MCU','entry-');$('#mcu').innerHTML=['Phase One','Phase Two','Phase Three','Phase Four','Phase Five','Phase Six'].map(p=>{let a=m.filter(x=>x.phase===p);if(!a.length)return '';let all=D.mcu.filter(x=>x.phase===p),n=all.filter(x=>mw.includes(x.title)).length;return '<div class="phase">'+p+' <span class="count">'+n+'/'+all.length+' watched</span></div>'+a.map(x=>card(x,mw,'entry-')).join('')}).join('');let xn=next(D.xmen,xw),xnw=D.xmen.filter(x=>xw.includes(x.title)).length;$('#xmen').innerHTML='<div class="xmen"><div class="badge">SEPARATE / BACKGROUND VIEWING</div><h5>FOX LEGACY</h5><h2>X-MEN LEGACY</h2><p class="desc">Its own tracker and Up Next. It never affects the MCU journey.</p><div id="xmen-up-next">'+(xn?nextCard(D.xmen,xw,'X-MEN','xentry-'): '<div class="next"><div class="copy"><small>✓ COMPLETE</small><h2>LEGACY COMPLETE</h2></div></div>')+'</div><div class="stats"><div class="stat"><div class="num">'+xnw+'</div><div class="lab">WATCHED</div></div><div class="stat"><div class="num">'+(D.xmen.length-xnw)+'</div><div class="lab">REMAINING</div></div></div>'+D.xmen.map(x=>card(x,xw,'xentry-')).join('')+'</div>';stats()}function celebrate(kind, finishedTitle){
  const list = kind==='mcu' ? D.mcu : D.xmen;
  const watched = kind==='mcu' ? mw : xw;
  const nextItem = next(list, watched);
  const toast = document.createElement('div');
  toast.className = 'celebrate-toast';
  toast.innerHTML = nextItem
    ? `<span class="toast-icon">✓</span>Good girl, now watch <strong>${esc(nextItem.title)}</strong> 🍿`
    : `<span class="toast-icon">✓</span>Good girl, you've finished the whole ${kind==='mcu'?'MCU':'X-Men Legacy'} watchlist! 🏆`;
  document.body.appendChild(toast);
  requestAnimationFrame(()=>toast.classList.add('show'));
  setTimeout(()=>{
    toast.classList.remove('show');
    setTimeout(()=>toast.remove(),300);
  },4200);

  // Give the DOM a moment to finish rendering, then take the user to Up Next.
  setTimeout(()=>{
    const target = document.getElementById(kind==='mcu' ? 'next' : 'xmen-up-next');
    if(target) target.scrollIntoView({behavior:'smooth',block:'start'});
  },120);
}

document.addEventListener('change',e=>{
  if(!e.target.matches('input[data-k]'))return;
  const kind=e.target.dataset.k==='entry-'?'mcu':'xmen';
  const a=kind==='mcu'?mw:xw;
  const t=e.target.dataset.t;
  const wasChecked=e.target.checked;
  const i=a.indexOf(t);

  if(wasChecked){
    if(i<0)a.push(t);
  }else{
    if(i>=0)a.splice(i,1);
  }

  save();
  render();

  if(wasChecked){
    celebrate(kind,t);
  }
});['q','type','phase'].forEach(id=>$('#'+id).addEventListener('input',render));fetch('movies.json').then(r=>r.json()).then(d=>{D=d;render()});