/* ACS Home Services concept: shared script for every page.
   No animation: everything here responds to a click, a slider or a resize. */
(function(){
  function $(id){return document.getElementById(id)}
  function all(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel))}

  /* sticky nav shadow (instant, no transition) */
  var nav=$('nav');
  if(nav)addEventListener('scroll',function(){nav.classList.toggle('scrolled',scrollY>10)},{passive:true});

  /* mark the current page in the menu */
  var here=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  all('.menu a').forEach(function(a){
    var h=(a.getAttribute('href')||'').toLowerCase();
    if(h===here)a.setAttribute('aria-current','page');
  });

  /* mobile menu */
  var burger=document.querySelector('.burger'),mm=$('mmenu');
  if(burger&&mm){
    burger.addEventListener('click',function(){var o=mm.classList.toggle('open');burger.setAttribute('aria-expanded',o)});
    all('a',mm).forEach(function(a){a.addEventListener('click',function(){mm.classList.remove('open');burger.setAttribute('aria-expanded','false')})});
  }

  /* chip toggles (multi + single select) */
  function multi(id,cb){all('#'+id+' .chip').forEach(function(c){c.addEventListener('click',function(){c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')!=='true');cb&&cb()})})}
  function single(id,cb){var cs=all('#'+id+' .chip');cs.forEach(function(c){c.addEventListener('click',function(){cs.forEach(function(x){x.setAttribute('aria-pressed','false')});c.setAttribute('aria-pressed','true');cb&&cb()})})}

  /* homepage: AC checkup tool */
  var age=$('age');
  if(age&&$('verdict')){
    var ageOut=$('ageOut'),fill=$('meterFill'),v=$('verdict'),vs=$('verdictSub'),vb=$('verdictBtn'),tip=$('carlTip');
    var calc=function(){
      var a=+age.value;
      ageOut.textContent=a+(a===1?' yr':' yrs')+(a===25?'+':'');
      age.style.setProperty('--p',(a/25*100)+'%');
      var s=a<=5?a*1.5:a<=10?7.5+(a-5)*3:a<=15?22.5+(a-10)*5:47.5+(a-15)*3;
      all('#symptoms .chip[aria-pressed=true]').forEach(function(c){s+=+c.dataset.w});
      var t=document.querySelector('#tune .chip[aria-pressed=true]');s+=t?+t.dataset.w:0;
      s=Math.max(4,Math.min(100,Math.round(s)));
      fill.style.width=s+'%';
      var label='<svg class="ico"><use href="#i-cal"/></svg>';
      if(s<35){v.textContent='Keep it running';vs.textContent='Your system sounds healthy. A tune-up and a fresh filter will help it last.';vb.innerHTML=label+'Book a Tune-Up';
        tip.innerHTML='<b>Carl\'s tip:</b> Club members get two HVAC maintenance visits a year. That\'s the easy way to catch small problems early.';}
      else if(s<65){v.textContent='Worth a closer look';vs.textContent='A repair may be all you need, but it\'s time for a pro to check it before a small issue gets expensive.';vb.innerHTML=label+'Book a Diagnostic';
        tip.innerHTML='<b>Carl\'s tip:</b> We\'ll show you upfront pricing and multiple options before any work begins.';}
      else{v.textContent='Time to talk replacement';vs.textContent='Between age and symptoms, a new system may save you more than another repair. Get options and a price first.';vb.innerHTML=label+'Get Replacement Options';
        tip.innerHTML='<b>Carl\'s tip:</b> Financing for as low as 0% interest can make a new system easier on the budget.';}
    };
    multi('symptoms',calc);single('tune',calc);
    age.addEventListener('input',calc);calc();
  }

  /* service pages: generic checker (.checker with optional age slider, weighted chips, 3 result levels) */
  all('.checker').forEach(function(ck){
    var rng=ck.querySelector('input[type=range]'),out=ck.querySelector('.age-out'),fill=ck.querySelector('.meter .fill'),
        lv=all('.lvl',ck),t1=+(ck.dataset.t1||35),t2=+(ck.dataset.t2||65),mid=+(ck.dataset.mid||10),old=+(ck.dataset.old||15),max=rng?+rng.max:0;
    function score(){
      var s=0;
      if(rng){
        var a=+rng.value;
        out.textContent=a+(a===1?' yr':' yrs')+(a===max?'+':'');
        rng.style.setProperty('--p',(a/max*100)+'%');
        s=a<=mid?a/mid*30:a<=old?30+(a-mid)/(old-mid)*30:60+Math.min(a-old,10)*2;
      }
      all('.chip[aria-pressed=true]',ck).forEach(function(c){s+=+(c.dataset.w||0)});
      s=Math.max(4,Math.min(100,Math.round(s)));
      if(fill)fill.style.width=s+'%';
      var l=s<t1?0:s<t2?1:2;
      lv.forEach(function(x){x.hidden=(+x.dataset.l!==l)});
    }
    all('.chips',ck).forEach(function(g){
      var cs=all('.chip',g),one=g.hasAttribute('data-single');
      cs.forEach(function(c){c.addEventListener('click',function(){
        if(one){cs.forEach(function(x){x.setAttribute('aria-pressed','false')});c.setAttribute('aria-pressed','true')}
        else c.setAttribute('aria-pressed',c.getAttribute('aria-pressed')!=='true');
        score();
      })});
    });
    if(rng)rng.addEventListener('input',score);
    score();
  });

  /* booking form service chips */
  if($('svcChips'))single('svcChips');

  /* comparison / any tab set */
  var tabs=all('.tabs [role=tab]');
  tabs.forEach(function(t){t.addEventListener('click',function(){
    tabs.forEach(function(x){x.setAttribute('aria-selected','false');$(x.getAttribute('aria-controls')).classList.remove('on')});
    t.setAttribute('aria-selected','true');$(t.getAttribute('aria-controls')).classList.add('on');
  })});

  /* reviews: change only on click */
  var slides=all('.slide'),dots=$('dots'),cur=0;
  if(slides.length&&dots){
    var go=function(i){cur=(i+slides.length)%slides.length;slides.forEach(function(s,k){s.classList.toggle('active',k===cur)});all('button',dots).forEach(function(d,k){d.classList.toggle('on',k===cur)})};
    slides.forEach(function(_,i){var b=document.createElement('button');b.setAttribute('aria-label','Review '+(i+1));b.addEventListener('click',function(){go(i)});dots.appendChild(b)});
    $('prev').addEventListener('click',function(){go(cur-1)});
    $('next').addEventListener('click',function(){go(cur+1)});
    go(0);
  }

  /* coupons */
  all('.coupon .claim').forEach(function(b){b.addEventListener('click',function(){var c=b.closest('.coupon');c.classList.add('is-claimed');b.textContent='Claimed';b.disabled=true})});

  /* demo form */
  var f=$('bookForm');
  if(f){
    f.addEventListener('submit',function(e){e.preventDefault();
      var n=$('fName'),em=$('fEmail');
      if(!n.value.trim()){n.focus();n.style.borderColor='#d7001c';return}
      if(!/^\S+@\S+\.\S+$/.test(em.value)){em.focus();em.style.borderColor='#d7001c';return}
      f.classList.add('done');
    });
    $('formReset').addEventListener('click',function(){f.reset();f.classList.remove('done')});
  }

  /* service area: real cities from acshomeservices.com service area menu */
  var cities={
    hills:['Tampa','Apollo Beach','Balm','Brandon','Carrollwood','Dover','Durant','Gibsonton','Lithia','Lutz','Mango','Odessa','Plant City','Riverview','Ruskin','Seffner','Sun City Center','Sydney','Thonotosassa',"Town 'n' Country",'Valrico','Wimauma'],
    pinellas:['Clearwater','Clearwater Beach','Bay Pines','Bellair Beach','Crystal Beach','Dunedin','Indian Rocks Beach','Largo','Oldsmar','Ozona','Palm Harbor','Pinellas Park','Safety Harbor','Saint Petersburg','Seminole','Tarpon Springs'],
    sarasota:['Sarasota','Englewood','Laurel','Nokomis','North Port','Osprey','Venice'],
    manatee:['Bradenton','Anna Maria','Bradenton Beach','Cortez','Ellenton','Holmes Beach','Longboat Key','Myakka City','Oneco','Palmetto','Parrish','Tallevast','Terra Ceia'],
    pasco:['Wesley Chapel','Aripeka','Crystal Springs','Dade City','Holiday','Hudson','Lacoochee','Land O Lakes','New Port Richey','Port Richey','Saint Leo','San Antonio','Spring Hill','Trilby','Zephyrhills'],
    polk:['Lakeland']
  };
  if($('c-hills')){
    Object.keys(cities).forEach(function(k){$('c-'+k).innerHTML=cities[k].map(function(c){return '<span class="city"><i><svg class="ico"><use href="#i-pin"/></svg></i>'+c+'</span>'}).join('')+'<span class="city"><i><svg class="ico"><use href="#i-check"/></svg></i>&amp; surrounding areas</span>'});
    var ct=all('.ctabs button');
    ct.forEach(function(b){b.addEventListener('click',function(){ct.forEach(function(x){x.setAttribute('aria-selected','false');$('c-'+x.dataset.c).classList.remove('on')});b.setAttribute('aria-selected','true');$('c-'+b.dataset.c).classList.add('on')})});
  }

  /* park the van on the curve (static placement, recalculated on resize) */
  var road=$('road'),van=$('van');
  if(road&&van){
    var park=function(){
      var W=road.clientWidth,H=road.clientHeight,t=parseFloat(getComputedStyle(van).left)/W;
      // curve: Q from (0,70) ctrl (720,-10) to (1440,70) in a 120-unit-tall viewBox
      var y=(1-t)*(1-t)*70+2*t*(1-t)*(-10)+t*t*70, dy=160*(2*t-1);
      var ypx=y*H/120, slope=(dy*H/120)/W;
      van.style.bottom=(H-ypx-5)+'px';
      van.style.transform='translateX(-50%) rotate('+(Math.atan(slope)*180/Math.PI).toFixed(2)+'deg)';
    };
    addEventListener('resize',park);park();
  }
  if($('yr'))$('yr').textContent=new Date().getFullYear();
})();
