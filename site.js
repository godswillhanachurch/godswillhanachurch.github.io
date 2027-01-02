document.querySelectorAll('a[href$="#life"]').forEach(function(a){a.addEventListener('click',function(){document.querySelectorAll('.faq-item[open]').forEach(function(d){d.open=false})})});


(function(){
  var v=document.getElementById('bulletinViewer'); if(!v) return;
  var imgs=v.querySelectorAll('.bv-stage img'), tabs=v.querySelectorAll('.bv-tabs button'), last=null, cur=0;
  function show(n){cur=n;imgs.forEach(function(im,k){im.classList.toggle('on',k===n)});tabs.forEach(function(t,k){t.classList.toggle('on',k===n);t.setAttribute('aria-selected',k===n)})}
  // 최근 4주 주보만 보관합니다. 새 주보는 맨 위에 추가하고 가장 오래된 것은 지웁니다.
  var B={
    '455':['2027년 1월 3일','제10권 1호'],
    '454':['2026년 12월 27일','제9권 52호'],
    '453':['2026년 12월 20일','제9권 51호'],
    '452':['2026년 12월 13일','제9권 50호']
  };
  var title=document.getElementById('bvTitle');
  function load(n){var b=B[n]; if(!b) return;
    imgs[0].src='bulletin-'+n+'-1.jpg?v=3'; imgs[1].src='bulletin-'+n+'-2.jpg?v=3';
    if(document.documentElement.lang==='en'){var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],d=b[0].match(/(\d+)년 (\d+)월 (\d+)일/),v=b[1].match(/(\d+)권 (\d+)호/);
      title.innerHTML='Bulletin · '+(d?M[d[2]-1]+' '+d[3]+', '+d[1]:b[0])+' <span>'+(v?'Vol. '+v[1]+' No. '+v[2]:b[1])+' (No. '+n+')</span>';return;}
    title.innerHTML=b[0]+' 주보 <span>'+b[1]+' (통권 '+n+'호)</span>';}
  function open(e){e.preventDefault();last=document.activeElement;load(this.getAttribute('data-b')||'450');show(0);v.hidden=false;document.body.style.overflow='hidden';document.getElementById('bvClose').focus()}
  function close(){v.hidden=true;document.body.style.overflow='';if(last)last.focus()}
  document.querySelectorAll('.open-bulletin').forEach(function(a){a.addEventListener('click',open)});
  tabs.forEach(function(t,k){t.onclick=function(){show(k)}});
  imgs.forEach(function(im){im.onclick=function(){show((cur+1)%imgs.length)}});
  document.getElementById('bvClose').onclick=close;
  v.addEventListener('click',function(e){if(e.target===v||e.target.classList.contains('bv-stage'))close()});
  document.addEventListener('keydown',function(e){if(v.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(1);if(e.key==='ArrowLeft')show(0)});
})();

(function(){
  var slides=[].slice.call(document.querySelectorAll('.slide')), dots=[].slice.call(document.querySelectorAll('#dots button:not(.pause)'));
  var i=0, timer=null, playing=!matchMedia('(prefers-reduced-motion: reduce)').matches, pause=document.getElementById('pause');
  if(slides.length&&pause){
  function show(n){i=(n+slides.length)%slides.length;slides.forEach(function(s,k){s.classList.toggle('on',k===i)});dots.forEach(function(d,k){d.classList.toggle('on',k===i)})}
  function start(){stop();if(playing)timer=setInterval(function(){show(i+1)},6000)}
  function stop(){if(timer)clearInterval(timer);timer=null}
  document.getElementById('prev').onclick=function(){show(i-1);start()};
  document.getElementById('next').onclick=function(){show(i+1);start()};
  dots.forEach(function(d,k){d.onclick=function(){show(k);start()}});
  function label(){pause.textContent=playing?'❚❚':'▶';pause.setAttribute('aria-label',document.documentElement.lang==='en'?(playing?'Pause slideshow':'Play slideshow'):(playing?'자동 넘김 멈춤':'자동 넘김 시작'))}
  pause.onclick=function(){playing=!playing;label();start()};
  show(0);label();start();
  }
  var side=document.getElementById('side'), t=document.getElementById('sideToggle');
  var EN=document.documentElement.lang==='en', TM=EN?'Menu':'메뉴', TC=EN?'Close':'닫기';
  t.onclick=function(){var o=side.classList.toggle('open');t.setAttribute('aria-expanded',o);t.textContent=o?TC:TM};
  document.querySelectorAll('.side-nav a').forEach(function(a){a.addEventListener('click',function(){side.classList.remove('open');t.setAttribute('aria-expanded','false');t.textContent=TM})});
})();
document.querySelectorAll('.copy').forEach(function(b){
  b.addEventListener('click',function(){
    var el=document.getElementById(b.dataset.copy), t=el.textContent;
    function done(){var d=document.createElement('div');d.className='toast';d.textContent=document.documentElement.lang==='en'?'Account number copied':'계좌번호를 복사했습니다';document.body.appendChild(d);setTimeout(function(){d.remove()},1600)}
    function sel(){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r)}
    try{navigator.clipboard.writeText(t).then(done,sel)}catch(e){sel()}
  });
});

document.querySelectorAll('.m-tags').forEach(function(ul){
  var box=ul.nextElementSibling;
  ul.addEventListener('click',function(e){
    var b=e.target.closest('.m-tag'); if(!b) return;
    ul.querySelectorAll('.m-tag').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
    box.textContent=b.getAttribute('data-d');
  });
});

(function(){
  var side=document.getElementById('side'); if(!side) return;
  var on=false;
  function chk(){var y=on?scrollY>12:scrollY>64; if(y!==on){on=y;side.classList.toggle('shrink',y)}} // 흔들림 방지: 줄어들 때와 커질 때 기준을 다르게
  addEventListener('scroll',chk,{passive:true}); chk();
})();

(function(){
  var v=document.getElementById('albumViewer'); if(!v) return;
  var img=document.getElementById('lbImg'), cap=document.getElementById('lbCap'), cnt=document.getElementById('lbCount'),
      ttl=document.getElementById('lbTitle'), prev=document.getElementById('lbPrev'), next=document.getElementById('lbNext');
  var list=[], cur=0, last=null;
  var vid=document.getElementById('lbVid'), mp4=document.getElementById('lbMp4');
  function stopMedia(){vid.hidden=true; vid.removeAttribute('src'); mp4.pause(); mp4.hidden=true; mp4.removeAttribute('src'); mp4.removeAttribute('poster'); mp4.load();}
  function show(n){cur=n; var p=list[n]; stopMedia(); img.hidden=true;
    if(p.embed){vid.hidden=false; vid.src=p.embed;}
    else if(p.video){mp4.hidden=false; if(p.poster) mp4.poster=p.poster; mp4.src=p.video; mp4.setAttribute('aria-label',p.cap||(document.documentElement.lang==='en'?'Video':'영상'));}
    else{img.hidden=false; img.src=p.src; img.alt=p.cap||'';} cap.textContent=p.cap||'';
    cnt.textContent=(n+1)+' / '+list.length; prev.disabled=n===0; next.disabled=n===list.length-1;
    prev.hidden=next.hidden=list.length<2;}
  function open(b){try{list=JSON.parse(b.getAttribute('data-photos'))}catch(e){return}
    last=b; ttl.textContent=b.getAttribute('data-title'); var more=v.querySelector('.lb-more'); if(more) more.hidden=b.classList.contains('past-open'); show(0); v.hidden=false; document.body.style.overflow='hidden'; document.getElementById('lbClose').focus();}
  function close(){v.hidden=true; stopMedia(); document.body.style.overflow=''; if(last) last.focus();}
  document.querySelectorAll('.album-card,.past-open').forEach(function(b){b.addEventListener('click',function(){open(b)})});
  prev.onclick=function(){if(cur>0)show(cur-1)}; next.onclick=function(){if(cur<list.length-1)show(cur+1)};
  img.onclick=function(){if(cur<list.length-1)show(cur+1)};
  document.getElementById('lbClose').onclick=close;
  v.addEventListener('click',function(e){if(e.target===v||e.target.classList.contains('lb-stage'))close()});
  document.addEventListener('keydown',function(e){if(v.hidden)return; if(e.key==='Escape')close();
    if(e.key==='ArrowRight'&&cur<list.length-1)show(cur+1); if(e.key==='ArrowLeft'&&cur>0)show(cur-1)});
  var sx=null; v.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  v.addEventListener('touchend',function(e){if(sx===null)return; var dx=e.changedTouches[0].clientX-sx; sx=null;
    if(dx<-40&&cur<list.length-1)show(cur+1); if(dx>40&&cur>0)show(cur-1)});
})();

/* 은은한 움직임: 화면에 들어오는 요소를 부드럽게 보여줌 */
(function(){
  if(!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel=['.sec-head','.news-head','.latest','.worship-times','.vision-in','.creed','.about-grid > *','.spirit-item',
    '.feature','.news-side','.care-cta','.album-head','.album-grid > li','.mission-col','.ph-strip > *','.reg','.faq-head','.faq-title','.faq-list',
    '.explore-grid > li','#offering .box','.en-box','.en-hero .wrap > *'];
  var els=[].slice.call(document.querySelectorAll(sel.join(',')));
  var vh=innerHeight;
  els.forEach(function(el){
    var parent=el.parentElement, sib=[].slice.call(parent.children).indexOf(el);
    el.classList.add('rv');
    if(/grid|strip/.test(parent.className)) el.classList.add('d'+Math.min(sib,3));
    if(el.getBoundingClientRect().top<vh) el.classList.add('in');   /* 처음 화면에 보이는 건 바로 */
  });
  document.documentElement.classList.add('motion');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(el){if(!el.classList.contains('in')) io.observe(el)});
})();

// 홈 화면 앱(PWA): 오프라인일 때도 열리도록 서비스 워커 등록
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function(){ navigator.serviceWorker.register('/sw.js').catch(function(){}); });
}

// 방문자 통계(GoatCounter): 바닥글에 누적 방문 수 표시
(function(){
  var el = document.querySelector('[data-visits]');
  if (!el || !window.fetch) return;
  fetch('https://godswillhanachurch.goatcounter.com/counter/TOTAL.json')
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(d){ if (d && d.count) { el.textContent = d.count; el.closest('.visits').hidden = false; } })
    .catch(function(){});
})();

/* 교회이야기 대표 소식: 배너처럼 넘겨 보기 */
(function(){
  document.querySelectorAll('.fs').forEach(function(box){
    var sl=[].slice.call(box.querySelectorAll('.fs-slide')), dots=[].slice.call(box.querySelectorAll('.fs-dots button')), i=0, t=null;
    if(sl.length<2) return;
    function show(n){i=(n+sl.length)%sl.length; sl.forEach(function(s,k){s.classList.toggle('on',k===i); if(k===i) s.removeAttribute('inert'); else s.setAttribute('inert','')}); dots.forEach(function(d,k){d.classList.toggle('on',k===i); d.setAttribute('aria-current',k===i?'true':'false')})}
    function play(){stop(); if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!matchMedia('(max-width:900px)').matches) t=setInterval(function(){show(i+1)},7000)}
    function stop(){if(t){clearInterval(t); t=null}}
    box.querySelector('.fs-prev').onclick=function(){show(i-1); play()};
    box.querySelector('.fs-next').onclick=function(){show(i+1); play()};
    dots.forEach(function(d,k){d.onclick=function(){show(k); play()}});
    box.addEventListener('mouseenter',stop); box.addEventListener('mouseleave',play);
    box.addEventListener('focusin',stop);
    var sx=null; box.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
    box.addEventListener('touchend',function(e){if(sx===null)return; var dx=e.changedTouches[0].clientX-sx; sx=null; if(Math.abs(dx)>40){show(dx<0?i+1:i-1); play()}});
    var h=location.hash&&box.querySelector(location.hash); var start=0; sl.forEach(function(s,k){if(s===h) start=k});
    show(start); play();
  });
})();

/* 홈 1분 메시지 제목을 한 줄로: 칸에 넘치면 글자를 줄입니다 */
(function(){
  var t=document.querySelector('.thumb-short strong'); if(!t) return;
  function fit(){
    t.style.removeProperty('font-size');
    var fs=parseFloat(getComputedStyle(t).fontSize), n=0;
    while(t.scrollWidth>t.clientWidth+1 && fs>11 && n++<40){fs-=.5; t.style.setProperty('font-size',fs+'px','important');}
  }
  fit(); addEventListener('resize',fit);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
})();

/* 휴대폰 홈: 설교·1분 메시지 제목을 버튼 옆 한 줄에 맞춰 글자 크기 조절 */
(function(){
  var ts=document.querySelectorAll('#notice .latest-title'); if(!ts.length) return;
  function fit(){
    ts.forEach(function(t){
      t.style.removeProperty('font-size');
      if(innerWidth>760) return;
      var fs=parseFloat(getComputedStyle(t).fontSize), n=0;
      t.classList.remove('is-wrap');
      while(t.scrollWidth>t.clientWidth+1 && fs>12 && n++<40){fs-=.5; t.style.setProperty('font-size',fs+'px','important');}
      if(t.scrollWidth>t.clientWidth+1){t.classList.add('is-wrap'); t.style.setProperty('font-size','14px','important');}
    });
  }
  fit(); addEventListener('resize',fit);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fit);
})();

/* 행사 앨범(화보형): 카드마다 사진이 천천히 하나씩 바뀝니다 (2026-11-17) */
(function(){
  var g=document.querySelector('.album-mag'); if(!g) return;
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(g.querySelectorAll('.album-card'),function(c,ci){
    var box=c.querySelector('.album-img'), first=box&&box.querySelector('img'), meta=c.querySelector('.album-meta'), n=c.querySelector('.album-count');
    if(!box||!first) return;
    if(meta){ if(n){var s=document.createElement('small'); s.textContent=n.textContent; meta.appendChild(s)} box.appendChild(meta); }
    var list=[]; try{list=(JSON.parse(c.getAttribute('data-photos'))||[]).map(function(x){return x.src||x.poster}).filter(Boolean)}catch(e){}
    var cover=first.getAttribute('src'); list=[cover].concat(list.filter(function(u){return u.split('?')[0]!==cover.split('?')[0]}));
    if(list.length<2||still) return;
    first.classList.add('on');
    var back=first.cloneNode(false); back.removeAttribute('loading'); back.classList.remove('on'); box.insertBefore(back,first.nextSibling);
    var cur=first, nxt=back, i=0, seen=false, timer=null;
    function step(){
      i=(i+1)%list.length; var pre=new Image();
      pre.onload=function(){ nxt.src=list[i]; nxt.classList.add('on'); cur.classList.remove('on'); var t=cur; cur=nxt; nxt=t; };
      pre.src=list[i];
    }
    function start(){ if(!timer) timer=setTimeout(function run(){ step(); timer=setTimeout(run,4200); },1800+ci*1050); }
    function stop(){ clearTimeout(timer); timer=null; }
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ es[0].isIntersecting?start():stop(); },{threshold:.25}).observe(c); else start();
    document.addEventListener('visibilitychange',function(){ if(document.hidden) stop(); });
  });
})();

/* 문의하기: 모든 페이지 오른쪽 아래 떠 있는 버튼 + 휴대폰 아래 바로가기 줄 + data-ask 버튼 (2026-12-05) */
(function(){
  if(document.querySelector('link[href*="nbm.css"]')) return;          // 브릿지 사이트 제외
  var FORM='https://forms.gle/RAD48kLWuuGoFtns7';                    // 문의 구글폼
  var I={
    q:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/><path d="M9.6 8.2a2.4 2.4 0 1 1 3.4 2.2c-.6.3-1 .8-1 1.4M12 13.6h.01"/></svg>',
    faq:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.4a2.4 2.4 0 1 1 3.3 2.2c-.6.3-1 .8-1 1.4M12 16h.01"/></svg>',
    mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    pray:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.5C19 15.6 12 20 12 20z"/></svg>',
    map:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>'
  };
  var EN=document.documentElement.lang==='en', L=function(k,e){return EN?e:k};
  var inSite=EN?(/\/en\.html$/.test(location.pathname)?'':'en.html'):(/\/(index\.html)?$/.test(location.pathname)?'':'index.html');
  var wrap=document.createElement('div'); wrap.className='ask';
  wrap.innerHTML='<button type="button" class="ask-fab" aria-expanded="false" aria-controls="askPanel">'+I.q+'<span>'+L('문의하기','Contact')+'</span></button>'
   +'<div class="ask-panel" id="askPanel" role="dialog" aria-label="'+L('문의하기','Contact us')+'" hidden>'
   +'<div class="ask-top"><b>'+L('무엇이 궁금하신가요?','How can we help?')+'</b><button type="button" class="ask-x" aria-label="'+L('닫기','Close')+'">×</button></div>'
   +'<p class="ask-lead">'+L('편하게 물어보세요. 확인하는 대로 답해 드리겠습니다.','Feel free to ask. We will reply as soon as we can.')+'</p>'
   +'<ul class="ask-list">'
   +'<li><a href="'+L('welcome.html','en-welcome.html')+'#faq">'+I.faq+'<span><b>'+L('자주 묻는 질문','FAQ')+'</b><small>'+L('예배·주차·등록 등 먼저 확인해 보세요','Worship, parking, registration and more')+'</small></span></a></li>'
   +'<li><a href="'+FORM+'" target="_blank" rel="noopener">'+I.mail+'<span><b>'+L('문의하기','Ask a question')+'</b><small>'+L('궁금한 점을 남겨 주세요','Leave us your question (form in Korean)')+'</small></span></a></li>'
   +'<li><a href="https://forms.gle/axMa5vcBnpzwUkuK8" target="_blank" rel="noopener">'+I.pray+'<span><b>'+L('기도·심방 요청','Prayer or visit request')+'</b><small>'+L('언제든 신청해 주세요','Anytime (form in Korean)')+'</small></span></a></li>'
   +'<li><a href="'+inSite+'#visit">'+I.map+'<span><b>'+L('오시는 길 · 주차','Directions · Parking')+'</b><small>'+L('신항동로 226 · 상가 2층','226 Sinhangdong-ro · 2F')+'</small></span></a></li>'
   +'</ul></div>';
  document.body.appendChild(wrap);
  var fab=wrap.querySelector('.ask-fab'), panel=wrap.querySelector('.ask-panel');
  function open(o){ panel.hidden=!o; wrap.classList.toggle('open',o); fab.setAttribute('aria-expanded',o); if(o) panel.querySelector('a').focus({preventScroll:true}); }
  fab.addEventListener('click',function(){ open(panel.hidden); });
  wrap.querySelector('.ask-x').addEventListener('click',function(){ open(false); fab.focus(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!panel.hidden){ open(false); fab.focus(); } });
  document.addEventListener('click',function(e){ if(!panel.hidden&&!wrap.contains(e.target)&&!e.target.closest('[data-ask]')) open(false); });
  panel.addEventListener('click',function(e){ if(e.target.closest('a')) open(false); });
  // 휴대폰 아래 바로가기 줄에 '문의하기' 추가
  var q=document.querySelector('nav.quick');
  if(q && !q.querySelector('[data-ask]')){ var b=document.createElement('button'); b.type='button'; b.setAttribute('data-ask',''); b.textContent=L('문의하기','Contact'); q.appendChild(b); q.classList.add('quick-3'); }
  document.addEventListener('click',function(e){ var t=e.target.closest('[data-ask]'); if(t){ e.preventDefault(); open(true); } });
})();
