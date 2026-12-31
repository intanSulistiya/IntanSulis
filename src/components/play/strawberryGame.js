/* Game "Bubu tangkap stroberi" (dipindahkan dari demo). opts: { canvas, isPaused(), onState(s) } */
export function createStrawberryGame(opts) {
var mati=false;
var G={main:false,skor:0,sisa:30,x:.5,benda:[],hasil:null,jeda:0,serpih:[],teks:[],noda:[],hiasan:[],kombo:0,goyang:0,tangkap:0,arah:0,xLalu:.5,selesai:0,konfeti:0};
var gc=opts.canvas,gx=gc.getContext('2d'),lastG=0,waktuG=0,putaranG=0,gambarRupa={};
var LANTAI=36;
function rupa(n){if(!gambarRupa[n]){var i=new Image();i.onload=function(){gambarG()};i.src='/play/'+n+'.webp';gambarRupa[n]=i}return gambarRupa[n]}
var laporLalu='';
function labelGame(){
  var s={running:G.main,score:G.skor,time:Math.ceil(G.sisa),result:G.hasil},k=JSON.stringify(s);
  if(k!==laporLalu){laporLalu=k;opts.onState(s)}
}
function ukurG(){
  var d=Math.min(devicePixelRatio,2),w=gc.clientWidth,h=gc.clientHeight;if(!w||!h)return;
  gc.width=w*d;gc.height=h*d;gx.setTransform(d,0,0,d,0,0);
  if(!G.hiasan.length)for(var i=0;i<26;i++)G.hiasan.push({x:Math.random(),y:Math.random(),r:3+Math.random()*16,v:.01+Math.random()*.03});
  gambarG();if(!putaranG)putaranG=requestAnimationFrame(putarG);
}
function ukuranBubu(w){return Math.min(150,Math.max(108,w*.17))}
function gambar(n,x,y,lebar,putar,sx,sy){
  var i=rupa(n);if(!i.complete||!i.width)return;var t=lebar*i.height/i.width;
  gx.save();gx.translate(x,y);gx.rotate(putar||0);gx.scale(sx||1,sy||1);gx.drawImage(i,-lebar/2,-t/2,lebar,t);gx.restore();
}
function bayang(x,y,rx,a){gx.fillStyle='rgba(0,0,0,'+a+')';gx.beginPath();gx.ellipse(x,y,rx,rx*.22,0,0,7);gx.fill()}
function gambarG(){
  var diam=opts.isPaused();
  var w=gc.clientWidth,h=gc.clientHeight;if(!w||!h)return;
  var dasar=h-LANTAI,t=waktuG;
  gx.clearRect(0,0,w,h);gx.save();
  if(G.goyang>0)gx.translate((Math.random()-.5)*G.goyang*14,(Math.random()-.5)*G.goyang*10);
  var latar=gx.createLinearGradient(0,0,0,h);latar.addColorStop(0,'#2a0406');latar.addColorStop(1,'#6e1418');gx.fillStyle=latar;gx.fillRect(-10,-10,w+20,h+20);
  G.hiasan.forEach(function(o){ /* lampu bokeh, lapisan jauh */
    var y=((o.y-t*o.v)%1+1)%1,x=o.x*w+Math.sin(t*.5+o.r)*10+(.5-G.x)*o.r*2.4;
    var g=gx.createRadialGradient(x,y*dasar,0,x,y*dasar,o.r);g.addColorStop(0,'rgba(255,190,140,.3)');g.addColorStop(1,'rgba(255,190,140,0)');gx.fillStyle=g;gx.beginPath();gx.arc(x,y*dasar,o.r,0,7);gx.fill();
  });
  var kayu=gx.createLinearGradient(0,dasar,0,h);kayu.addColorStop(0,'#b77a4c');kayu.addColorStop(1,'#6b3c20');gx.fillStyle=kayu;gx.fillRect(-10,dasar,w+20,LANTAI+10);
  gx.strokeStyle='rgba(60,28,10,.4)';gx.lineWidth=1.5;gx.beginPath();
  for(var i=-6;i<=6;i++){gx.moveTo(w/2+i*w*.09,dasar);gx.lineTo(w/2+i*w*.15,h)}gx.stroke();
  G.noda.forEach(function(n){gx.fillStyle=n.kue?'rgba(244,224,178,'+n.a+')':'rgba(230,40,70,'+n.a+')';gx.beginPath();gx.ellipse(n.x*w,dasar+10,22*(1.4-n.a),5*(1.4-n.a),0,0,7);gx.fill()});

  var lb=ukuranBubu(w),bx=G.x*w,by=dasar-lb*.32+8;
  G.benda.forEach(function(b){ /* bayangan membesar saat benda mendekati lantai */
    var dekat=Math.max(0,Math.min(1,b.y/dasar));bayang(b.x*w,dasar+10,6+dekat*18,.1+dekat*.28);
  });
  bayang(bx,dasar+12,lb*.44,.4);
  var napas=Math.sin(t*3)*.025,tg=G.tangkap,lompat=0,miring=G.arah*.22,senang=tg>0||(!G.main&&G.hasil!==null);
  if(tg>0)lompat=Math.sin((1-tg)*Math.PI)*26;
  if(!G.main&&G.hasil!==null&&!diam){lompat=Math.abs(Math.sin(t*5))*24;miring=Math.sin(t*5)*.14}
  var kempis=G.main&&Math.abs(G.arah)>.2?Math.abs(Math.sin(t*16))*.05:0;
  gambar(senang||(!G.main&&G.hasil===null)?'bubuSenang':'bubuBangun',bx,by-lompat,lb,miring,1-napas*.6+tg*.1+kempis,1+napas-tg*.08-kempis);
  if(!G.main&&G.hasil===null&&!diam){ /* sebelum mulai: Bubu tidur */
    gx.font='800 18px '+'"Plus Jakarta Sans",sans-serif';
    for(var i=0;i<3;i++){var p=((t+i*1.1)%3.3)/3.3;gx.fillStyle='rgba(255,233,194,'+Math.sin(p*Math.PI)+')';gx.fillText('z',bx+lb*.2+p*34,by-lb*.34-p*50)}
  }

  G.benda.forEach(function(b){
    var x=b.x*w,p=Math.sin(t*4+b.f)*.35;
    if(b.kue){
      var g=gx.createRadialGradient(x,b.y,4,x,b.y,44);g.addColorStop(0,'rgba(255,214,130,.55)');g.addColorStop(1,'rgba(255,214,130,0)');gx.fillStyle=g;gx.beginPath();gx.arc(x,b.y,44,0,7);gx.fill();
      gambar('kue',x,b.y,66,p*.5,Math.cos(t*3+b.f)*.12+.9,1);
    }else gambar('stroberi',x,b.y,34,p+(b.f-3)*.15,Math.cos(t*5+b.f)*.2+.82,1);
  });
  G.serpih.forEach(function(s){
    gx.save();gx.globalAlpha=Math.min(1,s.umur*2);gx.translate(s.x,s.y);gx.rotate(s.r);gx.fillStyle=s.c;gx.fillRect(-4,-2,8,4);gx.restore();
  });
  gx.textAlign='center';
  G.teks.forEach(function(k){
    gx.globalAlpha=Math.min(1,k.umur*2);gx.font='800 '+k.besar+'px "Plus Jakarta Sans",sans-serif';
    gx.fillStyle='rgba(0,0,0,.45)';gx.fillText(k.isi,k.x+2,k.y+3);gx.fillStyle=k.c;gx.fillText(k.isi,k.x,k.y);gx.globalAlpha=1;
  });
  gx.textAlign='left';gx.restore();
}
function ledakan(x,y,n,warna,kuat){
  var diam=opts.isPaused();
  if(diam)return;
  for(var i=0;i<n;i++){var a=Math.random()*6.28,v=60+Math.random()*kuat;G.serpih.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,r:a,umur:.5+Math.random()*.6,c:warna[i%warna.length]})}
}
function putarG(t){
  if(mati||!gc.offsetParent){putaranG=0;return}
  putaranG=requestAnimationFrame(putarG);
  var diam=opts.isPaused();
  var dt=Math.min(Math.max(0,(t-lastG)/1000),.05);lastG=t;
  var w=gc.clientWidth,h=gc.clientHeight,dasar=h-LANTAI,lb=ukuranBubu(w);
  if(!diam)waktuG+=dt;
  G.arah+=(Math.max(-1,Math.min(1,(G.x-G.xLalu)*40))-G.arah)*Math.min(1,dt*10);G.xLalu=G.x;
  G.goyang=Math.max(0,G.goyang-dt*3);G.tangkap=Math.max(0,G.tangkap-dt*3.2);
  if(G.main){
    G.sisa-=dt;G.jeda-=dt;
    if(G.jeda<=0){G.jeda=.55;G.benda.push({x:.06+Math.random()*.88,y:-30,v:(120+Math.random()*70+(30-G.sisa)*3)*dasar/284,kue:Math.random()<.12,f:Math.random()*6})}
    var mulut=dasar-lb*.55;
    for(var i=G.benda.length-1;i>=0;i--){
      var b=G.benda[i];b.y+=b.v*dt;
      if(b.y>mulut-22&&b.y<mulut+30&&Math.abs(b.x-G.x)*w<lb*.42){
        var n=b.kue?3:1;G.skor+=n;G.kombo++;G.tangkap=1;G.benda.splice(i,1);
        ledakan(b.x*w,b.y,b.kue?26:12,b.kue?['#ffd98a','#fff3d0','#ff9f68']:['#ff4d6a','#ffd98a','#7fd080'],b.kue?220:140);
        G.teks.push({x:b.x*w,y:b.y-20,isi:'+'+n,besar:b.kue?34:24,c:b.kue?'#ffd98a':'#ffffff',umur:.9});
        if(b.kue&&!diam)G.goyang=.6;
        if(G.kombo>0&&G.kombo%5===0)G.teks.push({x:w/2,y:h*.3,isi:'Combo '+G.kombo+'!',besar:30,c:'#ffb46e',umur:1.2});
      }else if(b.y>dasar+4){G.kombo=0;if(!diam)G.noda.push({x:b.x,a:.9,kue:b.kue});G.benda.splice(i,1)}
    }
    if(G.sisa<=0){G.main=false;G.sisa=0;G.hasil=G.skor;G.benda=[];G.konfeti=diam?0:2.5;}
    labelGame();
  }else if(!diam&&G.hasil===null){ /* sebelum mulai: stroberi melayang turun pelan */
    G.jeda-=dt;if(G.jeda<=0){G.jeda=1.1;G.benda.push({x:.05+Math.random()*.9,y:-30,v:55,kue:Math.random()<.15,f:Math.random()*6})}
    for(var i=G.benda.length-1;i>=0;i--){G.benda[i].y+=G.benda[i].v*dt;if(G.benda[i].y>dasar)G.benda.splice(i,1)}
  }
  if(G.konfeti>0){
    G.konfeti-=dt;
    for(var i=0;i<3;i++)G.serpih.push({x:Math.random()*w,y:-8,vx:(Math.random()-.5)*60,vy:40+Math.random()*80,r:Math.random()*6,umur:2.6,c:['#ffd98a','#ff9f68','#ff4d6a','#fff3d0'][i%4|0]});
  }
  for(var i=G.serpih.length-1;i>=0;i--){var s=G.serpih[i];s.vy+=260*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=dt*7;s.umur-=dt;if(s.umur<=0||s.y>h+10)G.serpih.splice(i,1)}
  for(var i=G.teks.length-1;i>=0;i--){var k=G.teks[i];k.y-=46*dt;k.umur-=dt;if(k.umur<=0)G.teks.splice(i,1)}
  for(var i=G.noda.length-1;i>=0;i--){G.noda[i].a-=dt*.6;if(G.noda[i].a<=0)G.noda.splice(i,1)}
  gambarG();
}
function mulaiMain(){
  G.main=true;G.skor=0;G.sisa=30;G.benda=[];G.jeda=0;G.kombo=0;G.konfeti=0;G.serpih=[];G.teks=[];gc.focus({preventScroll:true});labelGame();
}

function arahkan(e){var r=gc.getBoundingClientRect();G.x=Math.max(.07,Math.min(.93,(e.clientX-r.left)/r.width))}
function tombol(e){
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();G.x=Math.max(.07,Math.min(.93,G.x+(e.key==='ArrowLeft'?-.08:.08)));
}
gc.addEventListener('pointermove',arahkan);gc.addEventListener('pointerdown',arahkan);gc.addEventListener('keydown',tombol);
window.addEventListener('resize',ukurG);
ukurG();labelGame();
return {
  start:mulaiMain,
  resize:ukurG,
  stop:function(){if(G.main){G.main=false;G.benda=[];G.hasil=G.skor;labelGame();gambarG()}},
  dispose:function(){
    mati=true;cancelAnimationFrame(putaranG);window.removeEventListener('resize',ukurG);
    gc.removeEventListener('pointermove',arahkan);gc.removeEventListener('pointerdown',arahkan);gc.removeEventListener('keydown',tombol);
  }
};
}
