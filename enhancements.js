(() => {
  const owner = 'yasinaa2026-hash';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];

  const repos = [
    ['codethd','Tools','https://yasinaa2026-hash.github.io/codethd/'],
    ['codeyau','Websites','https://yasinaa2026-hash.github.io/codeyau/'],
    ['Learning-English','Education','https://yasinaa2026-hash.github.io/Learning-English/'],
    ['godh123','Apps'],['Minecraft','Games'],['-12','Experiments'],['-pronunciation','Education'],
    ['Flashcards','Education'],['html','Websites'],['calculator','Tools'],['opencode','Tools'],
    ['Quran-Reels-Generator','Apps'],['-Learning-programming','Education']
  ];

  function repoUrl(name){ return `https://github.com/${owner}/${encodeURIComponent(name)}`; }

  function addPulseSection(){
    const strip = $('.signal-strip');
    if(!strip || $('#snpPulse')) return;
    const section = document.createElement('section');
    section.className = 'spx-section container';
    section.id = 'snpPulse';
    section.innerHTML = `
      <div class="spx-grid">
        <article class="spx-card">
          <span class="spx-label">GitHub pulse</span>
          <h3>Building in public.</h3>
          <p>Recent public activity from the connected GitHub account appears here automatically.</p>
          <div class="spx-pulse"><i></i><span id="spxPulseState">Syncing activity…</span></div>
          <div class="spx-events" id="spxEvents"></div>
        </article>
        <article class="spx-card">
          <span class="spx-label">Live experiences</span>
          <h3 id="spxLiveApps">0 apps</h3>
          <p>Public projects that can be opened and tried directly, separate from their repositories.</p>
          <button class="spx-focus-btn" id="spxTryLive">Try a live project ↗</button>
        </article>
        <article class="spx-card">
          <span class="spx-label">Immersive mode</span>
          <h3>Open snp as a workspace.</h3>
          <p>A focused project explorer for people who want to browse your work like a developer tool.</p>
          <button class="spx-focus-btn" id="spxFocusBtn">Launch workspace ⌘</button>
        </article>
      </div>`;
    strip.insertAdjacentElement('afterend', section);

    const live = repos.filter(r => r[2]).length;
    $('#spxLiveApps').textContent = `${live} live apps`;
    $('#spxTryLive').onclick = () => {
      const liveRepo = repos.find(r => r[2]);
      if(liveRepo) window.open(liveRepo[2], '_blank', 'noopener,noreferrer');
    };
    $('#spxFocusBtn').onclick = openWorkspace;
    loadGithubPulse();
  }

  async function loadGithubPulse(){
    const state = $('#spxPulseState');
    const events = $('#spxEvents');
    if(!state || !events) return;
    try{
      const response = await fetch(`https://api.github.com/users/${owner}/events/public?per_page=6`, {headers:{Accept:'application/vnd.github+json'}});
      if(!response.ok) throw new Error('GitHub unavailable');
      const data = await response.json();
      if(!Array.isArray(data) || data.length === 0){
        state.textContent = 'No recent public events';
        events.innerHTML = '<div class="spx-event"><span>•</span><div><b>Keep building</b><small>New activity will appear here.</small></div></div>';
        return;
      }
      state.textContent = `${data.length} recent public events`;
      events.innerHTML = data.map(event => {
        const repo = event.repo?.name?.split('/').pop() || 'GitHub';
        const type = event.type.replace('Event','').replace('Push','Code push').replace('Create','Created').replace('Watch','Starred');
        const when = new Date(event.created_at).toLocaleDateString(undefined,{month:'short',day:'numeric'});
        return `<div class="spx-event"><span>◦</span><div><b>${escapeHtml(type)} · ${escapeHtml(repo)}</b><small>${escapeHtml(event.repo?.name || '')}</small></div><time>${when}</time></div>`;
      }).join('');
    }catch(err){
      state.textContent = 'GitHub pulse is offline';
      events.innerHTML = '<div class="spx-event"><span>↻</span><div><b>Activity unavailable</b><small>Projects and live demos are still available.</small></div></div>';
    }
  }

  function escapeHtml(value){
    return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  }

  function setupCursor(){
    if(!matchMedia('(pointer:fine)').matches || $('#snpCursorDot')) return;
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'snp-cursor-dot'; ring.className = 'snp-cursor-ring';
    document.body.append(dot, ring);
    document.body.classList.add('snp-cursor-on');
    let x = 0, y = 0, rx = 0, ry = 0;
    window.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.opacity = '1'; ring.style.opacity = '1'; }, {passive:true});
    const loop = () => { rx += (x-rx)*.16; ry += (y-ry)*.16; dot.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`; ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('pointerdown',()=>document.body.classList.add('snp-cursor-active'));
    document.addEventListener('pointerup',()=>document.body.classList.remove('snp-cursor-active'));
    document.addEventListener('pointerleave',()=>{dot.style.opacity='0';ring.style.opacity='0';});
  }

  function setupParticleBackground(){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if($('#snpParticleCanvas')) return;

    const canvas=document.createElement('canvas');
    canvas.id='snpParticleCanvas';
    canvas.className='snp-particle-canvas';
    canvas.setAttribute('aria-hidden','true');
    document.body.prepend(canvas);

    const ctx=canvas.getContext('2d');
    if(!ctx){canvas.remove();return;}

    let width=0,height=0,dpr=1,points=[],frameId=0;
    const pointer={x:-1000,y:-1000};

    function resize(){
      width=window.innerWidth;
      height=window.innerHeight;
      dpr=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.round(width*dpr);
      canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);

      const compact=width<680;
      const count=Math.max(compact?16:28,Math.min(compact?34:76,Math.round((width*height)/(compact?22000:16500))));
      points=Array.from({length:count},()=>{
        const angle=Math.random()*Math.PI*2;
        const speed=.10+Math.random()*.22;
        return {
          x:Math.random()*width,
          y:Math.random()*height,
          vx:Math.cos(angle)*speed,
          vy:Math.sin(angle)*speed,
          radius:.45+Math.random()*.85,
          alpha:.22+Math.random()*.35
        };
      });
    }

    function animate(){
      if(document.hidden){frameId=0;return;}
      ctx.clearRect(0,0,width,height);
      const light=document.body.classList.contains('light');
      const pointColor=light?'88,104,237':'164,176,255';
      const lineColor=light?'88,104,237':'123,140,255';
      const maxDistance=width<680?105:132;

      for(let i=0;i<points.length;i++){
        const p=points[i];
        p.x+=p.vx;
        p.y+=p.vy;
        if(p.x<-8)p.x=width+8;
        if(p.x>width+8)p.x=-8;
        if(p.y<-8)p.y=height+8;
        if(p.y>height+8)p.y=-8;

        ctx.beginPath();
        ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);
        ctx.fillStyle=`rgba(${pointColor},${light?p.alpha*.62:p.alpha})`;
        ctx.fill();

        for(let j=i+1;j<points.length;j++){
          const q=points[j];
          const dx=p.x-q.x,dy=p.y-q.y;
          const distance=Math.hypot(dx,dy);
          if(distance<maxDistance){
            const opacity=(1-distance/maxDistance)*(light?.095:.13);
            ctx.beginPath();
            ctx.moveTo(p.x,p.y);
            ctx.lineTo(q.x,q.y);
            ctx.strokeStyle=`rgba(${lineColor},${opacity})`;
            ctx.lineWidth=.8;
            ctx.stroke();
          }
        }

        const mx=p.x-pointer.x,my=p.y-pointer.y;
        const cursorDistance=Math.hypot(mx,my);
        if(cursorDistance<165){
          ctx.beginPath();
          ctx.moveTo(p.x,p.y);
          ctx.lineTo(pointer.x,pointer.y);
          ctx.strokeStyle=`rgba(${lineColor},${(1-cursorDistance/165)*(light?.12:.19)})`;
          ctx.lineWidth=.9;
          ctx.stroke();
        }
      }
      frameId=requestAnimationFrame(animate);
    }

    window.addEventListener('resize',resize,{passive:true});
    window.addEventListener('pointermove',event=>{
      pointer.x=event.clientX;
      pointer.y=event.clientY;
    },{passive:true});
    window.addEventListener('blur',()=>{
      pointer.x=-1000;
      pointer.y=-1000;
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){
        if(frameId) cancelAnimationFrame(frameId);
        frameId=0;
      }else if(!frameId){
        animate();
      }
    });

    resize();
    animate();
  }

  function improveTilt(){
    if(!matchMedia('(pointer:fine)').matches) return;
    $$('.project-card,.spotlight').forEach(card => {
      if(card.dataset.spxTilt) return;
      card.dataset.spxTilt='1';
      card.addEventListener('pointermove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - .5;
        const y = (e.clientY - rect.top) / rect.height - .5;
        card.style.setProperty('--rx', `${(-y*3).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(x*3).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave',()=>{card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg');});
    });
  }

  function setupLivePreview(){
    const dialog = $('#projectDialog');
    const content = $('#dialogContent');
    if(!dialog || !content) return;
    const observer = new MutationObserver(() => {
      if(!dialog.open) return;
      const app = $('a[href*="github.io/"]', content);
      if(!app || $('.snp-preview', content)) return;
      const url = app.href;
      const preview = document.createElement('div');
      preview.className='snp-preview';
      preview.innerHTML=`<div class="snp-preview-head"><span>LIVE PREVIEW</span><strong>interactive</strong></div><iframe class="snp-preview-frame" loading="lazy" referrerpolicy="no-referrer" title="Live project preview"></iframe>`;
      content.insertBefore(preview, $('.contact-actions', content));
      $('.snp-preview-frame', preview).src = url;
      $('.snp-preview-frame', preview).addEventListener('error',()=>{
        preview.innerHTML='<div class="snp-preview-note">This app does not allow embedded previews. Use <b>Open live app</b> to open it directly.</div>';
      });
    });
    observer.observe(content,{childList:true,subtree:true});
  }

  function openWorkspace(){
    let overlay = $('#snpWorkspace');
    if(!overlay){
      overlay = document.createElement('div');
      overlay.id='snpWorkspace';
      overlay.className='snp-focus-overlay';
      overlay.innerHTML=`<div class="snp-focus-panel" role="dialog" aria-modal="true" aria-label="snp workspace"><aside class="snp-focus-side"><h3>snp</h3><nav class="snp-focus-nav"><button data-target="all" class="active">All projects</button><button data-target="Tools">Tools</button><button data-target="Education">Education</button><button data-target="Websites">Websites</button><button data-target="Apps">Apps</button><button data-target="Experiments">Experiments</button><button data-target="Games">Games</button></nav></aside><section class="snp-focus-main"><div class="snp-focus-top"><span>DEVELOPER WORKSPACE · ${owner}</span><button class="snp-focus-close" id="snpWorkspaceClose">Close Esc</button></div><div class="snp-focus-projects" id="snpWorkspaceProjects"></div></section></div>`;
      document.body.appendChild(overlay);
      $('#snpWorkspaceClose').onclick=()=>overlay.classList.remove('open');
      $$('.snp-focus-nav button',overlay).forEach(btn=>btn.onclick=()=>{ $$('.snp-focus-nav button',overlay).forEach(b=>b.classList.remove('active'));btn.classList.add('active');renderWorkspace(btn.dataset.target); });
      document.addEventListener('keydown',e=>{if(e.key==='Escape')overlay.classList.remove('open')});
    }
    renderWorkspace('all');
    overlay.classList.add('open');
  }

  function renderWorkspace(category){
    const holder = $('#snpWorkspaceProjects');
    if(!holder) return;
    const list = category==='all' ? repos : repos.filter(r=>r[1]===category);
    holder.innerHTML = list.map(r=>`<article class="snp-focus-project"><h4>${escapeHtml(r[0])}</h4><p>${escapeHtml(r[1])} · GitHub project</p><div class="snp-focus-project-actions"><a class="small-btn" href="${repoUrl(r[0])}" target="_blank" rel="noreferrer">Repository ↗</a>${r[2]?`<a class="small-btn live-btn" href="${r[2]}" target="_blank" rel="noreferrer">Open app ↗</a>`:''}</div></article>`).join('');
  }

  function setupShortcut(){
    document.addEventListener('keydown',e=>{
      if(e.key==='`' && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){ e.preventDefault(); openWorkspace(); }
    });
  }

  function init(){
    addPulseSection();
    setupParticleBackground();
    setupCursor();
    improveTilt();
    setupLivePreview();
    setupShortcut();
    const mo = new MutationObserver(()=>improveTilt());
    const grid = $('#projectGrid');
    if(grid) mo.observe(grid,{childList:true});
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
