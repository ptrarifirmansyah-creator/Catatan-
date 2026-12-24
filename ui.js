// Lapisan tampilan saja: tidak menyentuh data, login, atau database
(()=>{
const q=s=>document.querySelector(s),diam=matchMedia('(prefers-reduced-motion: reduce)').matches;
const G=window.gsap,ST=window.ScrollTrigger,M=window.Motion,gerak=!diam;
if(G&&ST)G.registerPlugin(ST);
// Lenis: satu loop saja, lewat ticker GSAP
if(gerak&&window.Lenis&&G&&ST){const lenis=new Lenis({autoRaf:false,prevent:n=>!!n.closest?.('dialog,.scroll')});
 lenis.on('scroll',ST.update);const tik=t=>lenis.raf(t*1000);G.ticker.add(tik);G.ticker.lagSmoothing(0);
 addEventListener('pagehide',e=>{if(!e.persisted){G.ticker.remove(tik);lenis.destroy()}})}
const atas=q('.top'),gulir=()=>atas.classList.toggle('turun',scrollY>8);addEventListener('scroll',gulir,{passive:true});gulir();
// Judul muncul per kata (GSAP)
function kata(el){if(!gerak||!G||!ST||!el.offsetParent)return;const teks=el.textContent;el.setAttribute('aria-label',teks);
 el.textContent='';const s=teks.split(/(?<= )/).map(w=>{const x=document.createElement('span');x.className='kata';x.textContent=w;x.ariaHidden=true;el.append(x);return x});
 G.from(s,{opacity:0,y:18,duration:.55,ease:'power3.out',stagger:.09,scrollTrigger:{trigger:el,start:'top 80%',once:true}})}
// Card masuk dan hover (Motion)
const sudah=new Set();
function kartu(el,kunci,i){if(!gerak||!M)return;if(!el.dataset.hover){el.dataset.hover=1;M.hover(el,()=>{M.animate(el,{y:-3},{duration:.2});return()=>M.animate(el,{y:0},{duration:.2})})}
 if(sudah.has(kunci))return;sudah.add(kunci);el.style.opacity=0;M.inView(el,()=>{M.animate(el,{opacity:[0,1],y:[18,0]},{duration:.5,delay:Math.min(i,4)*.07,ease:'easeOut'})},{amount:.1})}
let judulLama='',jadwal=0;
function hias(){jadwal=0;const h=q('#judul'),t=h.textContent,dash=t==='Dashboard';
 q('.intro').hidden=!dash||(typeof col!=='undefined'&&!!col);
 if(t&&t!==judulLama){judulLama=t;kata(h)}
 document.querySelectorAll('#isi h2').forEach(e=>{if(!sudah.has('h'+e.textContent)&&e.offsetParent){sudah.add('h'+e.textContent);kata(e)}});
 document.querySelectorAll('#isi .card,#cepat,#ft').forEach((e,i)=>{if(!e.hidden)kartu(e,(e.id||t)+i,i)});
 document.querySelectorAll('.prog').forEach((e,i)=>{const k='p'+t+i;if(!gerak||!M||sudah.has(k)||!e.offsetWidth)return;sudah.add(k);e.style.transformOrigin='left';M.animate(e,{scaleX:[0,1]},{duration:.8,ease:'easeOut'})});
 ST?.refresh()}
const nanti=()=>jadwal||(jadwal=requestAnimationFrame(hias));
new MutationObserver(()=>{ST?.getAll().forEach(t=>{if(!t.trigger?.isConnected)t.kill()});nanti()}).observe(q('#isi'),{childList:true});
kata(q('.intro .besar'));if(gerak&&G&&ST)G.from('.intro .dukung',{opacity:0,y:20,duration:.7,stagger:.15,scrollTrigger:{trigger:'.intro',start:'top 80%',once:true}});
nanti();document.fonts?.ready.then(()=>ST?.refresh());addEventListener('load',()=>ST?.refresh());
// Toast dan status
let waktu;const toast=(p,galat)=>{const el=q('#toast');el.textContent=p;el.className='tampil'+(galat?' galat':'');clearTimeout(waktu);waktu=setTimeout(()=>el.className='',2800)};
const pantau=(el,f)=>{const jalan=()=>f(el.textContent);new MutationObserver(jalan).observe(el,{childList:true,characterData:true,subtree:true});jalan()};
pantau(q('#status'),t=>{q('#status').classList.toggle('muat',/^(Menyambungkan|Mengunggah)/.test(t));if(/gagal/i.test(t))toast(t,true)});
pantau(q('#hasilcepat'),t=>{if(/dicatat[,:]/.test(t))toast(t)});
q('#f').addEventListener('submit',()=>toast('Transaksi disimpan'));
q('#fa').addEventListener('submit',()=>toast('Batas anggaran disimpan'));
q('#fg').addEventListener('submit',()=>toast('Target tabungan disimpan'));
// Layar pembuka untuk pengguna yang belum login
const layar=q('#sambut'),tampil=v=>{layar.hidden=!v;q('main').inert=v;q('.top').inert=v;document.body.style.overflow=v?'hidden':''};
pantau(q('#status'),t=>{if(t.startsWith('Masuk dulu'))tampil(true);if(t.startsWith('Login gagal'))q('#sambut-pesan').textContent=t});
new MutationObserver(()=>{if(q('#masuk').textContent==='Keluar')tampil(false)}).observe(q('#masuk'),{childList:true});
q('#mulai-masuk').onclick=()=>q('#masuk').click();
})();
