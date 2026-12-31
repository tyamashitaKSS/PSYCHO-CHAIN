'use strict';
// Shared frame for combat, previews and the local editor.
const cardFace=(()=>{
 const shapes={
  攻撃:['attack','M17 3H133L148 54 133 105H17L2 54Z','M3 3l5 1 12 15-2 2L4 8ZM16 16l-2 3 5-5M4 20l6-7M14 9l3-5 4-1-1 5-5 4M5 14l5 5'],
  スキル:['skill','M24 3H126Q146 3 146 23V82Q146 105 123 105H27Q4 105 4 82V23Q4 3 24 3Z','M12 2l9 4v6q-1 6-9 10-8-4-9-10V6ZM12 6v11M7 10h10'],
  パワー:['power','M75 3a51 51 0 1 0 0 102 51 51 0 1 0 0-102','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 4l7 12H5ZM12 20L5 8h14Z']
 };
 shapes.状態異常=['skill',shapes.スキル[1],'M12 2 23 21H1ZM12 9v5m0 3v1'];
 // Event curses use the warning frame while keeping their own type and rules.
 shapes.呪い=shapes.状態異常;
 const megaThunder=c=>c.owner==='jeff'&&c.light&&c.reproduced;
 // Event choices show printed ranks even on upgraded or enchanted variants.
 // An A, J, Q or K must not be replaced by its blackjack point value.
 function eventPip(c){
  const face=c?.owner==='violette'&&c.vRank?violetteKit.face({s:c.vSuit,r:c.vRank}):
    c?.owner==='sumire'&&c.num?c.face:'';
  if(!face)return '';
  const mark=face[0],name={'♠':'スペード','♣':'クラブ','♥':'ハート','♦':'ダイヤ'}[mark];
  if(!name)return '';
  return '<b class="eventPip'+('♥♦'.includes(mark)?' redPip':'')+'" role="img" aria-label="'+name+' '+face.slice(1)+'">'+face+'</b>';
 }
 function enchantment(c){
  if(!c.enchantment)return '';
  const {name,hint}=c.enchantment,i=c.mod-1;
  const position=i%4*100/3+'% '+Math.floor(i/4)*50+'%';
  return '<span class="enchantBadge" style="background-position:'+position+'" role="img" aria-label="エンチャント　'+name+'　'+hint+
    '" data-status="'+name+'" data-title="エンチャント　'+name+'" data-hint="'+hint+'"></span>';
 }
 function frame(c){
  if(!c.owner&&!c.shared&&!c.ailment)return enchantment(c);
  const [kind,edge,symbol]=shapes[c.type];
  const forged=c.weapon!=null;
  const outline=forged?'M24 4H126L146 24V81L126 101H24L4 81V24Z':edge;
  const mark=c.owner!=='alcor'||c.type!=='攻撃'?symbol:c.fire||c.fused?
    'M12 2Q21 10 20 15A8 8 0 0 1 4 15Q4 10 8 7L9 12Q13 9 12 2ZM12 14Q6 21 12 22Q18 21 12 14Z':
    'M3 21L8 16M5 13L11 19M7 15L18 3L22 2L21 6L9 17Z';
  return enchantment(c)+(megaThunder(c)?'<span class="jfArc" aria-hidden="true"></span>':'')+
    '<svg class="rim" viewBox="0 0 150 108" aria-hidden="true"><path d="'+outline+'"/>'+
    (forged?'<path d="M9 37V26L26 9H49M101 9H124L141 26V37M9 68V79L26 96H58L75 106L92 96H124L141 79V68"/><path d="M75 91L84 99L75 107L66 99Z" fill="currentColor"/>':'')+
    (kind==='power'?'<circle cx="75" cy="54" r="53" stroke-dasharray="2 3"/><path d="M19 54 75 1 131 54 75 107Z" opacity=".4"/>':'')+
    '<path d="M4 86V103L9 108H33M117 108H141L146 103V86"/></svg>'+
    '<span class="sigil" data-term="'+c.type+'"><svg viewBox="0 0 24 24"><path d="'+mark+'"/></svg></span>'+
    '<svg class="gem" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 1 23 13 12 29 1 13Z" fill="currentColor" stroke="#151323" stroke-width="2"/><path d="M12 3 6 13 12 23 18 13Z" fill="#ffffff70"/><path d="M12 3 2 13H12Z" fill="white"/><path d="M12 27 22 13H12Z" fill="#16102d80"/></svg>';
 }
 return {frame,enchantment,eventPip,kind:c=>c.owner||c.shared||c.ailment?'framed '+shapes[c.type][0]+' '+c.rarity+(c.weapon!=null?' jfWeaponCard':'')+(megaThunder(c)?' jfMegaThunder':''):'',label:c=>c.type+(c.attribute?'・'+c.attribute:'')};
})();
