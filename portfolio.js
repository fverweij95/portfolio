'use strict';
const grid=document.querySelector('#grid');
const cards=Array.from(grid.querySelectorAll('.card'));
const buttons=Array.from(document.querySelectorAll('#filters button'));
const sort=document.querySelector('#sort');
const count=document.querySelector('#count');
let category='All';
function update(){
 const ordered=sort.value==='new'?[...cards].reverse():cards;
 for(const card of ordered){
  card.hidden=!(category==='All'||category===card.dataset.category||(category==='Demos'&&card.dataset.demo==='true'));
  grid.append(card);
 }
 count.value=String(cards.filter(card=>!card.hidden).length);
}
buttons.forEach(btn=>btn.addEventListener('click',()=>{
 category=btn.dataset.filter;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 update();
}));
sort.addEventListener('change',update);
