(function(){
  var sel={};
  function fmt(n){return n.toFixed(2).replace('.',',');}
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function render(){
    var keys=Object.keys(sel),n=keys.length,total=1;
    keys.forEach(function(k){total*=sel[k].o;});
    document.querySelectorAll('.bh-slip').forEach(function(s){
      var items=s.querySelector('.bh-slip_items'),empty=s.querySelector('.bh-slip_empty'),foot=s.querySelector('.bh-slip_foot'),types=s.querySelector('.bh-slip_types');
      items.innerHTML=keys.map(function(k){var x=sel[k],p=x.mk.split(': '),mk=p.length>1?p.shift():'',pick=p.join(': ');
        return '<div class="bh-slip_item"><div class="bh-slip_ev"><img src="img/sport/'+x.sp+'.svg" alt=""><span class="t">'+esc(x.h)+'</span>'+(x.a?(x.sc?'<span class="sc">'+x.sc[0]+' : '+x.sc[1]+'</span>':'<span class="vs">–</span>')+'<span class="t">'+esc(x.a)+'</span>':'')+(x.live?'<span class="lv" title="На живо"><svg class="bh-play" viewBox="0 0 50 50" aria-hidden="true"><path fill="currentColor" d="M19.51 4.57Q19.84 3 20.99 4.11L40.54 22.87Q41.7 23.97 40.41 24.93L11.99 46.05Q10.7 47 11.03 45.43Z"/></svg></span>':'')+'<button type="button" data-rm="'+k+'" aria-label="Премахни"><i class="digi_icon-close"></i></button></div>'+
          '<div class="bh-slip_pick"><span>'+(mk?'<em>'+esc(mk)+':</em> ':'')+esc(pick)+'</span><b>'+x.o.toFixed(2)+'</b></div></div>';}).join('');
      empty.style.display=n?'none':'block';foot.style.display=n?'flex':'none';types.style.display=n?'flex':'none';
      s.querySelector('.bh-slip_tab em').textContent=n;
      var inp=s.querySelector('.bh-stake input'),stake=parseFloat((inp.value||'0').replace(',','.'))||0;
      s.querySelector('[data-total]').textContent=n?total.toFixed(2):'—';
      s.querySelector('[data-win]').textContent='€ '+(stake?fmt(stake*total):'0');
      s.querySelector('.bh-cta').classList.toggle('is-off',!stake);
      var ty=s.querySelectorAll('.bh-slip_type');ty.forEach(function(t){t.classList.remove('is-on');});
      if(ty.length)ty[n>1?1:0].classList.add('is-on');
    });
    var bar=document.querySelector('.bh-slipbar');
    if(bar){bar.classList.toggle('is-on',n>0);bar.querySelector('.bh-slipbar_n').textContent=n;bar.querySelector('.bh-slipbar_odd').textContent='Коеф. '+total.toFixed(2);}
    document.querySelectorAll('.bh-odd').forEach(function(b){b.classList.toggle('is-sel',!!sel[b.dataset.k]);});
    if(!n){var sh=document.querySelector('.bh-sheet');if(sh)sh.classList.remove('is-on');}
  }
  /* what the slip shows about the event comes from the card the odd was clicked in: sport icon, teams, live score */
  function ctx(b){
    var ev=b.dataset.ev||'',p=ev.split(' – '),o={sp:'1001',h:p[0]||ev,a:p[1]||'',sc:null,live:false};
    if(b.dataset.spid)o.sp=b.dataset.spid;
    var c=b.closest('.bh-evc');
    if(c){o.sp=c.getAttribute('data-spid')||o.sp;o.live=!!c.querySelector('.bh-evc_when--live');var bs=c.querySelectorAll('.bh-evc_team b');if(bs.length===2)o.sc=[bs[0].textContent,bs[1].textContent];}
    else if((c=b.closest('.bh-hero_card'))){o.live=!!c.querySelector('.bh-hero_when--live');var hs=c.querySelectorAll('.bh-hero_names b');if(hs.length===2)o.sc=[hs[0].textContent,hs[1].textContent];}
    return o;
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.bh-odd');
    if(b){e.preventDefault();var k=b.dataset.k,ev=b.dataset.ev;
      if(sel[k])delete sel[k];else{Object.keys(sel).forEach(function(x){if(sel[x].ev===ev&&sel[x].g===b.dataset.g)delete sel[x];});var cx=ctx(b);sel[k]={ev:ev,mk:b.dataset.mk,o:parseFloat(b.dataset.o),g:b.dataset.g,sp:cx.sp,h:cx.h,a:cx.a,sc:cx.sc,live:cx.live};}
      render();return;}
    var rm=e.target.closest('[data-rm]');if(rm){delete sel[rm.dataset.rm];render();return;}
    var q=e.target.closest('[data-add]');if(q){var si=q.closest('.bh-slip').querySelector('.bh-stake input');si.value=((parseFloat((si.value||'0').replace(',','.'))||0)+parseFloat(q.dataset.add)).toFixed(2);render();return;}
    if(e.target.closest('[data-clear]')){sel={};render();return;}
    if(e.target.closest('.bh-slip .bh-cta')){e.preventDefault();return;}
    if(e.target.closest('.bh-slipbar')){document.querySelector('.bh-sheet').classList.add('is-on');return;}
    if(e.target.closest('.bh-sheet_x')||e.target.classList.contains('bh-sheet')){document.querySelector('.bh-sheet').classList.remove('is-on');return;}
    var u=e.target.closest('.account-block_user-select,.user-menu,.item__right-side');
    var inMenu=e.target.closest('.account-block_sub-menu');
    if(u&&!inMenu){var box=u.closest('.account-block_items');var m=box.querySelector('.user-menu .account-block_sub-menu')||box.querySelector('.account-block_sub-menu');var open=!m.classList.contains('tb--hide');document.querySelectorAll('.account-block_sub-menu').forEach(function(x){x.classList.add('tb--hide');});if(!open)m.classList.remove('tb--hide');return;}
    if(!inMenu)document.querySelectorAll('.account-block_sub-menu').forEach(function(x){x.classList.add('tb--hide');});
    var ar=e.target.closest('.bh-arr');
    if(ar){var sc=ar.parentNode.querySelector('.bh-scroll');sc.scrollBy({left:(ar.classList.contains('bh-arr--l')?-1:1)*Math.max(240,sc.clientWidth*0.6),behavior:'smooth'});return;}
    var sn=e.target.closest('.stories-nav-prev,.stories-nav-next');
    if(sn){var ss=sn.parentNode.querySelector('.stories-swiper');ss.scrollBy({left:(sn.classList.contains('stories-nav-prev')?-1:1)*Math.max(300,ss.clientWidth*0.6),behavior:'smooth'});return;}
    var pt=e.target.closest('.bh-ptab');
    if(pt){pt.parentNode.querySelectorAll('.bh-ptab').forEach(function(x){x.classList.remove('is-on');});pt.classList.add('is-on');return;}
    var t=e.target.closest('.dg_tab');
    if(t){var on=t.classList.contains('dg_tab--active');t.parentNode.querySelectorAll('.dg_tab').forEach(function(x){x.classList.remove('dg_tab--active');});if(!on)t.classList.add('dg_tab--active');return;}
    var a=e.target.closest('.bh-sp .lh-action_item');
    if(a){e.preventDefault();var was=a.classList.contains('active');a.parentNode.querySelectorAll('.lh-action_item').forEach(function(x){x.classList.remove('active');});if(!was)a.classList.add('active');
      if(window.bhCat)window.bhCat(was?null:a.dataset.sport);return;}
    var nv=e.target.closest('.bh-nav_item');
    if(nv){var w2=nv.classList.contains('active');nv.closest('.bh-side').querySelectorAll('.bh-nav_item').forEach(function(x){x.classList.remove('active');});if(!w2)nv.classList.add('active');if(window.bhCat&&nv.dataset.sport)window.bhCat(w2?null:nv.dataset.sport);}
  });
  document.addEventListener('input',function(e){if(e.target.closest('.bh-stake'))render();});
  function autoslide(el){
    var pause=0,busy=false,drag=null,moved=false,endT;
    function step(){return el.children.length>1?el.children[1].offsetLeft-el.children[0].offsetLeft:0;}
    function jump(fn){el.classList.add('is-jump');var d=fn();el.classList.remove('is-jump');return d;}
    /* endless in both directions: always keep at least two cards off-screen on each side */
    function norm(){
      var st=step(),d=0,g=0;if(!st)return 0;
      jump(function(){
        /* cards may differ in width (one is double), so each move shifts the scroll by that card's own width plus the gap */
        var gp=parseFloat(getComputedStyle(el).columnGap)||0,M=Math.max(st*2,380),w;
        while(el.scrollLeft<M&&g++<20){w=el.lastElementChild.offsetWidth+gp;el.insertBefore(el.lastElementChild,el.firstElementChild);el.scrollLeft+=w;d+=w;}
        while(el.scrollLeft>el.scrollWidth-el.clientWidth-M&&g++<20){w=el.firstElementChild.offsetWidth+gp;el.appendChild(el.firstElementChild);el.scrollLeft-=w;d-=w;}
      });
      return d;
    }
    norm();
    ['touchstart','wheel'].forEach(function(n){el.addEventListener(n,function(){pause=Date.now()+6000;},{passive:true});});
    el.addEventListener('mouseenter',function(){pause=Infinity;});el.addEventListener('mouseleave',function(){if(!drag)pause=0;});
    el.addEventListener('scroll',function(){if(busy||drag)return;clearTimeout(endT);endT=setTimeout(function(){if(!busy&&!drag)norm();},140);},{passive:true});
    /* grab and drag with the mouse */
    el.addEventListener('mousedown',function(e){if(e.button!==0)return;drag={x:e.clientX,s:el.scrollLeft};moved=false;busy=false;pause=Infinity;});
    window.addEventListener('mousemove',function(e){
      if(!drag)return;var dx=e.clientX-drag.x;
      if(!moved&&Math.abs(dx)<5)return;
      if(!moved){moved=true;el.classList.add('is-drag');}
      e.preventDefault();
      jump(function(){el.scrollLeft=drag.s-dx;});
      drag.s+=norm();
    });
    window.addEventListener('mouseup',function(){
      if(!drag)return;drag=null;el.classList.remove('is-drag');
      pause=el.matches(':hover')?Infinity:Date.now()+4000;
      if(moved){/* settle on the nearest card */
        var L=el.getBoundingClientRect().left,best=null;[].forEach.call(el.children,function(c){var d=c.getBoundingClientRect().left-L;if(best===null||Math.abs(d)<Math.abs(best))best=d;});el.scrollBy({left:Math.round(best||0),behavior:'smooth'});
      }
    });
    el.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
    el.addEventListener('dragstart',function(e){e.preventDefault();});
    setInterval(function(){
      if(busy||drag||Date.now()<pause||document.hidden||el.children.length<2)return;
      norm();var st=step();
      busy=true;var L=el.getBoundingClientRect().left+(parseFloat(getComputedStyle(el).paddingLeft)||0),nx=[].find.call(el.children,function(c){return c.getBoundingClientRect().left>L+40;});el.scrollBy({left:nx?Math.round(nx.getBoundingClientRect().left-L):st,behavior:'smooth'});
      setTimeout(function(){busy=false;norm();},900);
    },7000);
  }
  /* betslip sheet open -> flag on <html>: the bottom navigation is hidden so it cannot cover the "Заложи" button, page scroll is locked */
  (function(){var sh=document.querySelector('.bh-sheet');if(!sh)return;var sync=function(){document.documentElement.classList.toggle('bh-sheet-open',sh.classList.contains('is-on'));};
    new MutationObserver(sync).observe(sh,{attributes:true,attributeFilter:['class']});sync();})();
  /* bottom navigation: the tapped item becomes the selected one */
  document.addEventListener('click',function(e){var li=e.target.closest('.bh-nav4 .mobile-nav_item');if(!li)return;e.preventDefault();
    li.parentNode.querySelectorAll('.mobile-nav_item').forEach(function(x){x.classList.toggle('is-on',x===li);});});
  /* outline of a selected ТОП switch: rounded box + small arrow under the middle, drawn to the button's real size */
  function tfShape(b){
    var w=b.offsetWidth,h=b.offsetHeight;if(!w||!h)return;var r=7,i=.75,m=w/2,
      d='M'+(r+i)+' '+i+'H'+(w-i-r)+'A'+r+' '+r+' 0 0 1 '+(w-i)+' '+(i+r)+'V'+(h-i-r)+'A'+r+' '+r+' 0 0 1 '+(w-i-r)+' '+(h-i)+'H'+(m+5)+'L'+m+' '+(h+4)+' '+(m-5)+' '+(h-i)+'H'+(r+i)+'A'+r+' '+r+' 0 0 1 '+i+' '+(h-i-r)+'V'+(i+r)+'A'+r+' '+r+' 0 0 1 '+(r+i)+' '+i+'Z';
    b.querySelectorAll('.bh-tf_sq path').forEach(function(p){p.setAttribute('d',d);});
  }
  function tfShapes(){document.querySelectorAll('.bh-tf_btn').forEach(tfShape);}
  tfShapes();window.addEventListener('resize',tfShapes);window.addEventListener('load',tfShapes);
  document.addEventListener('click',function(e){if(e.target.closest('.bh-tf_btn'))setTimeout(tfShapes,0);});
  /* a switch that was just clicked must not show its hover look (white) until the pointer leaves it */
  document.addEventListener('click',function(e){var b=e.target.closest('.bh-tf_btn');if(!b)return;b.classList.add('bh-tf_btn--quiet');
    if(!b._q){b._q=1;b.addEventListener('pointerleave',function(){b.classList.remove('bh-tf_btn--quiet');});}});
  /* ТОП: sport filter field + На живо / Предстоящи toggles + "Зареди още" */
  function topApply(sec){
    var sp=sec.getAttribute('data-sp')||'all',tf=sec.getAttribute('data-tf')||'',tv=sec.hasAttribute('data-tvonly'),lg=sec.getAttribute('data-lg')||'',all=sec.hasAttribute('data-more')||!!lg||sp!=='all',n=0;
    var row=sec.querySelector('.bh-tlg');if(row){var any=0;row.querySelectorAll('.bh-tlg_b').forEach(function(x){var ok=x.getAttribute('data-sp')===sp;x.hidden=!ok;if(ok)any++;x.classList.toggle('is-on',ok&&x.getAttribute('data-lg')===lg);x.setAttribute('aria-pressed',ok&&x.getAttribute('data-lg')===lg?'true':'false');});row.hidden=!any;}
    sec.querySelectorAll('[data-tfl]').forEach(function(l){
      var show=(!tf||l.getAttribute('data-tfl')===tf)&&!(l.classList.contains('bh-topsec_more')&&!all),k=0;if(l.classList.contains('bh-topsec_more'))l.hidden=!all;
      l.querySelectorAll('.bh-evc').forEach(function(c){var ok=(sp==='all'||c.getAttribute('data-sport-group')===sp)&&(!tv||c.hasAttribute('data-tv'))&&(!lg||c.getAttribute('data-lg')===lg);c.style.display=ok?'':'none';if(ok)k++;});
      l.style.display=(show&&k)?'':'none';if(show)n+=k;
    });
    var more=0;sec.querySelectorAll('.bh-topsec_more').forEach(function(l){if(tf&&l.getAttribute('data-tfl')!==tf)return;l.querySelectorAll('.bh-evc').forEach(function(c){if((sp==='all'||c.getAttribute('data-sport-group')===sp)&&(!tv||c.hasAttribute('data-tv')))more++;});});
    var mb=sec.querySelector('.bh-more_btn');if(mb)mb.hidden=all||!more;
    var em=sec.querySelector('.bh-tsf_empty');if(em)em.hidden=n>0;
  }
  document.addEventListener('click',function(e){
    var sec,b;
    if((b=e.target.closest('.bh-more_btn'))){sec=b.closest('.bh-topsec');sec.setAttribute('data-more','1');sec.querySelectorAll('.bh-topsec_more').forEach(function(l){l.hidden=false;});topApply(sec);return;}
    if((b=e.target.closest('.bh-tsf_i'))){sec=b.closest('.bh-topsec');
      sec.querySelectorAll('.bh-tsf_i').forEach(function(x){x.classList.toggle('is-on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});
      sec.setAttribute('data-sp',b.getAttribute('data-tsp'));sec.removeAttribute('data-lg');topApply(sec);return;}
    if((b=e.target.closest('.bh-tlg_b'))){sec=b.closest('.bh-topsec');if(b.classList.contains('is-on'))sec.removeAttribute('data-lg');else sec.setAttribute('data-lg',b.getAttribute('data-lg'));topApply(sec);return;}
    if((b=e.target.closest('.bh-tf_btn[data-tvf]'))){sec=b.closest('.bh-topsec');var tvon=b.classList.toggle('is-on');b.setAttribute('aria-pressed',tvon?'true':'false');
      if(tvon)sec.setAttribute('data-tvonly','1');else sec.removeAttribute('data-tvonly');topApply(sec);return;}
    if((b=e.target.closest('.bh-tf_btn'))){sec=b.closest('.bh-topsec');var on=!b.classList.contains('is-on');
      sec.querySelectorAll('.bh-tf_btn[data-tf]').forEach(function(x){x.classList.remove('is-on');x.setAttribute('aria-pressed','false');});
      if(on){b.classList.add('is-on');b.setAttribute('aria-pressed','true');}
      sec.setAttribute('data-tf',on?b.getAttribute('data-tf'):'');topApply(sec);}
  });
  /* plain grab-and-drag sideways scrolling for the sport filter row */
  function dragscroll(el){
    var d=null,moved=false;
    el.addEventListener('mousedown',function(e){if(e.button!==0)return;d={x:e.clientX,s:el.scrollLeft};moved=false;});
    window.addEventListener('mousemove',function(e){if(!d)return;var dx=e.clientX-d.x;if(!moved&&Math.abs(dx)<5)return;moved=true;el.classList.add('is-drag');e.preventDefault();el.scrollLeft=d.s-dx;});
    window.addEventListener('mouseup',function(){if(!d)return;d=null;el.classList.remove('is-drag');});
    el.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
    el.addEventListener('dragstart',function(e){e.preventDefault();});
  }
  /* big cards on mobile: TV stays on the league row; if the row would overflow, the league or match name is hidden */
  function tvfit(){
    [].forEach.call(document.querySelectorAll('.bh-hero_card .bh-hero_lgx'),function(l){
      if(!l.querySelector('.bh-tvt'))return;
      l.classList.add('bh-lgx--tv');l.classList.remove('bh-lgx--noname');
      var c=l.closest('.bh-hero_card');if(!c||!c.clientWidth)return;
      if(l.scrollWidth>l.clientWidth+1||l.getBoundingClientRect().right>c.getBoundingClientRect().right-9)l.classList.add('bh-lgx--noname');
    });
  }
  document.addEventListener('DOMContentLoaded',tvfit);window.addEventListener('load',tvfit);window.addEventListener('resize',tvfit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(tvfit);
  window.bhSlipSync=render;
  document.addEventListener('DOMContentLoaded',function(){render();document.querySelectorAll('.bh-tsf .bh-scroll').forEach(dragscroll);/* V3 mobile sport, test: the bet-builder card is the third big card (desktop keeps it first) */document.querySelectorAll('.bh-hero .bh-scroll').forEach(function(s){s.classList.add('is-jump');[].slice.call(s.querySelectorAll(':scope>.bh-hero_card--bbc')).forEach(function(c){var n=c.nextElementSibling;n=n&&n.nextElementSibling;if(n)n.insertAdjacentElement('afterend',c);});s.scrollLeft=0;s.classList.remove('is-jump');});/* V3 mobile sport, test: league label + time chip become one rounded field (see sport.css, bh-lgx--pill) */document.querySelectorAll('.bh-hero .bh-hero_card').forEach(function(c){var l=c.querySelector('.bh-hero_lgx'),w=c.querySelector('.bh-hero_when');if(!l||!w||l.classList.contains('bh-lgx--pill'))return;l.classList.add('bh-lgx--pill');c.classList.add('bh-hero_card--pill');var nm=l.querySelector(':scope>span:not(.bh-tvt)'),sel=c.querySelector('.bh-bbc_sel');if(sel&&nm){var d=document.createElement('div');d.className='bh-bbc_ttl';d.textContent=nm.textContent;sel.parentNode.insertBefore(d,sel);}var sp=l.querySelector('.bh-hero_sep');if(sp)l.insertBefore(w,sp);else l.appendChild(w);var s=w.querySelector('.bh-snake');if(s){var q=s.querySelector('path.bh-snake_p');if(q)q.remove();var r=s.querySelector('rect');if(r)r.style.display='';s.classList.add('bh-snake--pill');l.appendChild(s);}});/* V3 desktop sport, test: the pinned sports jackpot takes what is left of the row after a whole number of small cards (see sport.css, --bh-sj) */(function(){function fit(){if(window.innerWidth<1024)return;document.querySelectorAll('.bh-sp .page_stories .stories-swiper').forEach(function(s){var W=s.clientWidth,st=121.222,n=Math.max(1,Math.floor((W-262.611)/st));s.style.setProperty('--bh-sj',(W-n*st)+'px');});}fit();window.addEventListener('resize',fit);window.addEventListener('load',fit);})();document.querySelectorAll('[data-autoslide]').forEach(autoslide);document.querySelectorAll('.bh-topleagues,.bh-cardswrap').forEach(function(w){var sc=w.querySelector('.bh-scroll'),l=w.querySelector('.bh-arr--l'),r=w.querySelector('.bh-arr--r');if(!l)return;function u(){l.classList.toggle('is-off',sc.scrollLeft<4);r.classList.toggle('is-off',sc.scrollLeft+sc.clientWidth>sc.scrollWidth-4);}sc.addEventListener('scroll',u,{passive:true});window.addEventListener('resize',u);u();});});
})();

/* ---------------------------------------------------------------- sport category page
   Digitain structure (country -> competition -> matches, favourites, time filter, long-term bets) with Betano's finding aids
   (Акценти / Турнири / Предстоящи, popular competitions, one market for the whole list, sort by top leagues / start time) */
(function(){
  var D=window.BH_CAT,root=document.querySelector('.bh-catv'),home=document.querySelector('.bh-homev');
  if(!D||!root)return;
  var body=root.querySelector('.bh-cat_body'),S=null,fav={};
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function fresh(sp){return {sp:sp,tab:'hl',lg:null,ltab:'ev',mk:'res',pop:null,time:'all',sort:'top',q:'',acc:{},grp:{},more:{}};}
  function ev(f){return D.events.filter(function(e){return e.sp===S.sp&&(!f||f(e));});}
  function lgIdx(k){var a=[];D.sports[S.sp].countries.forEach(function(c){a=a.concat(c.lgs);});var p=D.sports[S.sp].pop.indexOf(k);return p>=0?p:100+a.indexOf(k);}
  function cards(l){return '<div class="bh-list bh-list--cards">'+l.map(function(e){return e.html;}).join('')+'</div>';}
  function empty(t){return '<div class="bh-tsf_empty">'+t+'</div>';}
  function mkTabs(){var m=D.sports[S.sp].markets;if(m.length<2)return '';
    return '<div class="bh-mkt"><div class="bh-scroll">'+m.map(function(k){return '<button type="button" data-mk="'+k[0]+'" class="'+(S.mk===k[0]?'is-on':'')+'">'+k[1]+'</button>';}).join('')+'</div></div>';}
  function byDay(l){
    var h='',lv=l.filter(function(e){return e.live;}),up=l.filter(function(e){return !e.live;}).sort(function(a,b){return a.h-b.h;}),cur=null,buf=[];
    if(lv.length)h+='<div class="bh-grp bh-grp--live">'+D.play+'На живо<small>'+lv.length+'</small></div>'+cards(lv);
    function flush(){if(buf.length)h+='<div class="bh-grp">'+cur+'<small>'+buf.length+'</small></div>'+cards(buf);buf=[];}
    up.forEach(function(e){if(e.day!==cur){flush();cur=e.day;}buf.push(e);});flush();
    return h;
  }
  function byLeague(l){
    var keys=[];l.forEach(function(e){if(keys.indexOf(e.lg)<0)keys.push(e.lg);});keys.sort(function(a,b){return lgIdx(a)-lgIdx(b);});
    return keys.map(function(k){var L=D.leagues[k]||{full:k,ico:''},x=l.filter(function(e){return e.lg===k;}).sort(function(a,b){return a.h-b.h;}),off=!!S.grp[k];
      return '<button type="button" class="bh-grp bh-grp--lg'+(off?' is-off':'')+'" data-grp="'+esc(k)+'">'+L.ico+'<span>'+esc(L.full)+'</span><small>'+x.length+'</small><i class="digi_icon-arrow_down bh-grp_ch"></i></button>'+(off?'':'<div class="is-onelg">'+cards(x)+'</div>');}).join('');
  }
  function chip(k,on,attr){var L=D.leagues[k];return '<button type="button" class="bh-chip'+(on?' is-on':'')+'" '+attr+'="'+esc(k)+'">'+L.ico+'<span>'+esc(L.name)+'</span></button>';}
  function star(k){return '<button type="button" class="bh-fav'+(fav[k]?' is-on':'')+'" data-fav="'+esc(k)+'" aria-label="Любими" aria-pressed="'+(fav[k]?'true':'false')+'"><i class="'+(fav[k]?'digi_icon-favorite_fill':'digi_icon-favorite')+'"></i></button>';}
  function lgRow(k){var L=D.leagues[k];return '<div class="bh-lgrow" data-open-lg="'+esc(k)+'" role="button" tabindex="0">'+star(k)+'<span class="bh-lgrow_i">'+L.ico+'</span><span class="bh-lgrow_n">'+esc(L.name)+'</span>'+(L.n?'<small>'+L.n+'</small>':'')+'<i class="digi_icon-arrow_left bh-lgrow_ch"></i></div>';}
  function outBlocks(k){var o=D.out[k];if(!o)return '';var L=D.leagues[k];
    return o.map(function(m,i){var id=k+'|'+i,all=!!S.more[id],sl=all?m.sels:m.sels.slice(0,6);
      return '<div class="bh-out"><div class="bh-out_h"><b>'+esc(m.t)+'</b><span>до '+esc(m.when)+'</span></div><div class="bh-out_g">'+sl.map(function(s,j){
        return '<button class="bh-odd bh-osel" data-k="o'+esc(id)+'|'+j+'" data-spid="'+D.sports[L.sp].spid+'" data-ev="'+esc(L.name)+'" data-mk="'+esc(m.t+': '+s[0])+'" data-o="'+s[1]+'" data-g="out'+esc(id)+'"><span class="bh-odd_k">'+esc(s[0])+'</span><span class="bh-odd_v">'+(+s[1]).toFixed(2)+'</span></button>';}).join('')+'</div>'+
        (m.sels.length>6&&!all?'<button type="button" class="bh-out_more" data-outmore="'+esc(id)+'">Покажи още <i class="digi_icon-arrow_down"></i></button>':'')+'</div>';}).join('');}
  function lgList(){
    var sp=D.sports[S.sp],q=S.q.trim().toLowerCase(),h='';
    if(q){var hit=[];sp.countries.forEach(function(c){c.lgs.forEach(function(k){var L=D.leagues[k],txt=(L.name+' '+c.name+' '+ev(function(e){return e.lg===k;}).map(function(e){return e.html.replace(/<[^>]+>/g,' ');}).join(' ')).toLowerCase();if(txt.indexOf(q)>=0)hit.push(k);});});
      return hit.length?'<div class="bh-tacc"><div class="bh-tacc_b">'+hit.map(lgRow).join('')+'</div></div>':empty('Няма първенство или отбор с това име.');}
    var fv=Object.keys(fav).filter(function(k){return fav[k]&&D.leagues[k].sp===S.sp;});
    h+='<div class="bh-cat_sub"><i class="digi_icon-favorite_fill"></i>Моите лиги</div>'+(fv.length?'<div class="bh-tacc"><div class="bh-tacc_b">'+fv.map(lgRow).join('')+'</div></div>':'<div class="bh-cat_hint">Натисни звездата до първенство и то ще стои тук.</div>');
    if(sp.pop.length)h+='<div class="bh-cat_sub">Популярни</div><div class="bh-popg">'+sp.pop.map(function(k){var L=D.leagues[k];return '<button type="button" class="bh-pop" data-open-lg="'+esc(k)+'">'+L.ico+'<span>'+esc(L.name)+'</span>'+(L.n?'<small>'+L.n+'</small>':'')+'</button>';}).join('')+'</div>';
    if(sp.countries.length)h+='<div class="bh-cat_sub">Всички първенства</div><div class="bh-tacc">'+sp.countries.map(function(c,i){var open=S.acc[c.name]===undefined?i===0:S.acc[c.name],n=0;c.lgs.forEach(function(k){n+=D.leagues[k].n;});
      return '<button type="button" class="bh-tacc_h'+(open?' is-open':'')+'" data-acc="'+esc(c.name)+'">'+c.ico+'<span>'+esc(c.name)+'</span>'+(n?'<small>'+n+'</small>':'')+'<i class="digi_icon-arrow_down bh-tacc_ch"></i></button>'+(open?'<div class="bh-tacc_b">'+c.lgs.map(lgRow).join('')+'</div>':'');}).join('')+'</div>';
    else h+=empty('В момента няма първенства за този спорт.');
    return h;
  }
  function draw(keep){
    var sp=D.sports[S.sp],L=S.lg?D.leagues[S.lg]:null,h='';
    root.querySelector('.bh-cat_ico').innerHTML=L?L.ico:sp.ico;
    root.querySelector('.bh-cat_title').textContent=L?L.full:sp.name;
    var cf=root.querySelector('.bh-cat_fav');cf.hidden=!L;if(L){cf.setAttribute('data-fav',S.lg);cf.classList.toggle('is-on',!!fav[S.lg]);cf.firstChild.className=fav[S.lg]?'digi_icon-favorite_fill':'digi_icon-favorite';}
    root.querySelector('.bh-seg').hidden=!!L;
    root.querySelectorAll('.bh-seg_b').forEach(function(b){b.classList.toggle('is-on',b.getAttribute('data-ct')===S.tab);});
    root.setAttribute('data-cmk',S.mk);
    if(L){
      var has=!!D.out[S.lg];
      h+='<div class="bh-ltabs"><button type="button" data-lt="ev" class="'+(S.ltab==='ev'?'is-on':'')+'">Мачове</button><button type="button" data-lt="out" class="'+(S.ltab==='out'?'is-on':'')+'">Дългосрочни</button>'+(sp.bb?'<button type="button" data-lt="bb" class="'+(S.ltab==='bb'?'is-on':'')+'"><span class="bh-tb_bb">BB</span>Бет билдър</button>':'')+'</div>';
      if(S.ltab==='ev'){var l=ev(function(e){return e.lg===S.lg;});h+=l.length?mkTabs()+'<div class="is-onelg">'+byDay(l)+'</div>':empty('В момента няма мачове от това първенство.');}
      else if(S.ltab==='bb'){var lb=ev(function(e){return e.lg===S.lg;});h+=lb.length?'<div class="bh-cat_hint bh-bbhint">Избери мач и комбинирай няколко пазара от него в един залог.</div><div class="is-onelg is-bb">'+byDay(lb)+'</div>':empty('В момента няма мачове с бет билдър от това първенство.');}
      else h+=has?outBlocks(S.lg):empty('В момента няма дългосрочни залози за това първенство.');
    }else if(S.tab==='hl'){
      if(sp.pop.length)h+='<div class="bh-chips"><div class="bh-scroll">'+sp.pop.map(function(k){return chip(k,S.pop===k,'data-pop');}).join('')+'</div></div>';
      var l2=ev(function(e){return !S.pop||e.lg===S.pop;});
      h+=l2.length?mkTabs()+'<div class="'+(S.pop?'is-onelg':'')+'">'+byDay(l2)+'</div>':empty(S.pop?'В момента няма мачове от това първенство.':'В момента няма събития за този спорт.');
    }else if(S.tab==='lg'){
      h+='<label class="bh-cat_search"><i class="digi_icon-search"></i><input type="search" placeholder="Търси първенство или отбор" value="'+esc(S.q)+'" aria-label="Търси първенство или отбор"></label><div class="bh-lglist">'+lgList()+'</div>';
    }else if(S.tab==='up'){
      var T=[['all','Всички'],['1','1 час'],['3','3 часа'],['6','6 часа'],['12','12 часа'],['today','Днес'],['tom','Утре']];
      h+='<div class="bh-chips"><div class="bh-scroll">'+T.map(function(t){return '<button type="button" class="bh-chip'+(S.time===t[0]?' is-on':'')+'" data-time="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div></div>';
      h+='<div class="bh-sortrow"><div class="bh-sort"><button type="button" data-sort="top" class="'+(S.sort==='top'?'is-on':'')+'">Топ лиги</button><button type="button" data-sort="time" class="'+(S.sort==='time'?'is-on':'')+'">Начален час</button></div></div>';
      var t=S.time,l3=ev(function(e){return !e.live&&(t==='all'||(t==='today'&&e.d===0)||(t==='tom'&&e.d===1)||(+t>0&&e.h<=+t));});
      h+=l3.length?mkTabs()+(S.sort==='top'?byLeague(l3):byDay(l3)):empty('Няма предстоящи събития в този интервал.');
    }else{
      var ks=[];sp.countries.forEach(function(c){c.lgs.forEach(function(k){if(D.out[k])ks.push(k);});});ks.sort(function(a,b){return lgIdx(a)-lgIdx(b);});
      h+=ks.length?ks.map(function(k,i){var Lk=D.leagues[k],open=S.acc['o'+k]===undefined?i===0:S.acc['o'+k];
        return '<div class="bh-tacc bh-tacc--out"><button type="button" class="bh-tacc_h'+(open?' is-open':'')+'" data-acc="o'+esc(k)+'">'+Lk.ico+'<span>'+esc(Lk.full)+'</span><i class="digi_icon-arrow_down bh-tacc_ch"></i></button>'+(open?'<div class="bh-tacc_b bh-tacc_b--out">'+outBlocks(k)+'</div>':'')+'</div>';}).join(''):empty('В момента няма дългосрочни залози за този спорт.');
    }
    body.innerHTML=h;
    if(window.bhSlipSync)window.bhSlipSync();
    if(!keep)window.scrollTo(0,0);
  }
  function mark(sp){
    document.querySelectorAll('.bh-sp .bh-sport-tiles .lh-action_item').forEach(function(x){x.classList.toggle('active',x.getAttribute('data-sport')===sp);});
    document.querySelectorAll('.bh-side .bh-nav_item').forEach(function(x){x.classList.toggle('active',!!sp&&x.getAttribute('data-sport')===sp);});
    var t=document.querySelector('.bh-sp .bh-sport-tiles .lh-action_item.active');if(t&&t.scrollIntoView)t.scrollIntoView({block:'nearest',inline:'center'});
  }
  window.bhCat=function(sp){
    if(!sp||!D.sports[sp]){S=null;root.hidden=true;home.hidden=false;root.closest('.bh-sp').classList.remove('is-cat');mark(null);window.scrollTo(0,0);return;}
    S=fresh(sp);home.hidden=true;root.hidden=false;root.closest('.bh-sp').classList.add('is-cat');mark(sp);draw();
  };
  root.addEventListener('click',function(e){
    var b,t=e.target;
    if(t.closest('.bh-odd'))return;
    if((b=t.closest('[data-fav]'))){e.stopPropagation();var k=b.getAttribute('data-fav');fav[k]=!fav[k];draw(true);return;}
    if(t.closest('.bh-cat_back')){if(S.lg){S.lg=null;S.ltab='ev';draw();}else window.bhCat(null);return;}
    if((b=t.closest('[data-ct]'))){S.tab=b.getAttribute('data-ct');draw();return;}
    if((b=t.closest('[data-mk]'))){S.mk=b.getAttribute('data-mk');draw(true);return;}
    if((b=t.closest('[data-pop]'))){var p=b.getAttribute('data-pop');S.pop=S.pop===p?null:p;draw(true);return;}
    if((b=t.closest('[data-time]'))){S.time=b.getAttribute('data-time');draw(true);return;}
    if((b=t.closest('[data-sort]'))){S.sort=b.getAttribute('data-sort');draw(true);return;}
    if((b=t.closest('[data-grp]'))){var g=b.getAttribute('data-grp');S.grp[g]=!S.grp[g];draw(true);return;}
    if((b=t.closest('[data-acc]'))){var a=b.getAttribute('data-acc');S.acc[a]=!b.classList.contains('is-open');draw(true);return;}
    if((b=t.closest('[data-outmore]'))){S.more[b.getAttribute('data-outmore')]=true;draw(true);return;}
    if((b=t.closest('[data-lt]'))){S.ltab=b.getAttribute('data-lt');draw(true);return;}
    if((b=t.closest('[data-open-lg]'))){S.lg=b.getAttribute('data-open-lg');S.ltab='ev';draw();return;}
    if(t.closest('.bh-evc_more')||t.closest('.bh-evc_ib')||t.closest('.bh-bbgo'))e.preventDefault();
  });
  root.addEventListener('input',function(e){if(!e.target.closest('.bh-cat_search'))return;S.q=e.target.value;root.querySelector('.bh-lglist').innerHTML=lgList();});
  /* bottom navigation: Спорт returns to the sport home */
  document.addEventListener('click',function(e){var li=e.target.closest('.bh-nav4 .mobile-nav_item[data-nav="sport"]');if(li&&S)window.bhCat(null);});
})();

/* mobile event cards: swipe between markets, the label and the dots follow */
(function(){
  function sync(s){var w=s.clientWidth+10,i=Math.round(s.scrollLeft/w),c=s.parentNode,sl=s.children[i];if(!sl)return;
    var l=c.querySelector('.bh-evc_mxl');if(l)l.textContent=sl.getAttribute('data-ml');
    var d=c.querySelectorAll('.bh-evc_mxd i');for(var k=0;k<d.length;k++)d[k].classList.toggle('on',k===i);}
  document.addEventListener('scroll',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('bh-evc_mxs'))sync(t);},true);
  document.addEventListener('click',function(e){var d=e.target.closest&&e.target.closest('.bh-evc_mxd i');if(!d)return;
    var s=d.closest('.bh-evc_mx').querySelector('.bh-evc_mxs'),i=[].indexOf.call(d.parentNode.children,d);s.scrollTo({left:i*(s.clientWidth+10),behavior:'smooth'});});
})();

/* event cards: favourite star toggles; statistics / star never open the match */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.bh-evc_acts');if(!t)return;e.preventDefault();e.stopPropagation();
  var f=e.target.closest('.bh-evc_fav');if(f){var on=f.classList.toggle('on'),i=f.querySelector('i');i.className=on?'digi_icon-favorite_fill':'digi_icon-favorite';}},true);

/* statistics: the bars icon opens a sheet from the bottom instead of a new window */
(function(){
  var st;
  function build(){st=document.createElement('div');st.className='bh-st';st.innerHTML='<div class="bh-st_back"></div><div class="bh-st_panel" role="dialog" aria-label="Статистика"><div class="bh-st_grab"></div><div class="bh-st_top"><b>Статистика</b><button class="bh-st_x" type="button" aria-label="Затвори"><svg viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12"/></svg></button></div><div class="bh-st_match"></div><div class="bh-st_tabs"><span class="on">Преглед</span><span>Отчет</span><span>Статистика</span></div><div class="bh-st_body"><div class="bh-st_ph">Тук се зарежда статистиката на мача от доставчика: същата страница, която иначе се отваря в нов прозорец.</div></div></div>';
    document.body.appendChild(st);
    st.addEventListener('click',function(e){if(e.target.closest('.bh-st_x')||e.target.classList.contains('bh-st_back'))close();var t=e.target.closest('.bh-st_tabs span');if(t){[].forEach.call(t.parentNode.children,function(x){x.classList.toggle('on',x===t)});}});}
  function close(){if(st){st.classList.remove('on');document.documentElement.classList.remove('bh-st-open');}}
  function esc(x){return String(x||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}
  function open(card){if(!st)build();
    var lg=card.querySelector('.bh-evc_lg>span'),wh=card.querySelector('.bh-evc_when'),tm=card.querySelectorAll('.bh-evc_team'),h='';
    function side(t){if(!t)return'';var im=t.querySelector('img'),n=t.querySelector('.n');return '<div class="bh-st_t">'+(im?'<img src="'+im.getAttribute('src')+'" alt="">':'')+'<span>'+esc(n?n.textContent:'')+'</span></div>';}
    var a=tm[0]&&tm[0].querySelector('b'),b=tm[1]&&tm[1].querySelector('b'),live=a&&b;
    h='<div class="bh-st_meta"><span>'+esc(lg?lg.textContent:'')+'</span><span>·</span><span>'+esc(wh?wh.textContent:'')+'</span></div><div class="bh-st_row">'+side(tm[0])+'<div class="bh-st_sc'+(live?'':' pre')+'">'+(live?esc(a.textContent)+' : '+esc(b.textContent):'срещу')+'</div>'+side(tm[1])+'</div>';
    st.querySelector('.bh-st_match').innerHTML=h;document.documentElement.classList.add('bh-st-open');
    requestAnimationFrame(function(){st.classList.add('on');});}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.bh-evc_ib');if(!b||b.classList.contains('bh-evc_fav'))return;var c=b.closest('.bh-evc');if(!c)return;e.preventDefault();open(c);},true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
})();

/* sports jackpot: the levels slide by themselves, one every 3 s; a swipe or a click moves to the next */
(function(){document.querySelectorAll(".bh-sjp .dg_jackpot_slider").forEach(function(S){var n=S.children.length,i=0,t;if(n<2)return;
function go(k){i=(k+n)%n;S.style.transform="translateX("+(-100*i)+"%)"}
function run(){clearInterval(t);t=setInterval(function(){go(i+1)},3000)}
var x0=null;S.addEventListener("touchstart",function(e){x0=e.touches[0].clientX;clearInterval(t)},{passive:true});
S.addEventListener("touchend",function(e){if(x0!==null){var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>24)go(i+(d<0?1:-1))}x0=null;run()},{passive:true});
S.addEventListener("click",function(){go(i+1);run()});run()})})();

/* sport cards: the live tag comes out of the card's right edge, so its moving line runs only round the rounded left side:
   along the bottom to the left, up the rounded end, along the top to the right, into the border, and again from the bottom */
(function(){
  var NS='http://www.w3.org/2000/svg';
  function draw(svg){
    var t=svg.parentNode,w=t.offsetWidth,h=t.offsetHeight; if(!w||!h)return;
    var s=.75,r=Math.min(7.25,h/2-s),p=svg.querySelector('path.bh-snake_p');
    if(!p){p=document.createElementNS(NS,'path');p.setAttribute('class','bh-snake_p');p.setAttribute('pathLength','100');svg.appendChild(p);var q=svg.querySelector('rect');if(q)q.style.display='none';}
    p.setAttribute('d','M'+(w+2)+' '+(h-s)+'H'+(r+s)+'A'+r+' '+r+' 0 0 1 '+s+' '+(h-s-r)+'V'+(r+s)+'A'+r+' '+r+' 0 0 1 '+(r+s)+' '+s+'H'+(w+2));
  }
  function all(){[].forEach.call(document.querySelectorAll('.bh-hero_card--soft .bh-hero_when--live .bh-snake'),draw);}
  if(document.readyState!=='loading')all();else document.addEventListener('DOMContentLoaded',all);
  addEventListener('load',all);addEventListener('resize',all);
})();
