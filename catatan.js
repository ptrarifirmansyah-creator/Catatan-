// Second Brain: catatan disimpan di koleksi 'atur' milik akun (tipe: catatan)
(()=>{
const el=id=>document.getElementById(id),f=el('n-form').elements;
let buka=null,yakin=false,aktif=false,peta=false;
const semua=()=>atur.filter(x=>x.tipe==='catatan').sort((a,b)=>b.ubah-a.ubah);
const tautan=t=>[...t.matchAll(/\[\[([^\]]+)\]\]/g)].map(m=>m[1].trim().toLowerCase());
const cari=j=>semua().find(n=>n.judul.toLowerCase()===j.toLowerCase());
// Markdown ringkas; teks di-escape lebih dulu agar aman
function md(t){return esc(t).split('\n').map(b=>{b=b.replace(/\[\[([^\]]+)\]\]/g,'<button type="button" class="n-taut" data-taut="$1">$1</button>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<i>$1</i>').replace(/`([^`]+)`/g,'<code>$1</code>');
 let m;if(m=b.match(/^(#{1,3}) (.*)/))return`<h${m[1].length+2}>${m[2]}</h${m[1].length+2}>`;if(m=b.match(/^- \[( |x)\] (.*)/i))return`<p>${m[1]===' '?'☐':'☑'} ${m[2]}</p>`;if(m=b.match(/^- (.*)/))return`<p>• ${m[1]}</p>`;return b?`<p>${b}</p>`:'<br>'}).join('')}
function daftar(){const q=el('n-cari').value.toLowerCase(),fl=el('n-folder').value,a=semua();
 const folder=[...new Set(a.map(n=>n.folder).filter(Boolean))];el('n-folder').innerHTML='<option value="">Semua folder</option>'+folder.map(x=>`<option${x===fl?' selected':''}>${esc(x)}</option>`).join('');
 const hasil=a.filter(n=>(!fl||n.folder===fl)&&[n.judul,n.isi,n.tag,n.folder].join(' ').toLowerCase().includes(q));
 el('n-daftar').innerHTML=hasil.map(n=>`<button type="button" data-buka="${n.id}" aria-current="${n.id===buka}"><b>${esc(n.judul)}</b><small class="m">${esc([n.folder,n.tag&&n.tag.split(',').map(t=>'#'+t.trim()).join(' ')].filter(Boolean).join(' · '))}</small></button>`).join('')||`<p class="m">${a.length?'Tidak ada yang cocok.':'Belum ada catatan.'}</p>`}
function graf(){const a=semua();if(!a.length)return'<p class="m">Belum ada catatan untuk dipetakan.</p>';
 const pos=new Map(a.map((n,i)=>{const s=i/a.length*Math.PI*2-Math.PI/2;return[n.judul.toLowerCase(),[300+(a.length>1?220*Math.cos(s):0),210+(a.length>1?160*Math.sin(s):0),n,0]]}));
 let garis='';for(const [,p] of pos)for(const t of tautan(p[2].isi)){const q=pos.get(t);if(q&&q!==p){garis+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;p[3]++;q[3]++}}
 return`<svg viewBox="0 0 600 420" aria-label="Peta hubungan catatan">${garis}${[...pos.values()].map(([x,y,n,d])=>`<g data-buka="${n.id}" tabindex="0" role="button" aria-label="${esc(n.judul)}"><circle cx="${x}" cy="${y}" r="${Math.min(24,9+d*3)}"/><text x="${x}" y="${y+38}">${esc(n.judul.slice(0,18))}</text></g>`).join('')}</svg><p class="m">Garis muncul kalau sebuah catatan menulis [[Judul catatan lain]].</p>`}
function gambar(){if(!aktif)return;daftar();el('n-peta').hidden=!peta;el('n-kerja').hidden=peta;if(peta)el('n-peta').innerHTML=graf();el('n-mode').textContent=peta?'Kembali ke catatan':'Lihat peta hubungan';pratinjau()}
function pratinjau(){const j=f.judul.value.trim().toLowerCase(),balik=j?semua().filter(n=>n.id!==buka&&tautan(n.isi).includes(j)):[];
 el('n-lihat').innerHTML=(f.isi.value?md(f.isi.value):'<p class="m">Pratinjau muncul di sini.</p>')+(balik.length?'<p class="m">Disebut di: '+balik.map(n=>`<button type="button" class="n-taut" data-buka="${n.id}">${esc(n.judul)}</button>`).join(' ')+'</p>':'');el('n-hapus').hidden=!buka}
function isi(n){buka=n?.id||null;yakin=false;el('n-hapus').textContent='Hapus';el('n-form').reset();if(n)for(const k of['judul','folder','tag','isi'])f[k].value=n[k]||'';el('n-pesan').textContent='';peta=false;gambar()}
function simpan(n){if(!colA){el('n-pesan').textContent='Masuk dengan Google dulu.';return false}colA.doc(n.id).set(n).catch(gagal);return true}
el('brain').addEventListener('click',e=>{const b=e.target.closest('[data-buka],[data-taut],button');if(!b)return;const d=b.dataset;
 if(d.buka)isi(semua().find(n=>n.id===d.buka));
 else if(d.taut){const n=cari(d.taut);if(n)isi(n);else{isi();f.judul.value=d.taut;pratinjau()}}
 else if(b.id==='n-baru')isi();else if(b.id==='n-mode'){peta=!peta;gambar()}
 else if(b.id==='n-hapus'&&buka){if(!yakin){yakin=true;b.textContent='Yakin hapus?'}else{colA.doc(buka).delete().catch(gagal);isi()}}});
el('n-peta').addEventListener('keydown',e=>{const g=e.target.closest('g');if(g&&e.key==='Enter')isi(semua().find(n=>n.id===g.dataset.buka))});
el('n-form').onsubmit=e=>{e.preventDefault();const n={id:buka||'cat-'+Date.now(),tipe:'catatan',judul:f.judul.value.trim(),folder:f.folder.value.trim(),tag:f.tag.value.trim(),isi:f.isi.value,ubah:Date.now()};
 const kembar=cari(n.judul);if(kembar&&kembar.id!==n.id){el('n-pesan').textContent='Judul itu sudah dipakai catatan lain.';return}
 buka=n.id;if(simpan(n)){el('n-pesan').textContent='Catatan disimpan.';gambar()}};
el('n-ide').onsubmit=e=>{e.preventDefault();const t=el('n-teks').value.trim();if(!t)return;
 if(simpan({id:'cat-'+Date.now(),tipe:'catatan',judul:t.slice(0,40)+' · '+new Date().toLocaleTimeString('id-ID'),folder:'Ide',tag:'',isi:t,ubah:Date.now()})){el('n-teks').value='';gambar()}};
el('n-cari').oninput=daftar;el('n-folder').onchange=daftar;el('n-form').addEventListener('input',pratinjau);
window.brainAktif=v=>{aktif=v;if(!colA&&buka)isi();if(v)gambar()};
})();
