(() => {
'use strict';
const en = document.documentElement.lang === 'en';
const give = document.querySelector('#give');
const pumpkin = document.querySelector('.pumpkin');
const speech = document.querySelector('.speech span');
const total = document.querySelector('.total');
const storageKey = 'trixie-pumpkins-v1';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const replies = en ? ['Yum!', 'Thanks!', 'Woof!', 'More?'] : ['好香呀！', '谢谢你！', '汪！', '再来嘛！'];
let count = 0;
function render() {
  give.querySelector('span').textContent = en ? (count ? 'Give another' : 'Give a pumpkin') : (count ? '再送一颗' : '送一颗南瓜');
  total.textContent = count ? (en ? 'You’ve given Trixie ' + count + (count === 1 ? ' pumpkin.' : ' pumpkins.') : '你已送给 Trixie ' + count + ' 颗南瓜。') : '';
  speech.textContent = count ? replies[(count-1) % replies.length] : (en ? 'Please?' : '拜托啦！');
}
function sync() {
  try {
    const value = Number(localStorage.getItem(storageKey));
    if (Number.isSafeInteger(value) && value >= 0) count = value;
  } catch { /* The gift works for this visit with browser storage off. */ }
  render();
}
function celebrate() {
  if (reduced.matches || !give.animate) return;
  const options = {duration:560, easing:'ease-in-out'};
  document.querySelector('.pup').animate([
    {transform:'translateY(0)'}, {transform:'translateY(-4%) rotate(2deg)'}, {transform:'translateY(0)'}
  ], options);
  document.querySelector('.seed-hearts').animate([
    {transform:'scale(.7)'}, {transform:'scale(1.32) rotate(-12deg)'}, {transform:'scale(1)'}
  ], options);
  pumpkin.querySelector('img').animate([
    {scale:'1'}, {scale:'1.2',rotate:'12deg'}, {scale:'1',rotate:'0deg'}
  ], options);
}
function sendGift(event) {
  count++;
  try { localStorage.setItem(storageKey, String(count)); } catch {}
  render();
  if (reduced.matches || !give.animate || event.currentTarget === pumpkin) return celebrate();
  const start = give.querySelector('img').getBoundingClientRect();
  const end = pumpkin.getBoundingClientRect();
  const dx = end.x + end.width/2 - start.x - start.width/2;
  const dy = end.y + end.height/2 - start.y - start.height/2;
  const gift = give.querySelector('img').cloneNode();
  gift.className = 'flying';
  gift.style.left = start.x + start.width/2 - 22 + 'px';
  gift.style.top = start.y + start.height/2 - 20 + 'px';
  document.body.append(gift);
  const flight = gift.animate([
    {transform:'scale(.7)'},
    {transform:'translate('+ (dx*.5 + (dy > 180 ? -60 : 0)) +'px,'+(dy*.5-88)+'px) rotate(-24deg) scale(1.5)'},
    {transform:'translate('+dx+'px,'+dy+'px) rotate(10deg) scale(1.1)'}
  ], {duration:500, easing:'ease-in-out'});
  flight.onfinish = () => { gift.remove(); celebrate(); };
  flight.oncancel = () => gift.remove();
}
give.addEventListener('click', sendGift);
pumpkin.addEventListener('click', sendGift);
window.addEventListener('storage', sync);
window.addEventListener('pageshow', sync);
sync();
})();
