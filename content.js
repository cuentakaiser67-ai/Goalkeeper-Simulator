/* GOALKEEPER SIMULATOR - CONTENIDO (equipos, estadios, uniformes, guantes, botas, tipos de disparo).
   Para actualizar el juego agrega elementos aquí; no hace falta tocar game.js. */
const VERSION='1.0.0';
/* ===== CONTENIDO MODULAR: agrega elementos a estos arreglos/objetos sin tocar el motor ===== */
const GAME={
 teams:[{n:'FC Barcelona',ab:'BAR',c:0xa50044,s:.88},{n:'Real Madrid',ab:'RMA',c:0xffffff,s:.92},{n:'PSG',ab:'PSG',c:0x00245e,s:.87},{n:'Bayern Múnich',ab:'BAY',c:0xdc052d,s:.9}],
 stadiums:[{n:'Estadio Sol',g:0x2f8f3e,crowd:[0xff5555,0xffffff,0x5599ff],wall:0xd8d2c4},{n:'Arena Cóndor',g:0x277a34,crowd:[0xffd23f,0x222222,0xffffff],wall:0x39424e,roof:0x1f252d},{n:'Gran Coliseo',g:0x35a047,crowd:[0x66dd88,0xff8844,0xffffff],wall:0xc8b27a,arch:1},{n:'Santiago Bernabéu',g:0x2f8f3e,crowd:[0xffffff,0xffffff,0xdfe6ff,0x3a56a8],wall:0xf2f4f7,roof:0xe6eaf0},{n:'Camp Nou',g:0x2f8f3e,crowd:[0x004d98,0xa50044,0x004d98,0xa50044,0xedbb00],wall:0xb9bec6}],
 weather:['Despejado','Lluvia','Niebla','Noche'],
 diffs:[{n:'Fácil',s:.75},{n:'Normal',s:1},{n:'Difícil',s:1.2}],
 kits:[['Rojo',0xd32f2f],['Azul',0x1565c0],['Verde',0x2e7d32],['Negro',0x222222],['Naranja',0xff8f00]],
 gloves:[['Blancos',0xffffff],['Amarillos',0xffeb3b],['Verdes',0x76ff03],['Rosa',0xff4081]],
 boots:[['Negras',0x111111],['Blancas',0xeeeeee],['Doradas',0xffc107]],
 skins:[['Clara',0xf1c7a0],['Media',0xc68642],['Oscura',0x7a4b2a]],
 names:['Rojas','Müller','Silva','Kane','Ito','Costa','Diallo','Pérez','Rossi','Lima'],
 // tipo de disparo: from()=origen, to()=[x,y] en portería, sp()=velocidad m/s, cx()=efecto lateral, m=ronda mínima
 shots:{
  power:{n:'Disparo potente',m:1,from:()=>[R(-6,6),.11,-R(12,17)],to:()=>[R(-3.3,3.3),R(.2,2.2)],sp:()=>R(25,31)},
  placed:{n:'Disparo colocado',m:1,from:()=>[R(-6,6),.11,-R(12,17)],to:()=>[S()*R(2.7,3.4),Math.random()<.5?R(.2,.5):R(2,2.3)],sp:()=>R(17,22)},
  ground:{n:'Tiro raso',m:1,from:()=>[R(-6,6),.11,-R(11,16)],to:()=>[S()*R(.8,3.3),R(.12,.3)],sp:()=>R(19,26)},
  lob:{n:'Vaselina',m:2,from:()=>[R(-3,3),.11,-R(7,10)],to:()=>[R(-2.5,2.5),R(1.9,2.3)],sp:()=>R(7,9)},
  curve:{n:'Tiro con efecto',m:2,from:()=>[S()*R(3,8),.11,-R(12,17)],to:()=>[R(-2.5,2.5),R(.4,2)],sp:()=>R(17,22),cx:()=>S()*R(5,9)},
  header:{n:'Remate de cabeza',m:3,from:()=>[S()*R(2,6),2.1,-R(6,8)],to:()=>[R(-3,3),R(.3,1.8)],sp:()=>R(13,18)},
  penalty:{n:'Penal',pen:1,m:1,from:()=>[0,.11,-11],to:()=>[S()*R(2.4,3.4),Math.random()<.5?R(.3,.7):R(1.8,2.3)],sp:()=>R(18,26)}
 }
};
