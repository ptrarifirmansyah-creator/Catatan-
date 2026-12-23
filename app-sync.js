import config from './firebase-config.js';
const V='https://www.gstatic.com/firebasejs/13.4.0/firebase-';
const [{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(n=>import(V+n+'.js')));
const app=initializeApp(config),auth=A.getAuth(app);
const db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
const koleksi=(uid,nama)=>{const c=F.collection(db,'users',uid,nama);return{
  doc:id=>({set:x=>F.setDoc(F.doc(c,id),x),delete:()=>F.deleteDoc(F.doc(c,id))}),
  onSnapshot:(ok,no)=>F.onSnapshot(c,ok,no)}};
// Foto disimpan sebagai data URL di dalam dokumen tugas (tanpa Firebase Storage)
const foto={delete:async()=>{},upload:async blob=>{
  const id=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(blob)});
  if(id.length>900000)throw 0;return{id}}};
let stop=[];
$('masuk').onclick=()=>auth.currentUser?A.signOut(auth).then(()=>location.reload()):A.signInWithPopup(auth,new A.GoogleAuthProvider()).catch(e=>status('Login gagal: '+e.code));
A.onAuthStateChanged(auth,u=>{
  stop.forEach(f=>f());stop=[];
  $('add').disabled=!u;$('ft').elements.foto.disabled=!u;$('ft').querySelector('.add').disabled=!u;
  $('masuk').textContent=u?'Keluar':'Masuk dengan Google';$('akun').textContent=u?u.email:'';
  if(!u){col=colT=colA=null;data=[];tugas=[];atur=[];status('Masuk dulu untuk melihat dan menyimpan data.');render();return}
  col=koleksi(u.uid,'transaksi');colT=koleksi(u.uid,'tugas');assets=foto;colA=koleksi(u.uid,'atur');
  status('Tersinkron di HP dan laptop.');
  stop=[colA.onSnapshot(s=>{atur=s.docs.map(d=>d.data());render()},()=>status('Anggaran gagal dimuat.')),col.onSnapshot(s=>{data=s.docs.map(d=>d.data());render()},()=>status('Data gagal dimuat. Periksa aturan Firestore.')),
        colT.onSnapshot(s=>{tugas=s.docs.map(d=>d.data());render()},()=>status('Tugas gagal dimuat.'))];
});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
