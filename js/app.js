
(function(){
var U=window.UNI,$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var store={get:function(k,d){try{var v=localStorage.getItem('lu_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem('lu_'+k,JSON.stringify(v))}catch(e){}}};
var root=document.documentElement,theme=document.body.dataset.theme,calm=/loud|tired/.test(theme);
var mobile=matchMedia('(max-width:820px)').matches,fine=matchMedia('(pointer:fine)').matches;
var sys=matchMedia('(prefers-reduced-motion:reduce)').matches;
var mode=store.get('motion',sys?'reduced':'full');root.dataset.motion=mode;if(store.get('motion'))root.dataset.user=1;
var cols=['#f2d4d4','#d9a5ab','#f6e1e6','#d3e0b4','#c9dff0','#efdcb8','#d6cbe6','#f6d6bf'];
function rnd(a,b){return a+Math.random()*(b-a)}
function petal(){var p=document.createElement('span');p.className='petal';var s=rnd(9,18);p.style.cssText='left:'+rnd(0,100)+'vw;width:'+s+'px;height:'+s*.8+'px;background:'+cols[Math.random()*cols.length|0]+';--dx:'+rnd(-70,70)+'px;animation-duration:'+rnd(12,26)+'s';p.addEventListener('animationend',function(){p.remove()});document.body.appendChild(p)}
var timer;function rain(){clearInterval(timer);$$('.petal').forEach(function(p){p.remove()});var m=root.dataset.motion;if(m==='minimal')return;var n=m==='reduced'?4:(mobile?7:12);if(calm)n=Math.ceil(n/2);for(var i=0;i<n;i++)setTimeout(petal,i*600);timer=setInterval(petal,(m==='reduced'?4:1.6)*1000*(calm?1.6:1)*(mobile?1.4:1))}
rain();
function burst(el,n){if(!el||root.dataset.motion==='minimal')return;n=Math.min(n||(mobile?14:24),root.dataset.motion==='reduced'?8:40);var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(var i=0;i<n;i++){var p=document.createElement('span'),s=rnd(8,15);p.className='petal';p.style.cssText='top:'+y+'px;left:'+x+'px;width:'+s+'px;height:'+s*.8+'px;background:'+cols[i%cols.length]+';animation:none;z-index:200';document.body.appendChild(p);var a=rnd(0,6.28),d=rnd(50,170);p.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d-40)+'px) rotate('+rnd(90,300)+'deg)',opacity:1,offset:.45},{transform:'translate('+Math.cos(a)*d*1.2+'px,'+(Math.sin(a)*d+240)+'px) rotate(500deg)',opacity:0}],{duration:rnd(1800,2800),easing:'ease-out'}).onfinish=function(){this.effect.target.remove()}}}
/* cursor */
if(fine&&!sys){var g=document.createElement('div');g.className='glow';document.body.appendChild(g);var last=0;addEventListener('pointermove',function(e){if(root.dataset.motion!=='full'){g.style.display='none';return}g.style.display='';g.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';var t=Date.now();if(t-last>140){last=t;var p=document.createElement('span');p.className='petal';p.style.cssText='top:'+e.clientY+'px;left:'+e.clientX+'px;width:8px;height:6px;background:'+cols[t%8]+';z-index:59;animation:none';document.body.appendChild(p);p.animate([{transform:'translate(0,0)',opacity:.8},{transform:'translate('+rnd(-20,20)+'px,40px) rotate(160deg)',opacity:0}],{duration:900}).onfinish=function(){p.remove()}}g.classList.toggle('big',!!e.target.closest('a,button,label,summary'))})}
/* reveal + scroll */
var io='IntersectionObserver'in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12}):null;
$$('.reveal').forEach(function(el){io?io.observe(el):el.classList.add('in')});
if(!io)$$('.reveal').forEach(function(e){e.classList.add('in')});
addEventListener('scroll',function(){if(root.dataset.motion==='full'){var y=scrollY;$$('.cloud').forEach(function(c,i){c.style.marginTop=(y*(.04+i*.03))+'px'})}},{passive:true});
/* nav */
var bg=$('.burger'),ul=$('nav ul');if(bg)bg.onclick=function(){var o=ul.classList.toggle('open');bg.setAttribute('aria-expanded',o)};
$$('a[href$=".html"]').forEach(function(a){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||a.target)return;if(root.dataset.motion==='minimal')return;e.preventDefault();document.body.classList.add('leaving');setTimeout(function(){location.href=a.href},260)})});
addEventListener('pageshow',function(){document.body.classList.remove('leaving')});
/* motion select */
var ms=$('#motion');if(ms){ms.value=mode;ms.onchange=function(){root.dataset.motion=ms.value;root.dataset.user=1;store.set('motion',ms.value);rain()}}
/* music */
var mb=$('#music'),ctx,nodes=[],audio,playing=false,muted=store.get('muted',false);
function pad(){ctx=new(window.AudioContext||window.webkitAudioContext)();var m=ctx.createGain();m.gain.value=0;m.connect(ctx.destination);var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=700;f.connect(m);[130.8,196,261.6,329.6].forEach(function(fr,i){var o=ctx.createOscillator(),gg=ctx.createGain(),l=ctx.createOscillator(),lg=ctx.createGain();o.type='sine';o.frequency.value=fr;gg.gain.value=.12;l.frequency.value=.05+i*.03;lg.gain.value=.06;l.connect(lg);lg.connect(gg.gain);o.connect(gg);gg.connect(f);o.start();l.start()});nodes=[m]}
function vol(v){if(audio)audio.volume=v;if(nodes[0])nodes[0].gain.linearRampToValueAtTime(v*.5,ctx.currentTime+1.5)}
function sync(){if(mb){mb.setAttribute('aria-pressed',playing&&!muted);mb.textContent=!playing?'♪ Play music':muted?'🔇 Unmute':'♪ Pause';}}
function start(){if(playing)return;playing=true;store.set('music',true);audio=new Audio('assets/ambient.mp3');audio.loop=true;audio.volume=0;audio.onerror=function(){audio=null;if(!ctx)pad();vol(muted?0:.6)};audio.play().then(function(){vol(muted?0:.6)}).catch(function(){if(!audio||audio.error){audio=null;if(!ctx)pad();vol(muted?0:.6)}});sync()}
if(mb){sync();mb.onclick=function(){if(!playing)start();else{muted=!muted;store.set('muted',muted);vol(muted?0:.6)}sync()};
var mm=$('#mute');if(mm)mm.onclick=function(){if(!playing)return;if(audio){audio.pause();audio=null}if(ctx){ctx.close();ctx=null;nodes=[]}playing=false;store.set('music',false);sync()}}
/* reminder flip cards */
var rc=$('#reminders');if(rc&&U&&U.reminders)U.reminders.forEach(function(r,i){var b=document.createElement('button');b.className='flip reveal';b.setAttribute('aria-pressed','false');b.style.setProperty('--c',cols[i%8]+'cc');b.innerHTML='<span><i><b>'+r[0]+'</b></i><i>'+r[1]+'</i></span>';b.onclick=function(){var p=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',p);if(p)burst(b,6)};rc.appendChild(b);io&&io.observe(b);b.classList.add('in')});
/* hidden flowers */
var fl=$('#flowers');if(fl&&U&&U.notes){var note=$('#note');U.notes.forEach(function(n,i){var b=document.createElement('button');b.className='flower';b.style.animationDelay=i*.7+'s';b.textContent=['🌷','🌼','🌸','🪻','🌻','🌺'][i%6];b.setAttribute('aria-label','Hidden flower '+(i+1));b.onclick=function(){if(note)note.textContent=n;burst(b,6)};fl.appendChild(b)})}
/* letters */
var gd=$('#garden'),dlg=$('#letter');
if(gd&&dlg&&U&&U.letters){
var read=store.get('read',{});
U.letters.forEach(function(l){
var b=document.createElement('button');
b.className='env reveal in'+(read[l.id]?' read':'');
b.style.setProperty('--c',l.color);
b.setAttribute('aria-label','Open letter: '+l.mood);
b.innerHTML='<span class="body"><span class="flap"></span><span class="seal">'+l.seal+'</span></span><small>'+l.mood+'</small>';
b.onclick=function(){
b.classList.add('read');read[l.id]=1;store.set('read',read);
$('#lt').textContent=l.title;
$('#lb').innerHTML=l.body.map(function(p){return'<p>'+p.replace(/</g,'&lt;')+'</p>'}).join('');
dlg.dataset.from=l.id;burst(b);
if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
var t=$$('#lb p');t.forEach(function(p,i){p.style.cssText='opacity:0;transition:opacity 1.2s '+(.5+i*.7)+'s';requestAnimationFrame(function(){requestAnimationFrame(function(){p.style.opacity=1})})});
setTimeout(function(){burst($('#lt'),10)},500)
};
gd.appendChild(b)
});
var close=$('#close');
if(close)close.onclick=function(){if(dlg.close)dlg.close();else dlg.removeAttribute('open')};
dlg.addEventListener('click',function(e){if(e.target===dlg&&dlg.close)dlg.close()})
}
/* seven-day journey */
var jr=$('#days');
if(jr&&U&&U.dayNames&&U.tasks){
var st=store.get('tasks',{}),dayTitles=[
"Let's make our first reel! 🌷",
"We did great yesterday. Let's do Day 2!",
"Look at us go! Ready for Day 3?",
"We're halfway there. Let's keep going!",
"One step closer. Let's do Day 5!",
"Look how far we've come. Almost there!",
"It's time to share our little creation!"
];
var petals=$$('#bloom ellipse');
function upd(){
var tot=0,done=0;
U.dayNames.forEach(function(n,d){
var c=0;
U.tasks.forEach(function(t,i){if(st[d+'_'+i])c++});
tot+=U.tasks.length;done+=c;
var s=$('#dc'+d);
if(s)s.textContent=c+'/'+U.tasks.length+(c===U.tasks.length?' ✿':'');
if(petals[d]){petals[d].style.opacity=.15+.85*c/U.tasks.length;petals[d].style.transform='rotate('+(d*51.4)+'deg) scale('+( .6+.4*c/U.tasks.length)+')'}
});
var pct=tot?Math.round(done/tot*100):0;
var fill=$('#fill'),label=$('#pct'),final=$('#final');
if(fill)fill.style.width=pct+'%';
if(label)label.textContent=pct+'% completed. No rush, we’re doing this together.';
if(final)final.hidden=done<tot;
}
U.dayNames.forEach(function(n,d){
var det=document.createElement('details');
det.className='day reveal in';
var title=dayTitles[d]||n;
var h='<summary><span>Day '+(d+1)+': '+title+'</span><span id="dc'+d+'"></span></summary>';
U.tasks.forEach(function(t,i){
var k=d+'_'+i;
h+='<label class="task"><input type="checkbox" data-k="'+k+'"'+(st[k]?' checked':'')+'><span class="box" aria-hidden="true">✓</span><span>'+t+'<em>'+U.slots[i%U.slots.length]+'</em></span></label>'
});
det.innerHTML=h;
jr.appendChild(det);
$$('input',det).forEach(function(cb){
cb.onchange=function(){
st[cb.dataset.k]=cb.checked;store.set('tasks',st);upd();
if(cb.checked){
burst(cb.nextElementSibling,5);
var all=U.tasks.every(function(t,i){return st[d+'_'+i]});
if(all)burst(det.querySelector('summary'),22)
}
}
})
});
upd()
}
})();
