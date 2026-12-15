'use strict';
const $ = (s, parent = document) => parent.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const en = document.documentElement.lang === 'en';
const revision = id => id==='pillow' ? '?v=2' : '';
const library = (en ? [
  ['sweater','New sweater','Trixie wearing a blue and brown striped sweater'],
  ['nap','Sweet dreams','Trixie asleep with her head tilted'],
  ['ears','You called?','Trixie looking up with her ears perked'],
  ['cuddle','Sit with me','Trixie with her front paws stretched out'],
  ['hello','Hello there!','Trixie peeking out with the tip of her tongue showing'],
  ['sunlight','That look!','Sunlight catching Trixie’s golden fur'],
  ['blanket','Cozy corner','Trixie sitting with her paws tucked in'],
  ['dinner','Dinner time','Trixie turning to look up at dinner'],
  ['book','My memoir','Trixie in glasses reading a yellow book with her face on the cover'],
  ['run','Catch me!','Trixie racing toward the camera, paws in the air'],
  ['pillow','Still awake…','A very sleepy Trixie trying to keep both eyes open'],
  ['peek','No peeking!','Trixie squatting in a striped sweater, her fluffy tail sticking out'],
  ['chin','Five more minutes','Trixie resting her chin beside one paw']
] : [
  ['sweater','新毛衣好看吗','穿着蓝棕条纹毛衣，托着两只小爪子的 Trixie'],
  ['nap','呼噜呼噜','歪着脑袋、闭眼打盹的 Trixie'],
  ['ears','你叫我呀？','竖着大耳朵，抬头望着你的 Trixie'],
  ['cuddle','陪你坐一会儿','伸着小爪子趴在一旁的 Trixie'],
  ['hello','我来啦！','九月刚到家、露出小舌头的 Trixie'],
  ['sunlight','这小眼神','阳光照亮了 Trixie 金色的毛尖'],
  ['blanket','小小一团','坐在小毯子上的 Trixie'],
  ['dinner','开饭啦','穿条纹衫的 Trixie 在饭前回头看'],
  ['book','这是我的自传','Trixie 戴着眼镜，翻看一本封面上有自己的黄皮书'],
  ['run','追得上我吗？','小爪子腾空，向镜头飞奔的 Trixie'],
  ['pillow','我还没睡…','趴着眯起眼睛、快睡着的 Trixie'],
  ['peek','不许偷看！','Trixie 穿着条纹衫蹲下来，毛茸茸的尾巴翘在身后'],
  ['chin','再躺五分钟','Trixie 趴着，眼睛睁得圆溜溜的']
]).map(([id, title, alt]) => ({id, title, alt, src:'photos/'+id+'.webp'+revision(id)}));
// Keep the former dinner sticker in the library for people who saved it.
const photos = ['ears','nap','sunlight','chin','book','run','pillow','peek','sweater','hello','cuddle','blanket'].map(id=>library.find(p=>p.id===id));
const fullAlbum = document.body.classList.contains('full-album');
const months = en ? [
  ['april','My first little woof','I was born in April. Picture a tiny ball of honey-colored fluff with two soft ears and four little paws.','Illustration of baby Trixie wrapped in a blanket'],
  ['hello','Home at last','I came home in September. That’s me peeking out beside the sofa, just tall enough to see who’s coming.','Trixie at home in September'],
  ['blanket','A spot of my own','The sofa is enormous, but this little blanket fits me just right. One turn, a little tuck, and I’m all curled up.','Trixie sitting with her paws tucked in'],
  ['sweater','Sweater weather','One brown stripe, one blue stripe, and two little paws sticking out of my sleeves. How do I look?','Trixie in her striped sweater']
] : [
  ['april','四月的第一声汪','我在四月出生。那时候，我的小爪子还没一朵花大呢。','插画里的小 Trixie 裹在毯子里'],
  ['hello', '我到家啦！', '九月，我到家了。看，沙发边探出个小脑袋，正踮起脚尖看你呢。','刚到家的 Trixie'],
  ['blanket', '这块小毯子归我了', '沙发那么大，我偏偏相中了旁边的小毯子。转个圈，团一团，刚好装下一只我。','Trixie 坐在自己的小毯子上'],
  ['sweater','条纹衫里的小爪子','蓝一道，棕一道，袖口还冒出两只小爪子。穿好毛衣，今天也要拍张照！','穿着条纹毛衣的 Trixie']
];
const faves = $('#faves'), viewer = $('#viewer'), favButton = $('#favorites');
const key = 'trixie-favorites-v1';

let saved = new Set(), stored = true;
function readFavorites(){
  if (!stored) return;
  try {
    const ids = JSON.parse(localStorage.getItem(key) || '[]');
    if(Array.isArray(ids)) saved = new Set(ids.filter(id=>library.some(p=>p.id===id)));
  } catch { stored = false; }
}
readFavorites();
let current = 0, sequence = photos, timer, toastTimer;
function notify(msg){
  const s=$('#status');
  (viewer.open?viewer:faves.open?faves:document.body).append(s);
  s.textContent=msg;
  s.classList.add('notice');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>s.classList.remove('notice'),1700);
}
function icon(id) { return '<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>'; }
function card(p){
  const el=document.createElement('article');
  el.className='card';
  el.dataset.id=p.id;
  el.innerHTML='<button class="open-sticker"><span class="picture"><img loading="lazy"></span><span class="label"></span></button><button class="like">'+icon('heart')+'</button>';
  const img=$('img',el);
  img.src=p.src;
  img.alt=p.alt;
  $('.label',el).textContent=p.title;
  $('.open-sticker',el).addEventListener('click',()=>openViewer(p.id));
  $('.like',el).addEventListener('click',()=>toggle(p.id));
  return el;
}
function setLike(button,photo){
  const on=saved.has(photo.id);
  button.setAttribute('aria-pressed',String(on));
  button.setAttribute('aria-label',en ? (on?'Remove from favorites: ':'Add to favorites: ')+photo.title : (on?'取消收藏':'收藏')+'「'+photo.title+'」');
}
function syncFavorites(){
  const b=$('b',favButton);
  b.hidden=!saved.size;
  b.textContent=saved.size;
  const list=library.filter(p=>saved.has(p.id));
  const previous=$('#saved .like:focus')?.closest('article');
  const focusIndex=previous?Array.from($('#saved').children).indexOf(previous):-1;
  $('#saved').replaceChildren(...list.map(card));
  $('#saved').hidden=!list.length;
  $('.empty',faves).hidden=!!list.length;
  if (!stored) $('.collection small').textContent=en?'Favorites will only be kept for this visit.':'当前浏览器只会临时保留收藏。';
  for(const c of $$('.card')){
    setLike($('.like',c),library.find(p=>p.id===c.dataset.id));
  }
  if(viewer.open) setLike($('.like',viewer),sequence[current]);
  if(focusIndex!==-1) ($$('#saved .like')[Math.min(focusIndex,list.length-1)]||$('.close',faves)).focus();
}
function toggle(id){
  if(saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {localStorage.setItem(key,JSON.stringify(Array.from(saved)));}
  catch {stored=false;notify(en?'Saved for this visit.':'收藏暂时保存在这个页面里');}
  syncFavorites();
}
const visiblePhotos = fullAlbum ? photos : photos.slice(0,4);
$('#stickers').append(...visiblePhotos.map(card));
if (!fullAlbum) $('.browse .photo-count').textContent = photos.length;
window.addEventListener('pageshow',e=>{ if(e.persisted){ readFavorites(); syncFavorites(); } });
window.addEventListener('storage',e=>{ if(e.key===key){ readFavorites(); syncFavorites(); } });
syncFavorites();
favButton.addEventListener('click',()=>faves.showModal());
$('.empty a').addEventListener('click',()=>faves.close());
for(const dialog of [faves,viewer]){
  $('.close',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{ if(event.target===dialog) dialog.close(); });
}
function render(){
  const p=sequence[current];
  $('#big').src=p.src;
  $('#big').alt=p.alt;
  $('#caption').textContent=p.title;
  $('#info').textContent=sequence.length>1 ? (current+1)+' / '+sequence.length : '';
  $('#pause').hidden=sequence.length<2;
  for(const arrow of $$('.stage button')) arrow.style.visibility=sequence.length>1?'visible':'hidden';
  setLike($('.like',viewer),p);
  for(const b of $$('.stage button, #pause')) b.disabled=sequence.length<2;
}
function openViewer(id,play=false){
  sequence=faves.open?library.filter(p=>saved.has(p.id)):photos;
  current=sequence.findIndex(p=>p.id===id);
  render();
  viewer.showModal();
  setPlay(play);
}
function setPlay(play){
  clearInterval(timer);
  timer=play && sequence.length>1 ? setInterval(()=>advance(1),3500):null;
  $('#pause').innerHTML=icon(timer?'pause':'play');
  $('#pause').setAttribute('aria-label',en?(timer?'Pause slideshow':'Start slideshow'):(timer?'暂停播放':'自动播放'));
}
function advance(n,manual=false){
  if(manual) setPlay(false);
  current=(current+n+sequence.length)%sequence.length;
  render();
}
$('#autoplay').addEventListener('click',()=>openViewer(photos[0].id,true));
$('.previous').addEventListener('click',()=>advance(-1,true));
$('.next').addEventListener('click',()=>advance(1,true));
$('#pause').addEventListener('click',()=>setPlay(!timer));
$('.like',viewer).addEventListener('click',()=>{
  setPlay(false);
  toggle(sequence[current].id);
  if(faves.open){
    sequence=library.filter(photo=>saved.has(photo.id));
    if(!sequence.length) {viewer.close();return;}
    current%=sequence.length;
    render();
  }
});
viewer.addEventListener('close',()=>{
  setPlay(false);
  if(faves.open) $('.close',faves).focus({preventScroll:true});
});
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    advance(e.key==='ArrowRight'?1:-1,true);
  }
});
let dragStart;
$('#big').addEventListener('touchstart',e=>{dragStart=e.touches.length===1?e.touches[0]:null;},{passive:true});
$('#big').addEventListener('touchend',e=>{
  if(!dragStart) return;
  const dx=e.changedTouches[0].clientX-dragStart.clientX;
  const dy=e.changedTouches[0].clientY-dragStart.clientY;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)) advance(dx>0?-1:1,true);
  dragStart=null;
},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)setPlay(false);});
$('#download').addEventListener('click',()=>{
  setPlay(false);
  const p=sequence[current],a=document.createElement('a');
  a.href='stickers/trixie-'+p.id+'.png'+revision(p.id);
  a.download='Trixie-'+p.title+'.png';
  document.body.append(a);a.click();a.remove();
});
if(!fullAlbum){
  const menu=$$('nav a[href^="#"]'),sections=menu.map(a=>$(a.hash));
  function updateNav(){
    let idx=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<window.innerHeight*.35)idx=i;});
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)idx=sections.length-1;
    if (!sections[idx]) return;
    $('.lang').hash=idx ? sections[idx].id : '';
    menu.forEach((a,i)=>{if(i===idx)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  }
  window.addEventListener('scroll',updateNav,{passive:true});
  window.addEventListener('resize',updateNav);
  updateNav();
  const diaryPhoto=$('.snapshot button');
  diaryPhoto.addEventListener('click',()=>openViewer(diaryPhoto.dataset.id));
  for(const b of $$('.months button')) b.addEventListener('click',()=>{
    const [id,title,copy,alt]=months[Number(b.dataset.month)];
    for(const month of $$('.months button')) month.setAttribute('aria-pressed',String(month===b));
    $('.snapshot img').src=id==='april'?'art/april.svg':'photos/'+id+'.webp';
    $('.snapshot img').alt=alt;
    diaryPhoto.disabled=id==='april';
    diaryPhoto.dataset.id=id;
    diaryPhoto.setAttribute('aria-label',id==='april'?alt:(en?'View sticker':'查看贴纸'));
    $('#page h3').textContent=title;
    $('#page p').textContent=copy;
  });
  const pet=$('#pet'),bubble=$('.voice'),replies=en?['Yay!','More!','Woof!','Love it!']:['摸摸头','好喜欢','抱抱！','嘿嘿～'];
  let turns=0,reset;
  pet.addEventListener('click',()=>{
    clearTimeout(reset);
    pet.classList.remove('petted');
    void pet.offsetWidth;
    pet.classList.add('petted');
    bubble.classList.add('reply');
    $('span',bubble).textContent=replies[turns++%replies.length];
    for(let i=0;i<5;i++){
      const heart=document.createElementNS('http://www.w3.org/2000/svg','svg');
      heart.setAttribute('viewBox','0 0 32 32');
      heart.setAttribute('class','hearts');
      heart.setAttribute('aria-hidden','true');
      heart.innerHTML='<use href="#i-heart"/>';
      heart.style.setProperty('--dx',(i-2)*33+'px');
      heart.style.setProperty('--rot',(i-2)*17+'deg');
      heart.style.animationDelay=i*.085+'s';
      pet.append(heart);
      setTimeout(()=>heart.remove(),1850);
    }
    reset=setTimeout(()=>{bubble.classList.remove('reply');$('span',bubble).textContent=en?'Woof!':'汪！';},2300);
  });
}
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
function animateOnce(el,name) {
  if(!motion.matches) return;
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
  el.addEventListener('animationend',()=>el.classList.remove(name),{once:true});
}
if ('IntersectionObserver' in window && motion.matches) {
  const reveal = new IntersectionObserver(entries=>{
    let step=0;
    for(const entry of entries) if(entry.isIntersecting) {
      const el=entry.target;
      el.style.setProperty('--delay', (step++ * 70)+'ms');
      animateOnce(el,'appear');
      reveal.unobserve(el);
    }
  },{threshold:.05});
  $$('#stickers .card').forEach(el=>reveal.observe(el));
}
document.addEventListener('click',e=>{
  const el=e.target.closest('.like');
  if(el?.getAttribute('aria-pressed')==='true')animateOnce(el,'pop');
});
for(const img of $$('#big, .snapshot img')) img.addEventListener('load',()=>animateOnce(img,'page-turn'));
