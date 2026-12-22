/* 접속 국가에 따른 언어 자동 전환 (2026-12-22) — 교회·브릿지 두 사이트가 함께 씁니다.
   한국 IP → 한국어 페이지, 해외 IP → 같은 내용의 영어 페이지(en*.html).
   - KO | EN 버튼을 직접 누르면 그 선택이 우선(1년 기억, 두 사이트 공통 쿠키 hana_lang)
   - 국가는 12시간 기억(쿠키 hana_cc). 확인이 안 되면 열린 페이지를 그대로 보여 줌
   - 검색 로봇은 옮기지 않음(해외에서 오는 구글 로봇이 한국어 페이지를 못 읽게 되는 일 방지) */
(function(){
  var root=document.documentElement, here=root.lang==='en'?'en':'ko';
  function get(k){var m=document.cookie.match(new RegExp('(?:^|; )'+k+'=([^;]*)')); return m?m[1]:'';}
  function set(k,v,sec){
    document.cookie=k+'='+v+'; path=/; max-age='+sec+'; SameSite=Lax'
      +(/(^|\.)godswillhana\.org$/.test(location.hostname)?'; domain=godswillhana.org':'')
      +(location.protocol==='https:'?'; Secure':'');
  }
  // 직접 고른 언어 기억
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('.lang-sw a, a[hreflang]');
    if(a&&(a.lang==='ko'||a.lang==='en')) set('hana_lang',a.lang,31536000);
  },true);

  if(/bot\b|crawl|spider|slurp|yeti|daum(oa)?\/|kakaotalk-scrap|facebookexternalhit|lighthouse/i.test(navigator.userAgent)) return;

  function go(want){
    if(want===here) return false;
    var p=location.pathname, dir=p.slice(0,p.lastIndexOf('/')+1), f=p.slice(dir.length).replace(/\.html$/,'')||'index', to;
    if(want==='en'){ if(/^en(-|$)/.test(f)) return false; to=f==='index'?'en':'en-'+f; }
    else { if(!/^en(-|$)/.test(f)) return false; to=f==='en'?'index':f.slice(3); }
    location.replace(dir+to+'.html'+location.search+location.hash);
    return true;
  }
  var pick=get('hana_lang'), cc=get('hana_cc');
  if(pick==='ko'||pick==='en'){ go(pick); return; }
  if(cc){ go(cc==='KR'?'ko':'en'); return; }
  if(!window.fetch) return;

  // 시간대로 보아 언어가 바뀔 것 같으면 확인되는 동안(최대 1.5초) 화면을 잠깐 비워 깜빡임을 줄임
  var tz=''; try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  var hid=(tz==='Asia/Seoul'?'ko':'en')!==here, late=false;
  function show(){ if(hid){hid=false; root.style.visibility='';} }
  if(hid){ root.style.visibility='hidden'; setTimeout(show,1500); }
  setTimeout(function(){late=true},4000);   // 이미 읽고 있으면 옮기지 않고 다음 페이지부터 적용

  function ask(u){
    return fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.json()}).then(function(d){
      if(!/^[A-Z]{2}$/.test(d&&d.country||'')) throw 0;
      return d.country;
    });
  }
  ask('https://get.geojs.io/v1/ip/country.json').catch(function(){return ask('https://api.country.is/')}).then(function(c){
    set('hana_cc',c,43200);
    if(get('hana_lang')||late||!go(c==='KR'?'ko':'en')) show();
  }).catch(show);
})();
