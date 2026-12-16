// 교회 일정 달력 — events.json을 읽어 월별 달력, 선택한 날의 일정, 다가오는 일정을 보여 줍니다.
// 2026년 11월 이전과 지난 달은 보이지 않고, 오늘 이전 날짜는 흐리게 표시합니다.
(function(){
  var box = document.getElementById('churchCal');
  if (!box || !window.fetch) return;
  // 영어 페이지(<html lang="en">)에서는 영어로 보여 줍니다. 일정 이름은 events.json의 title_en·note_en을 씁니다.
  var EN = document.documentElement.lang === 'en';
  var WD = EN ? ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] : ['일','월','화','수','목','금','토'];
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function md(d){ return EN ? MON[d.getMonth()]+' '+d.getDate() : (d.getMonth()+1)+'월 '+d.getDate()+'일'; }
  function tx(ko, en){ return EN ? en : ko; }
  var today = new Date(); today.setHours(0,0,0,0);
  var FIRST = new Date(2026, 10, 1);                       // 2026년 11월부터 공개
  var thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  var MIN = thisMonth > FIRST ? thisMonth : FIRST;           // 지난 달로는 넘어가지 않음
  var view = new Date(MIN);
  var sel = today < FIRST ? new Date(FIRST) : new Date(today);
  var data = { weekly: [], monthly: [], events: [], skip: [] };

  function key(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function parse(s){ var p = s.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
  function esc(s){ return String(s||'').replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function label(e){ return e.time ? esc(e.time) : (e.kind==='season' ? tx('절기','Season') : (e.last ? tx('마감','Closes') : (e.range ? tx('기간','Period') : (e.weekly ? tx('미정','TBA') : tx('종일','All day'))))); }
  // 오늘 진행 중인 신청·기간 일정 (달력 위 안내 띠)
  function ongoing(){
    return (data.events||[]).filter(function(e){ return e.end && (e.pin || (e.kind||'special') === 'special') && parse(e.date) <= today && parse(e.end) >= today; })
      .sort(function(x,y){ return parse(x.end) - parse(y.end); });
  }
  function cls(e){ return (e.special?'is-special':'') + (e.kind==='season'?' is-season':''); }

  function on(d){
    var k = key(d), list = [], replaced = [], skip = (data.skip||[]).indexOf(k) > -1;
    (data.events||[]).forEach(function(e){
      if (e.pin) return;                                     // pin: 달력 위 띠로만 보여 줌
      var a = parse(e.date), b = e.end ? parse(e.end) : a;
      if (d >= a && d <= b) {
        if (e.replace) replaced.push(e.replace);
        list.push({ time: e.time||'', title: e.title, note: e.note||'', kind: e.kind||'special', span: e.end && (e.kind||'special') !== 'special' && +a !== +b ? { start: +d === +a, end: +d === +b, id: e.date+e.title } : null, range: !!e.end && (e.kind||'special') === 'special', last: !!e.end && (e.kind||'special') === 'special' && +d === +b, special: !e.replace && (e.kind||'special') === 'special' });
      }
    });
    if (!skip) {
      (data.monthly||[]).forEach(function(m){
        if (d.getDay() === m.day && Math.ceil(d.getDate()/7) === m.nth) list.push({ time: m.time||'', title: m.title, note: m.note||'', kind: m.kind||'special', special: true });
      });
      (data.weekly||[]).forEach(function(w){
        if (d.getDay() === w.day && replaced.indexOf(w.title) < 0) list.push({ time: w.time||'', title: w.title, note: w.note||'', kind: w.kind||'', weekly: true });
      });
    }
    list.sort(function(x,y){ var a = x.kind==='season'?'':(x.time||'00:00'), b = y.kind==='season'?'':(y.time||'00:00'); return a < b ? -1 : a > b ? 1 : 0; });
    return list;
  }

  // 오늘부터 다가오는 특별 일정·절기·변경 일정 (매주 반복 일정은 제외)
  function upcoming(n){
    var from = today < FIRST ? FIRST : today;
    return (data.events||[]).map(function(e){
      var a = parse(e.date), b = e.end ? parse(e.end) : a;
      return { e: e, a: a, b: b, show: a < from ? from : a };
    }).filter(function(x){ return x.b >= from && !x.e.pin && !(x.e.end && (x.e.kind||'special') === 'special' && x.a <= today); })
      .sort(function(x,y){ return x.show - y.show || ((x.e.time||'') < (y.e.time||'') ? -1 : 1); })
      .slice(0, n);
  }

  function render(){
    var y = view.getFullYear(), m = view.getMonth();
    var first = new Date(y, m, 1), days = new Date(y, m+1, 0).getDate();
    var atMin = +view <= +MIN;
    var h = ongoing().map(function(e){
      var b = parse(e.end), left = Math.round((b - today) / 864e5);
      return '<p class="cal-band"><span class="cal-band-tag">'+(/신청|sign/i.test(e.title)?tx('신청 중','Open'):tx('진행 중','Ongoing'))+'</span>'
        + '<b>'+esc(e.title)+'</b><span class="cal-band-when">'+tx(md(b)+'까지','until '+md(b))+' <em>'+(left===0?tx('오늘 마감','Closes today'):'D-'+left)+'</em></span>'
        + (e.note?'<small>'+esc(e.note)+'</small>':'')
        + (e.link?'<a class="cal-band-btn" href="'+esc(e.link)+'"'+(/^https?:/.test(e.link)?' target="_blank" rel="noopener"':'')+'>'+esc(e.linkText||tx('신청서 작성','Sign up'))+'</a>':'')+'</p>';
    }).join('');
    h += '<div class="cal-head"><button type="button" class="cal-nav" data-go="-1" aria-label="'+tx('이전 달','Previous month')+'"'+(atMin?' disabled':'')+'>‹</button>'
      + '<strong class="cal-month">'+(EN?MON[m]+' '+y:y+'년 '+(m+1)+'월')+'</strong>'
      + '<button type="button" class="cal-nav" data-go="1" aria-label="'+tx('다음 달','Next month')+'">›</button>'
      + '<button type="button" class="cal-today" data-today>'+tx('오늘','Today')+'</button></div>';
    h += '<div class="cal-grid" role="grid"><div class="cal-row cal-wd" role="row">'
      + WD.map(function(w,i){ return '<span role="columnheader"'+(i===0?' class="sun"':'')+'>'+w+'</span>'; }).join('') + '</div><div class="cal-row" role="row">';
    for (var i = 0; i < first.getDay(); i++) h += '<span class="cal-empty"></span>';
    for (var d = 1; d <= days; d++){
      var dt = new Date(y, m, d), past = dt < today, ev = past ? [] : on(dt);
      var c = 'cal-day' + (dt.getDay()===0?' sun':'') + (+dt===+today?' today':'') + (+dt===+sel?' sel':'') + (past?' past':'');
      h += '<button type="button" class="'+c+'" data-d="'+key(dt)+'"'+(past?' disabled aria-label="'+md(dt)+tx(' (지난 날)',' (past)')+'"':' aria-label="'+md(dt)+tx(' 일정 '+ev.length+'개',' · '+ev.length+' events')+'"')+(+dt===+sel?' aria-pressed="true"':'')+'>'
        + '<span class="n">'+d+'</span><span class="cal-dots">'
        + ev.filter(function(e){ return (!e.range || e.last) && !e.span; }).map(function(e){ return e.special?'special':e.kind; }).filter(function(k,i,a){ return a.indexOf(k)===i; }).slice(0,4).map(function(k){ return '<i class="k-'+k+'"></i>'; }).join('') + '</span></button>';
      var bars = ev.filter(function(e){ return e.span; }).map(function(e, i){
        var wd = dt.getDay(), c = 'cal-bar k-' + e.kind + (e.span.start || wd === 0 || d === 1 ? ' s' : '') + (e.span.end || wd === 6 || d === days ? ' e' : '');
        return '<span class="'+c+'" style="--i:'+i+'" title="'+esc(e.title)+'"></span>';
      }).join('');
      if (bars) h = h.replace(/<\/button>$/, bars + '</button>');
      if (ev.some(function(e){ return e.last; })) h = h.replace(/<\/button>$/, '<span class="cal-tag">'+tx('마감','Closes')+'</span></button>');
      if ((first.getDay()+d) % 7 === 0 && d < days) h += '</div><div class="cal-row" role="row">';
    }
    h += '</div></div>';

    var list = on(sel);
    h += '<div class="cal-side"><div class="cal-list" aria-live="polite"><p class="cal-sel">'+(+sel===+today?tx('오늘 · ','Today · '):'')+md(sel)+' ('+WD[sel.getDay()]+')</p>';
    h += list.length ? '<ul>'+list.map(function(e){
        return '<li class="'+cls(e)+'"><b>'+label(e)+'</b><span>'+esc(e.title)+(e.note?'<small>'+esc(e.note)+'</small>':'')+'</span></li>';
      }).join('')+'</ul>' : '<p class="cal-none">'+tx('예정된 일정이 없습니다.','No events scheduled.')+'</p>';
    h += '</div>';

    var up = upcoming(3);
    if (up.length) {
      h += '<div class="cal-up"><p class="cal-sel">'+tx('다가오는 일정','Coming up')+'</p><ul>' + up.map(function(x){
        var e = x.e, ds = x.a < x.show ? '~'+(x.b.getMonth()+1)+'.'+x.b.getDate() : (x.a.getMonth()+1)+'.'+x.a.getDate()+(e.end && +x.b !== +x.a ? '~'+(x.b.getMonth()===x.a.getMonth()?'':(x.b.getMonth()+1)+'.')+x.b.getDate() : ' ('+WD[x.a.getDay()]+')');
        var item = { kind: e.kind||'special', special: !e.replace && (e.kind||'special') === 'special' };
        return '<li class="'+cls(item)+'"><button type="button" class="cal-up-btn" data-jump="'+key(x.show)+'"><b>'+ds+'</b><span>'+esc(e.title)
          + '<small>'+[e.time||'', e.note||''].filter(Boolean).map(esc).join(' · ')+'</small></span></button></li>';
      }).join('') + '</ul></div>';
    }
    h += '</div>';
    box.innerHTML = h;
  }

  box.addEventListener('click', function(e){
    var t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.dataset.go) {
      var v = new Date(view.getFullYear(), view.getMonth() + (+t.dataset.go), 1);
      if (v < MIN) return;
      view = v; render();
    }
    else if (t.hasAttribute('data-today')) { view = new Date(MIN); sel = today < FIRST ? new Date(FIRST) : new Date(today); render(); }
    else if (t.dataset.jump) { sel = parse(t.dataset.jump); view = new Date(sel.getFullYear(), sel.getMonth(), 1); render(); }
    else if (t.dataset.d) { sel = parse(t.dataset.d); render(); }
  });

  // 브릿지 사이트처럼 다른 곳에서 쓸 때: data-src(일정 파일 주소), data-only="ministry"(브릿지 사역 관련만)
  var ONLY = box.getAttribute('data-only'), RX = /북향민|탈북민|반찬|아웃리치|브릿지|호스팅|게더링|NK|드림빌더/;
  function keep(x){ return x.kind === 'ministry' || RX.test(x.title || ''); }
  fetch(box.getAttribute('data-src') || 'events.json', { cache: 'no-cache' }).then(function(r){ return r.json(); })
    .then(function(d){
      if (ONLY === 'ministry') ['events','weekly','monthly'].forEach(function(k){ d[k] = (d[k] || []).filter(keep); });
      if (EN) ['events','weekly','monthly'].forEach(function(k){ (d[k] || []).forEach(function(e){ if (e.title_en) e.title = e.title_en; if (e.note_en !== undefined) e.note = e.note_en; if (e.replace_en) e.replace = e.replace_en; }); });
      data = d; render(); })
    .catch(function(){ box.innerHTML = '<p class="cal-none">'+tx('일정을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.','Could not load the schedule. Please try again shortly.')+'</p>'; });
})();
