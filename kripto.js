// Harga publik dari Market Data WebSocket Indodax. Token di bawah adalah token publik di dokumentasi resmi, bukan API key akun.
(()=>{
const URL_WS='wss://ws3.indodax.com/ws/',TOKEN='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE5NDY2MTg0MTV9.UR1lBM6Eqh0yWz-PVirw1uPCxe60FdchR8eNVdsskeo';
const KOIN={btcidr:['BTC','Bitcoin','#f7931a'],ethidr:['ETH','Ethereum','#627eea'],solidr:['SOL','Solana','#9945ff']},SELANG=[[15,'15 dtk'],[30,'30 dtk'],[60,'1 mnt'],[300,'5 mnt'],[900,'15 mnt']];
let lebar=30;
const el=id=>document.getElementById(id),harga={},lilin={}; // lilin per koin dan per interval, semua diisi sekaligus
let ws,aktif=false,pilih='btcidr',coba=0,timer,detak,jadwal=0;
const idr=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
const info=t=>el('k-status').textContent=t;
function tick(p,t,v){const h=harga[p]||(harga[p]={});if(t<(h.t||0))return;h.t=t;h.last=v;for(const [w] of SELANG){const a=lilin[p+w]||(lilin[p+w]=[]),k=Math.floor(t/w),x=a.at(-1);
 if(x&&x.k===k){x.h=Math.max(x.h,v);x.l=Math.min(x.l,v);x.c=v}else{a.push({k,o:v,h:v,l:v,c:v});if(a.length>60)a.shift()}}}
function terima(e){for(const baris of String(e.data).split('\n')){let m;try{m=JSON.parse(baris)}catch(x){continue}
 if(m.id===1&&m.result){coba=0;info('Terhubung ke Indodax');['market:summary-24h',...Object.keys(KOIN).map(p=>'chart:tick-'+p)].forEach((c,i)=>ws.send(JSON.stringify({method:1,params:{channel:c},id:i+2})));continue}
 const r=m.result;if(!r?.data?.data)continue;
 for(const d of r.data.data){if(r.channel==='market:summary-24h'){const [p,t,last,low,high,lalu]=d;if(!KOIN[p])continue;Object.assign(harga[p]||(harga[p]={}),{low:+low,high:+high,lalu:+lalu});tick(p,+t,+last)}
  else{const p=r.channel.slice(11);if(KOIN[p])tick(p,+d[0],+d[2])}}
 nanti()}}
function sambung(){if(!aktif||document.hidden||ws)return;info('Menyambung ke Indodax…');const s=ws=new WebSocket(URL_WS);
 s.onopen=()=>{s.send(JSON.stringify({params:{token:TOKEN},id:1}));detak=setInterval(()=>s.send(JSON.stringify({method:7,id:99})),25000)};
 s.onmessage=terima;s.onerror=()=>s.close();
 s.onclose=()=>{if(ws!==s)return;ws=null;clearInterval(detak);info('Terputus. Mencoba lagi…');timer=setTimeout(sambung,Math.min(30000,2000*2**coba++))}}
function putus(){clearTimeout(timer);clearInterval(detak);const s=ws;ws=null;s?.close()}
const nanti=()=>jadwal||(jadwal=setTimeout(()=>{jadwal=0;gambar()},400));
function grafik(){const a=lilin[pilih+lebar]||[];if(!a.length)return'<p class="k-redup">Menunggu transaksi pertama…</p>';
 const hi=Math.max(...a.map(x=>x.h)),lo=Math.min(...a.map(x=>x.l)),y=v=>hi===lo?80:8+(hi-v)/(hi-lo)*144;
 return`<svg viewBox="0 0 600 160" role="img" aria-label="Grafik harga ${KOIN[pilih][1]}">${a.map((x,i)=>{const X=600-(a.length-i)*10+5,c=x.c>=x.o?'#0ecb81':'#f6465d';return`<path d="M${X} ${y(x.h)}V${y(x.l)}" stroke="${c}"/><rect x="${X-3}" y="${y(Math.max(x.o,x.c))}" width="6" height="${Math.max(1.5,Math.abs(y(x.o)-y(x.c)))}" fill="${c}"/>`}).join('')}</svg><div class="k-baris k-redup"><span>Terendah ${idr(lo)}</span><span>Tertinggi ${idr(hi)}</span></div>`}
function gambar(){if(!aktif)return;
 const beli=atur.filter(x=>x.tipe==='beli').sort((a,b)=>b.tgl.localeCompare(a.tgl));
 let modal=0,nilai=0,lengkap=true;for(const b of beli){modal+=b.rupiah;const l=harga[b.koin]?.last;if(l)nilai+=b.rupiah/b.harga*l;else lengkap=false}
 nilai=Math.round(nilai);const laba=nilai-modal,ada=beli.length&&lengkap;
 el('k-saldo').innerHTML=`<small class="k-redup">Nilai portofolio catatanmu</small><b>${ada?rp(nilai):beli.length?'Menunggu harga…':rp(0)}</b><div class="k-baris"><span>Modal ${rp(modal)}</span>${ada?`<span class="${laba>=0?'naik':'turun'}">${laba>=0?'Untung':'Rugi'} ${rp(Math.abs(laba))} (${(laba/modal*100).toFixed(2)}%)</span>`:''}</div>`;
 el('k-koin').innerHTML=Object.entries(KOIN).map(([p,[kode,nama,warna]])=>{const h=harga[p]||{},ubah=h.lalu?(h.last-h.lalu)/h.lalu*100:null;return`<button class="k-kartu" data-koin="${p}" aria-pressed="${p===pilih}"><span class="k-ikon" style="background:${warna}">${kode[0]}</span><span class="k-redup">${kode}/IDR · ${nama}</span><b>${h.last?idr(h.last):'…'}</b>${ubah===null?'':`<span class="${ubah>=0?'naik':'turun'}">${ubah>=0?'▲':'▼'} ${Math.abs(ubah).toFixed(2)}% (24 jam)</span>`}</button>`}).join('');
 el('k-judul').textContent=KOIN[pilih][0]+'/IDR · lilin '+SELANG.find(x=>x[0]===lebar)[1];el('k-selang').innerHTML=SELANG.map(([w,n])=>`<button type="button" data-selang="${w}" aria-pressed="${w===lebar}">${n}</button>`).join('');el('k-grafik').innerHTML=grafik();
 const q={};for(const b of beli){const t=q[b.koin]||(q[b.koin]={r:0,j:0});t.r+=b.rupiah;t.j+=b.rupiah/b.harga}
 el('k-riwayat').innerHTML=Object.entries(q).map(([p,t])=>`<p><b>${KOIN[p][0]}</b> ${sembunyi?'••••':t.j.toFixed(8)} · harga rata-rata ${rp(Math.round(t.r/t.j))}</p>`).join('')+(beli.map(b=>`<div class="k-baris k-item"><span>${b.tgl.split('-').reverse().join('/')} · ${KOIN[b.koin][0]} · ${rp(b.rupiah)}<small class="k-redup"> di harga ${idr(b.harga)}</small></span><button data-kh="${b.id}">${el('k-riwayat').dataset.yakin===b.id?'Yakin?':'Hapus'}</button></div>`).join('')||'<p class="k-redup">Belum ada pembelian tercatat.</p>')}
el('kripto').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.selang){lebar=+b.dataset.selang;gambar()}
 else if(b.dataset.koin){pilih=b.dataset.koin;el('k-form').elements.koin.value=pilih;gambar()}
 else if(b.dataset.kh){const r=el('k-riwayat');if(r.dataset.yakin===b.dataset.kh){delete r.dataset.yakin;colA?.doc(b.dataset.kh).delete().catch(gagal)}else r.dataset.yakin=b.dataset.kh;gambar()}});
el('k-form').onsubmit=e=>{e.preventDefault();const g=e.target.elements;if(!colA){el('k-pesan').textContent='Masuk dengan Google dulu.';return}
 const id='beli-'+Date.now();colA.doc(id).set({id,tipe:'beli',koin:g.koin.value,tgl:g.tgl.value,rupiah:+g.rupiah.value,harga:+g.harga.value}).catch(gagal);
 el('k-pesan').textContent='Pembelian dicatat.';g.rupiah.value='';g.harga.value=''};
el('k-form').elements.tgl.value=iso(new Date());
document.addEventListener('visibilitychange',()=>document.hidden?putus():sambung());
window.kriptoAktif=v=>{aktif=v;if(v){sambung();gambar()}else putus()};
})();
