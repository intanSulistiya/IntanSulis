/* Adegan meja 3D (dipindahkan dari demo yang disetujui). JavaScript biasa: belum diberi tipe.
   opts: { canvas, isPaused(), isCalm, onSay(kunci), onHearts(x, y), onAngle(derajat) } */
import * as THREE from "three";

export function createDeskScene(opts) {
  var X=THREE,kanvas=opts.canvas,hp=matchMedia('(max-width: 899px)').matches;
  X.ColorManagement.enabled=false; /* warna dan cahaya disetel tanpa konversi sRGB */
  var rafId=0,mati=false,pendengar=[];
  function dengar(sasaran,jenis,fn){sasaran.addEventListener(jenis,fn);pendengar.push([sasaran,jenis,fn])}
  var r=new X.WebGLRenderer({canvas:kanvas,antialias:true,alpha:true,powerPreference:'low-power'});
  r.outputColorSpace=X.LinearSRGBColorSpace;
  r.setPixelRatio(Math.min(devicePixelRatio,hp?1.6:2));
  r.shadowMap.enabled=true;r.shadowMap.type=X.PCFShadowMap;
  var scene=new X.Scene(),cam=new X.PerspectiveCamera(30,1,.1,100);
  var langit=new X.HemisphereLight(0xfff0f8,0x4a2448,.64*Math.PI);scene.add(langit);
  var utama=new X.DirectionalLight(0xfff2ea,.46*Math.PI);utama.position.set(-3,7,5);utama.castShadow=true;
  utama.shadow.mapSize.set(hp?1024:2048,hp?1024:2048);Object.assign(utama.shadow.camera,{left:-5,right:5,top:5,bottom:-5});utama.shadow.bias=-.0004;utama.shadow.radius=4;scene.add(utama);
  var tepi=new X.DirectionalLight(0xff9fd0,.32*Math.PI);tepi.position.set(4,3,-5);scene.add(tepi);

  function M(c,o){return new X.MeshStandardMaterial(Object.assign({color:c,roughness:.62},o||{}))}
  function mesh(g,m,x,y,z,induk){var o=new X.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;(induk||dunia).add(o);return o}
  function grup(x,y,z,induk,aksi){var g=new X.Group();g.position.set(x||0,y||0,z||0);if(aksi)g.userData.aksi=aksi;(induk||dunia).add(g);return g}
  function bola(a,n){return new X.SphereGeometry(a,n||28,n?Math.round(n*.7):20)}
  function silinder(a,b,h,n,buka){return new X.CylinderGeometry(a,b,h,n||40,1,!!buka)}
  function kotakTumpul(w,h,d,rad){ /* balok bersudut lembut, alasnya di y=0 */
    var s=new X.Shape(),x=-w/2,y=-d/2;
    s.moveTo(x+rad,y);s.lineTo(x+w-rad,y);s.quadraticCurveTo(x+w,y,x+w,y+rad);s.lineTo(x+w,y+d-rad);s.quadraticCurveTo(x+w,y+d,x+w-rad,y+d);
    s.lineTo(x+rad,y+d);s.quadraticCurveTo(x,y+d,x,y+d-rad);s.lineTo(x,y+rad);s.quadraticCurveTo(x,y,x+rad,y);
    var b=Math.min(.035,h*.3),g=new X.ExtrudeGeometry(s,{depth:h-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:8});
    g.rotateX(-Math.PI/2);g.translate(0,b,0);return g;
  }
  function tekstur(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var t=new X.CanvasTexture(c);t.anisotropy=4;return {c:c,g:c.getContext('2d'),t:t}}
  var acak=(function(){var s=11;return function(){s=(s*16807)%2147483647;return s/2147483647}})();

  var dunia=new X.Group();scene.add(dunia);

  /* palet: kayu dan marun */
  var mMeja=M(0xa9714a,{roughness:.55}),mLaptop=M(0xd3d7de,{roughness:.32,metalness:.35}),mTuts=M(0x3c4048,{roughness:.5}),mMug=M(0xf4eee8,{roughness:.28}),
      mTatak=M(0x800000,{roughness:.5}),mKap=M(0xe9dabc,{roughness:.45,side:X.DoubleSide}),mBenang=M(0xb3202f,{roughness:.9}),mBelang=M(0xf1e3cf,{roughness:.9}),
      mKrem=M(0xf8f4ee,{roughness:.3});
  var WARNA={kayu:[0xa9714a,0x800000,0xb3202f,0xf1e3cf],marun:[0x9c2227,0xf1e3cf,0xf1e3cf,0xd9626a]};
  var mGanti=[mMeja,mTatak,mBenang,mBelang];

  /* meja */
  mesh(kotakTumpul(7.2,.24,4.7,.34),mMeja,0,-.24,0);

  /* ---- laptop ---- */
  var laptop=grup(-.55,0,-.3,dunia,'laptop');
  mesh(kotakTumpul(3.15,.13,2.05,.16),mLaptop,0,0,0,laptop);
  for(var bx=0;bx<13;bx++)for(var bz=0;bz<5;bz++)mesh(new X.BoxGeometry(.17,.03,.16),mTuts,-1.29+bx*.215,.14,-.66+bz*.2,laptop);
  mesh(kotakTumpul(.95,.015,.46,.08),M(0xb9bfc8,{metalness:.3,roughness:.4}),0,.13,.66,laptop);
  var lid=grup(0,.12,-1.0,laptop);lid.rotation.x=-.2;
  var badanLid=mesh(kotakTumpul(3.15,.09,2.02,.16),mLaptop,0,1.01,-.045,lid);badanLid.rotation.x=Math.PI/2;
  var kode=tekstur(768,480),ketikN=999,ketikT=0;
  var BARIS=[[0,[['#c678dd','def '],['#61afef','nap_on_laptop'],['#abb2bf','(cat):']]],[1,[['#e06c75','if '],['#abb2bf','cat.is_sleepy:']]],[2,[['#98c379','cat.loaf()']]],[2,[['#e5c07b','return '],['#98c379','"Zzz..."']]],[0,[]],[1,[['#7f8796','# Status: cozy']]],[1,[['#61afef','print'],['#98c379','("Perfect spot")']]]];
  function gambarKode(kursor){
    var g=kode.g;g.fillStyle='#1b1a26';g.fillRect(0,0,768,480);
    g.fillStyle='#14131d';g.fillRect(0,0,768,46);g.fillRect(0,46,108,434);
    ['#ff5f56','#ffbd2e','#27c93f'].forEach(function(c,i){g.fillStyle=c;g.beginPath();g.arc(24+i*24,23,7,0,7);g.fill()});
    ['#61afef','#98c379','#e5c07b','#e06c75','#c678dd'].forEach(function(c,i){g.fillStyle=c;g.fillRect(28,80+i*30,52+(i%2)*14,7)});
    g.fillStyle='#282c34';g.fillRect(108,46,190,34);g.font='18px monospace';g.fillStyle='#abb2bf';g.fillText('cat_sleep.py',126,69);
    g.font='bold 25px monospace';
    var sisa=ketikN,cx=136,cy=132;
    BARIS.forEach(function(b,i){
      if(sisa<=0)return;var x=136+b[0]*30,y=132+i*42;
      b[1].forEach(function(p){if(sisa<=0)return;var s=p[1].slice(0,sisa);sisa-=s.length;g.fillStyle=p[0];g.fillText(s,x,y);x+=g.measureText(s).width});
      cx=x;cy=y;
    });
    if(kursor){g.fillStyle='#61afef';g.fillRect(cx+6,cy-22,12,28)}
    g.fillStyle='#a3376f';g.fillRect(0,450,768,30);
    kode.t.needsUpdate=true;
  }
  var kaca=mesh(new X.PlaneGeometry(2.92,1.82),new X.MeshBasicMaterial({map:kode.t}),0,1.02,.062,lid);kaca.castShadow=false;
  var kabel=new X.CatmullRomCurve3([new X.Vector3(-2.1,.07,-.5),new X.Vector3(-2.6,.04,-.2),new X.Vector3(-2.9,.04,-1.4),new X.Vector3(-3.55,.02,-1.2)]);
  mesh(new X.TubeGeometry(kabel,40,.028,8),M(0x241328),0,0,0);

  /* ---- Bubu: bentuk lembut, warna sesuai foto ---- */
  var C={putih:new X.Color(0xfbf7f1),abu:new X.Color(0xb5afa8),tua:new X.Color(0x86807a),krem:new X.Color(0xe9b98a)};
  function derau(x,y,z){return Math.sin(x*7+y*3)*.5+Math.sin(z*9-y*5)*.3+Math.sin(x*13+z*11)*.2}
  function jauh(x,y,z,a,b,c){return Math.hypot(x-a,y-b,z-c)}
  var CAT={
    badan:function(x,y,z){var n=derau(x,y,z)*.08;
      if(jauh(x,y,z,.45,.82,-.1)<.42+n)return C.krem;
      if(y>.18+n&&z<.55)return Math.sin(x*11+n*9)>.72&&y>.45?C.tua:C.abu;
      if(y>-.1+n&&z<-.35)return C.abu;
      return C.putih},
    kepala:function(x,y,z){var n=derau(x,y,z)*.06;
      if(jauh(x,y,z,-.3,.7,.65)<.3+n||jauh(x,y,z,.62,.05,.78)<.3+n)return C.krem;
      if(z>.45&&Math.abs(x)<.2-y*.34+n)return C.putih;
      if(y>.3&&(Math.abs(x-.22+n)<.05||Math.abs(x+.22-n)<.05))return C.tua;
      if(y>.12+n||z<-.1)return C.abu;
      return C.putih},
    putih:function(){return C.putih},
    ekor:function(x,y,z){return Math.sin(x*6+z*8)>.55?C.tua:C.abu}
  };
  var mBulu=M(0xffffff,{vertexColors:true,roughness:.95,emissive:0x141012});
  function gumpal(induk,pos,sk,cat,kasar){
    var g=new X.SphereGeometry(1,72,52),p=g.attributes.position,w=[];
    for(var i=0;i<p.count;i++){
      var x=p.getX(i),y=p.getY(i),z=p.getZ(i),c=cat(x,y,z);w.push(c.r,c.g,c.b);
      var h=Math.sin(Math.round(x*400)*.127+Math.round(y*400)*.311+Math.round(z*400)*.747)*43758.5;h-=Math.floor(h);
      var k=1+(kasar==null?.03:kasar)*(h-.35);p.setXYZ(i,x*k,y*k,z*k);
    }
    g.setAttribute('color',new X.Float32BufferAttribute(w,3));g.computeVertexNormals();
    var o=mesh(g,mBulu,pos[0],pos[1],pos[2],induk);o.scale.set(sk[0],sk[1],sk[2]);return o;
  }
  var bubu=grup(.3,.15,-.02,dunia,'bubu');bubu.rotation.y=.12;
  var napasG=grup(0,0,0,bubu);
  gumpal(napasG,[.12,.47,-.08],[.82,.52,.6],CAT.badan);
  gumpal(napasG,[-.2,.4,.2],[.5,.42,.4],CAT.putih,.045);
  [[-.48,.1,.55],[-.1,.1,.6]].forEach(function(p){gumpal(bubu,p,[.2,.12,.23],CAT.putih,.01)});
  var jalur=new X.CatmullRomCurve3([new X.Vector3(.82,.3,-.2),new X.Vector3(1.02,.18,.18),new X.Vector3(.75,.13,.55),new X.Vector3(.28,.13,.68)]);
  var ekorR=[];
  for(var ie=0;ie<16;ie++){var te=ie/15,pe=jalur.getPoint(te),re=.21-te*.08,o=gumpal(bubu,[pe.x,pe.y,pe.z],[re,re*.82,re],CAT.ekor,.07);ekorR.push({o:o,p:pe,t:te})}
  var kepala=grup(-.34,.88,.36,bubu);
  gumpal(kepala,[0,0,0],[.47,.41,.4],CAT.kepala,.028);
  [-1,1].forEach(function(s){gumpal(kepala,[s*.23,-.14,.1],[.23,.17,.22],CAT.putih,.09);gumpal(kepala,[s*.075,-.115,.34],[.11,.085,.085],CAT.putih,.02)});
  gumpal(kepala,[0,-.215,.27],[.13,.09,.11],CAT.putih,.03);
  var mAbu=M(0xb5afa8,{roughness:.95}),mTelinga=M(0xf1c3c0,{roughness:.8}),telinga=[];
  var mKumis=new X.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.85});
  function garis(induk,a,b,c){var l=new X.Line(new X.BufferGeometry().setFromPoints(new X.QuadraticBezierCurve3(a,b,c).getPoints(12)),mKumis);induk.add(l);return l}
  var V=function(x,y,z){return new X.Vector3(x,y,z)};
  [-1,1].forEach(function(s){
    var t=grup(s*.27,.27,0,kepala);t.rotation.z=-s*.38;telinga.push(t);
    var l=mesh(new X.ConeGeometry(.17,.34,24),mAbu,0,.1,0,t);l.scale.z=.55;
    var d=mesh(new X.ConeGeometry(.105,.24,20),mTelinga,0,.075,.062,t);d.scale.z=.32;
    for(var i=0;i<7;i++)garis(t,V(-.05+i*.017,.02,.09),V(-.06+i*.02,.11,.13),V(-.07+i*.03+s*.02,.15+acak()*.05,.11));
    garis(t,V(0,.25,0),V(s*.02,.31,0),V(s*.05,.34,.01));
  });
  var mata=[];
  [-1,1].forEach(function(s){
    var m=grup(s*.17,.02,.375,kepala);m.rotation.set(0,s*.32,s*.06);
    var iris=mesh(bola(.083,24),M(0x2a2116,{roughness:.08}),0,0,0,m);iris.scale.set(1.08,.62,.4);
    var kilau=mesh(bola(.014,8),new X.MeshBasicMaterial({color:0xffffff}),.024,.014,.034,m);
    var atas=new X.Mesh(new X.TubeGeometry(new X.QuadraticBezierCurve3(V(-.09,0,.02),V(0,.075,.05),V(.09,0,.02)),16,.011,6),M(0x4a352c));m.add(atas);
    var senyum=new X.Mesh(new X.TubeGeometry(new X.QuadraticBezierCurve3(V(-.09,-.01,.02),V(0,.065,.06),V(.09,-.01,.02)),16,.015,6),M(0x4a352c));m.add(senyum);
    mata.push({iris:iris,kilau:kilau,atas:atas,senyum:senyum});
  });
  var mangap=mesh(bola(.05,16),M(0x7a3b3f),0,-.17,.41,kepala);mangap.scale.set(1,.01,.4);mangap.visible=false;
  var kaki=bubu.children.filter(function(o){return o.isMesh&&o.scale.z===.23});
  var hidung=mesh(new X.ConeGeometry(.05,.052,3),M(0xd48c84,{roughness:.4}),0,-.065,.428,kepala);hidung.rotation.x=Math.PI;hidung.scale.z=.6;
  [-1,1].forEach(function(s){
    var l=new X.Line(new X.BufferGeometry().setFromPoints(new X.QuadraticBezierCurve3(V(0,-.13,.432),V(s*.04,-.165,.44),V(s*.085,-.135,.425)).getPoints(10)),new X.LineBasicMaterial({color:0x6d5247}));kepala.add(l);
    [.0,-.045,-.09].forEach(function(dy,i){garis(kepala,V(s*.12,-.11+dy*.4,.43),V(s*.4,-.09+dy,.5),V(s*(.72-i*.03),-.14+dy*1.7,.36))});
  });

  /* Zzz */
  var zTek=tekstur(64,64);zTek.g.font='bold 54px sans-serif';zTek.g.textAlign='center';zTek.g.textBaseline='middle';zTek.g.fillStyle='#ffe3f1';zTek.g.fillText('z',32,32);
  var zzz=[0,1,2].map(function(i){var s=new X.Sprite(new X.SpriteMaterial({map:zTek.t,transparent:true,opacity:0,depthWrite:false}));dunia.add(s);return s});

  /* ---- lampu ---- */
  var lampu=grup(2.65,0,-1.45,dunia,'lampu');
  var mLogam=M(0xe9d8e4,{roughness:.28,metalness:.55});
  mesh(silinder(.4,.46,.12),mLogam,0,.06,0,lampu);
  function batang(a,b,tebal,m,induk){var d=b.clone().sub(a),o=mesh(silinder(tebal,tebal,d.length(),12),m,0,0,0,induk);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
  batang(V(0,.1,0),V(.22,1.35,0),.06,mLogam,lampu);batang(V(.22,1.35,0),V(-.42,2.05,.18),.055,mLogam,lampu);
  mesh(bola(.085,16),mLogam,.22,1.35,0,lampu);
  var kap=grup(-.52,2.02,.22,lampu);kap.rotation.set(.18,0,-.5);
  mesh(silinder(.2,.55,.52,40,true),mKap,0,0,0,kap);mesh(bola(.2,24),mKap,0,.24,0,kap);
  var mBohlam=new X.MeshBasicMaterial({color:0xfff2c4}),bohlam=mesh(bola(.17,20),mBohlam,0,-.16,0,kap);bohlam.castShadow=false;
  var sinarLampu=new X.PointLight(0xffd59a,.6,6,1.6);sinarLampu.position.set(2.0,1.7,-1.1);dunia.add(sinarLampu);
  var haloT=tekstur(128,128),hg=haloT.g.createRadialGradient(64,64,4,64,64,64);hg.addColorStop(0,'rgba(255,236,170,.75)');hg.addColorStop(1,'rgba(255,200,130,0)');haloT.g.fillStyle=hg;haloT.g.fillRect(0,0,128,128);
  var halo=new X.Sprite(new X.SpriteMaterial({map:haloT.t,transparent:true,depthWrite:false,blending:X.AdditiveBlending}));halo.scale.set(1.5,1.5,1);halo.position.set(2.08,1.82,-1.18);dunia.add(halo);

  /* ---- kopi ---- */
  var mug=grup(2.55,0,.12,dunia,'kopi');
  mesh(silinder(.56,.58,.07),mTatak,0,.035,0,mug);
  var cangkir=grup(0,.07,0,mug);
  mesh(silinder(.39,.34,.72,48,true),mMug,0,.36,0,cangkir).material.side=X.DoubleSide;
  mesh(silinder(.34,.34,.05),mMug,0,.025,0,cangkir);
  mesh(silinder(.373,.358,.14,48,true),mTatak,0,.32,0,cangkir);
  var bibir=mesh(new X.TorusGeometry(.39,.035,10,48),mKrem,0,.72,0,cangkir);bibir.rotation.x=Math.PI/2;
  mesh(silinder(.36,.36,.03),M(0x4f2a1e,{roughness:.15}),0,.62,0,cangkir);
  var gagang=mesh(new X.TorusGeometry(.21,.055,12,32,Math.PI*1.25),mMug,.39,.38,0,cangkir);gagang.rotation.z=-Math.PI*.62;
  var uap=[0,1,2].map(function(i){
    var x=-.16+i*.16,s=i%2?-1:1;
    var kurva=new X.CatmullRomCurve3([V(x,0,0),V(x+.09*s,.17,0),V(x-.07*s,.36,0),V(x+.05*s,.55,0)]);
    var o=new X.Mesh(new X.TubeGeometry(kurva,30,.022,6),new X.MeshBasicMaterial({color:0xfffaf0,transparent:true,opacity:0,depthWrite:false}));
    o.position.y=.8;mug.add(o);return o;
  });

  /* ---- cheesecake sepotong + garpu ---- */
  var kue=grup(1.55,0,1.45,dunia,'kue');kue.rotation.y=-.18;
  mesh(silinder(.98,.82,.09,56),M(0xf8f1f4,{roughness:.22}),0,.045,0,kue);
  var pinggir=mesh(new X.TorusGeometry(.93,.02,8,64),M(0xd9a86a,{roughness:.3,metalness:.55}),0,.092,0,kue);pinggir.rotation.x=Math.PI/2;
  var LAPIS=[[0,.13,M(0xa9713d,{roughness:1})],[.13,.36,M(0xf9e3a6,{roughness:.6})],[.49,.055,M(0xbd7a35,{roughness:.45})]];
  function potong(x0,x1,induk){
    var k=.46,s=new X.Shape(),ujung=x1>1;
    s.moveTo(x0,x0*k);s.lineTo(ujung?1.2:x1,(ujung?1.2:x1)*k);
    if(ujung)s.quadraticCurveTo(1.43,0,1.2,-1.2*k);else s.lineTo(x1,-x1*k);
    s.lineTo(x0,-x0*k);
    var g=grup(-.66,.1,0,induk);
    LAPIS.forEach(function(l){var geo=new X.ExtrudeGeometry(s,{depth:l[1],bevelEnabled:false,curveSegments:16});geo.rotateX(-Math.PI/2);mesh(geo,l[2],0,l[0],0,g)});
    return g;
  }
  var ujungKue=potong(.001,.46,kue);potong(.46,1.4,kue);
  var buah=grup(.28,.645,0,kue);
  var profil=[[0,0],[.05,.012],[.105,.07],[.145,.16],[.155,.23],[.125,.29],[.06,.315],[0,.318]].map(function(v){return new X.Vector2(v[0],v[1])});
  var badanBuah=mesh(new X.LatheGeometry(profil,26),M(0xd11a3a,{roughness:.25}),0,0,0,buah);badanBuah.scale.setScalar(.82);
  for(var k=0;k<6;k++){var d=mesh(new X.ConeGeometry(.028,.13,5),M(0x3f8a42),Math.cos(k)*.05,.265,Math.sin(k)*.05,buah);d.rotation.set(0,-k,Math.PI/2+.25);d.rotation.order='YZX';d.scale.z=.35}
  var remah=grup(-.55,.11,0,kue);for(var i=0;i<14;i++)mesh(new X.DodecahedronGeometry(.018+acak()*.02),LAPIS[i%2][2],(acak()-.5)*.45,.01,(acak()-.5)*.35,remah);remah.visible=false;
  var garpu=grup(0,0,0,kue),mPerak=M(0xe4e7ee,{roughness:.22,metalness:.75});
  mesh(kotakTumpul(.72,.045,.09,.04),mPerak,.38,0,0,garpu);mesh(kotakTumpul(.14,.045,.24,.05),mPerak,-.03,0,0,garpu);
  [-.085,0,.085].forEach(function(z){mesh(new X.BoxGeometry(.3,.03,.036),mPerak,-.24,.025,z,garpu)});
  var rumahGarpu={x:.15,y:.1,z:.72};garpu.position.set(rumahGarpu.x,rumahGarpu.y,rumahGarpu.z);

  /* ---- set rajut: gulungan benang, hasil rajutan, hakpen ---- */
  var rajut=grup(0,0,0,dunia,'benang');
  var bolaB=grup(-2.95,.36,-.45,rajut),gulung=grup(0,0,0,bolaB);
  mesh(bola(.33,32),mBenang,0,0,0,gulung);
  [[0,0,0],[1.25,.3,0],[.4,0,1.2]].forEach(function(arah,a){
    var ikat=grup(0,0,0,gulung);ikat.rotation.set(arah[0],arah[1],arah[2]);
    for(var i=-4;i<=4;i++){
      var y=i*.055+(a-1)*.02,rr=Math.sqrt(Math.max(.01,.345*.345-y*y));
      var c=mesh(new X.TorusGeometry(rr,.017,6,56),(a===1&&Math.abs(i)<2)?mBelang:mBenang,0,y,0,ikat);c.rotation.x=Math.PI/2;
    }
  });

  var KOLOM=11,BARIS_MAKS=9,TOTAL=KOLOM*BARIS_MAKS,AWAL=KOLOM*5+4;
  var kain=grup(-2.2,.035,1.15,rajut);kain.rotation.y=.16;kain.scale.setScalar(1.24);
  var geoTusuk=new X.SphereGeometry(1,10,8),tusuk=[],jml=[0,0];
  var imB=new X.InstancedMesh(geoTusuk,mBenang,TOTAL*2),imS=new X.InstancedMesh(geoTusuk,mBelang,TOTAL*2),im=[imB,imS];
  im.forEach(function(o){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;kain.add(o)});
  var bantu=new X.Object3D();
  function posTusuk(n){var br=Math.floor(n/KOLOM),kl=n%KOLOM;if(br%2===0)kl=KOLOM-1-kl;return {x:(kl-(KOLOM-1)/2)*.108,z:.42-br*.108,br:br}}
  for(var n=0;n<TOTAL;n++){var q=posTusuk(n),w=(q.br%4===2)?1:0;tusuk.push({w:w,i:jml[w],q:q});jml[w]+=2}
  function setTusuk(n,skala){
    var a=tusuk[n];
    [-1,1].forEach(function(s,k){
      bantu.position.set(a.q.x+s*.024,0,a.q.z);bantu.rotation.set(0,s*.5,0);bantu.scale.set(.03*skala,.034*skala,.072*skala);bantu.updateMatrix();
      im[a.w].setMatrixAt(a.i+k,bantu.matrix);
    });
    im[a.w].instanceMatrix.needsUpdate=true;
  }
  imB.count=jml[0];imS.count=jml[1];
  var jadi=AWAL,antre=0,fase=0,pop=[];
  for(var n=0;n<TOTAL;n++)setTusuk(n,n<jadi?1:0);

  /* hakpen: ujung berkait di titik (0,0,0), gagang menjauh ke kanan-depan */
  var hakpen=grup(0,0,0,rajut),badanHak=(hakpen.scale.setScalar(1.18),grup(0,0,0,hakpen)),mBaja=M(0xdfe3ea,{roughness:.2,metalness:.8});
  var batangH=mesh(silinder(.024,.024,.5,14),mBaja,.29,0,0,badanHak);batangH.rotation.z=Math.PI/2;
  var kait=mesh(new X.TorusGeometry(.038,.017,8,20,Math.PI*1.35),mBaja,.04,-.03,0,badanHak);kait.rotation.z=Math.PI*.32;
  var pegang=mesh(silinder(.056,.05,.5,20),M(0x800000,{roughness:.35}),.77,0,0,badanHak);pegang.rotation.z=Math.PI/2;
  var tutupH=mesh(bola(.056,16),mKrem,1.02,0,0,badanHak);
  var cincinH=mesh(new X.TorusGeometry(.057,.012,8,24),mKrem,.54,0,0,badanHak);cincinH.rotation.y=Math.PI/2;
  var jerat=mesh(new X.TorusGeometry(.05,.019,8,24),mBenang,.09,-.012,0,badanHak);jerat.rotation.y=Math.PI/2;
  hakpen.rotation.set(0,-.55,.5);
  var utas=new X.Mesh(new X.BufferGeometry(),mBenang);utas.castShadow=true;utas.frustumCulled=false;rajut.add(utas);
  function lokalKain(q){var v=new X.Vector3(q.x*1.24,.06,q.z*1.24);v.applyAxisAngle(new X.Vector3(0,1,0),kain.rotation.y);return v.add(kain.position)}
  var ujung=lokalKain(tusuk[jadi].q);
  function benangKeHakpen(){
    var a=bolaB.position.clone().add(new X.Vector3(.2,-.18,.2)),b=hakpen.position.clone().add(new X.Vector3(.07,-.03,.03));
    var kurva=new X.CatmullRomCurve3([a,new X.Vector3((a.x*2+b.x)/3+.18,.045,(a.z*2+b.z)/3),new X.Vector3((a.x+b.x*2)/3-.16,.05,(a.z+b.z*2)/3+.12),b]);
    utas.geometry.dispose();utas.geometry=new X.TubeGeometry(kurva,36,.016,6);
  }
  var tikus=mesh(bola(.25,28),mKrem,-.55,.08,1.62);tikus.scale.set(1,.45,1.35);tikus.rotation.y=.5;

  /* ---- kupu-kupu yang diintai Bubu ---- */
  var kupu=grup(0,2,0,dunia,'kupu'),sayap=[],mSayap=M(0xffc9a8,{side:X.DoubleSide,roughness:.5,emissive:0x5a2418});
  [-1,1].forEach(function(s){
    var bs=new X.Shape();bs.moveTo(0,0);bs.bezierCurveTo(.08,.24,.34,.24,.3,.05);bs.bezierCurveTo(.29,0,.2,-.01,.14,-.02);bs.bezierCurveTo(.27,-.08,.17,-.22,0,-.05);
    var p=grup(0,0,0,kupu),o=mesh(new X.ShapeGeometry(bs),mSayap,0,0,0,p);o.rotation.x=-Math.PI/2;o.scale.x=s;sayap.push({g:p,s:s});
  });
  mesh(silinder(.018,.012,.2,8),M(0x3a1a16),0,0,0,kupu).rotation.x=Math.PI/2;
  var bidikKupu=mesh(bola(.28,8),new X.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,0,0,kupu);bidikKupu.castShadow=false;

  /* debu cahaya di bawah lampu */
  var titikDebu=new Float32Array(46*3),benih=[];
  for(var i=0;i<46;i++)benih.push([acak(),acak(),acak()]);
  var geoDebu=new X.BufferGeometry();geoDebu.setAttribute('position',new X.BufferAttribute(titikDebu,3));
  var debu=new X.Points(geoDebu,new X.PointsMaterial({color:0xffe3b0,size:.035,transparent:true,opacity:.7,depthWrite:false}));dunia.add(debu);

  /* hati 3D saat Bubu dielus */
  var hT=tekstur(64,64);hT.g.fillStyle='#ff8f9c';hT.g.beginPath();hT.g.moveTo(32,54);hT.g.bezierCurveTo(2,32,8,8,32,20);hT.g.bezierCurveTo(56,8,62,32,32,54);hT.g.fill();
  var hati3=[0,1,2,3,4].map(function(){var s=new X.Sprite(new X.SpriteMaterial({map:hT.t,transparent:true,opacity:0,depthWrite:false}));dunia.add(s);return s});

  /* ---- reaksi dan gerak ---- */
  var awalJam=performance.now(),lalu=awalJam,jam={elapsedTime:0,getDelta:function(){var kini=performance.now(),d=(kini-lalu)/1000;lalu=kini;this.elapsedTime=(kini-awalJam)/1000;return d}},mulai={},lampuNyala=true,tergigit=false,tUcap,sentuhAkhir=-9;
  function ucap(kunci){opts.onSay(kunci)}
  function tambahTusuk(){
    var diam=opts.isPaused();
    if(jadi>=TOTAL){jadi=KOLOM*3;for(var n=jadi;n<TOTAL;n++)setTusuk(n,0)}
    setTusuk(jadi,diam?1:.01);if(!diam)pop.push({n:jadi,s:0});jadi++;
  }
  function aksi(n){
    var t=jam.elapsedTime,diam=opts.isPaused();mulai[n]=t;sentuhAkhir=t;
    if(n==='bubu'){ucap('bubu');var v=new X.Vector3();kepala.getWorldPosition(v);v.y+=.6;v.project(cam);var b=kanvas.getBoundingClientRect();opts.onHearts(b.left+(v.x+1)/2*b.width,b.top+(1-v.y)/2*b.height)}
    if(n==='lampu'){lampuNyala=!lampuNyala;ucap(lampuNyala?'hidup':'mati')}
    if(n==='kopi')ucap('kopi');
    if(n==='kue'){tergigit=!tergigit;ucap(tergigit?'gigit':'baru');if(!tergigit){ujungKue.visible=true;remah.visible=false}}
    if(n==='laptop'){ketikN=diam?999:0;ucap('laptop')}
    if(n==='benang'){ucap('benang');if(diam){tambahTusuk();tambahTusuk();tambahTusuk();ujung.copy(lokalKain(tusuk[Math.min(jadi,TOTAL-1)].q))}else antre=Math.min(antre+3,9)}
    if(n==='kupu')ucap('kupu');
  }
  var sudut=0,target=0,tekan=null,geserDrag=false,arah={x:0,y:0};
  function putar(d){target=Math.max(-50,Math.min(50,d));opts.onAngle(target);sentuhAkhir=jam.elapsedTime}
  var ray=new X.Raycaster(),titik=new X.Vector2();
  function kena(e){
    var b=kanvas.getBoundingClientRect();titik.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(titik,cam);
    var h=ray.intersectObjects(dunia.children,true).filter(function(k){return !k.object.isLine&&!k.object.isSprite&&!k.object.isPoints&&k.object.visible})[0];
    for(var o=h&&h.object;o;o=o.parent)if(o.userData.aksi)return o.userData.aksi;
  }
  dengar(kanvas,'pointerdown',function(e){tekan={x:e.clientX,y:e.clientY,s:target};geserDrag=false});
  dengar(kanvas,'pointercancel',function(){tekan=null});
  dengar(window,'pointermove',function(e){
    var b=kanvas.getBoundingClientRect();
    if(b.width&&e.pointerType==='mouse'){arah.x=Math.max(-1,Math.min(1,(e.clientX-b.left-b.width/2)/(b.width/2)));arah.y=Math.max(-1,Math.min(1,(e.clientY-b.top-b.height/2)/(b.height/2)))}
    if(tekan){var dx=e.clientX-tekan.x;if(Math.abs(dx)>8){geserDrag=true;putar(tekan.s+dx*.28)}}
    else if(e.pointerType==='mouse'&&e.target===kanvas)kanvas.style.cursor=kena(e)?'pointer':'grab';
  });
  dengar(window,'pointerup',function(e){
    if(!tekan)return;var s=tekan;tekan=null;
    if(geserDrag||Math.abs(e.clientY-s.y)>10||e.target!==kanvas)return;
    var n=kena(e);if(n)aksi(n);
  });
  dengar(kanvas,'keydown',function(e){
    if(e.key==='ArrowLeft'){putar(target-10);e.preventDefault()}
    if(e.key==='ArrowRight'){putar(target+10);e.preventDefault()}
  });

  var lw=0,lh=0,jarak=12,elev=.55;
  function ukur(){
    var w=kanvas.clientWidth,h=kanvas.clientHeight;if(!w||!h||(w===lw&&h===lh))return;
    lw=w;lh=h;r.setSize(w,h,false);cam.aspect=w/h;
    var kecil=w<520,tg=Math.tan(15*Math.PI/180);
    jarak=Math.max((kecil?7.3:8.1)/(2*tg*cam.aspect),5.5/(2*tg));elev=(kecil?36:31)*Math.PI/180;
    cam.updateProjectionMatrix();
  }
  function lama(n){return mulai[n]==null?99:jam.elapsedTime-mulai[n]}
  /* pantulan "squash and stretch" saat benda disentuh */
  function kenyal(o,n,kuat){var diam=opts.isPaused();var a=lama(n),s=a<.6&&!diam?Math.sin(a*16)*Math.exp(-a*6)*(kuat||.16):0;o.scale.set(1-s*.6,1+s,1-s*.6)}
  /* benda berjatuhan satu per satu saat meja dibuka */
  var masuk=[laptop,bubu,lampu,mug,kue,bolaB,kain,hakpen,tikus,kupu].map(function(o,i){return {o:o,y:o.position.y,tunda:.1+i*.09}});
  function pantul(x){var c=1.70158,d=c+1;return 1+d*Math.pow(x-1,3)+c*Math.pow(x-1,2)}

  var kursorLalu=-1,terang=1,otomatis=0,jedaKetik=0,posKupu=new X.Vector3(),tmp=new X.Vector3(),camX=0,camY=0;
  (function gambar(){
    if(mati)return;rafId=requestAnimationFrame(gambar);
    var diam=opts.isPaused(),tenang=opts.isCalm;
    var dt=Math.min(jam.getDelta(),.05),t=jam.elapsedTime;
    if(!kanvas.offsetParent)return; /* tab disembunyikan */
    ukur();
    var kotak=kanvas.getBoundingClientRect();if(kotak.bottom<0||kotak.top>innerHeight)return;
    var h=diam?0:1;

    /* meja bergoyang pelan saat tidak disentuh; kamera mengikuti kursor sedikit */
    var santai=h&&!tenang&&t-sentuhAkhir>4?Math.sin(t*.35)*5:0;
    sudut+=(target+santai-sudut)*(diam?1:Math.min(1,dt*5));dunia.rotation.y=sudut*Math.PI/180;
    camX+=(arah.x*.55*h*(tenang?0:1)-camX)*(diam?1:Math.min(1,dt*3));camY+=(arah.y*.3*h*(tenang?0:1)-camY)*(diam?1:Math.min(1,dt*3));
    cam.position.set(camX,.55+Math.sin(elev)*jarak-camY,Math.cos(elev)*jarak);cam.lookAt(0,.55,0);

    /* kupu-kupu */
    var naikK=lama('kupu')<2.5&&h?Math.sin(lama('kupu')/2.5*Math.PI):0,tk=diam?1:t;
    posKupu.set(Math.sin(tk*.62)*2.1-.2,1.85+Math.sin(tk*1.7)*.28+naikK*.8,Math.sin(tk*1.24)*.85+.25);
    var lamaK=kupu.position.clone();kupu.position.copy(posKupu);
    if(h){var dx=posKupu.x-lamaK.x,dz=posKupu.z-lamaK.z;if(dx*dx+dz*dz>1e-6)kupu.rotation.y=Math.atan2(dx,dz)}
    sayap.forEach(function(s){s.g.rotation.z=s.s*(h?.25+Math.sin(t*(naikK?34:22))*.85:.5)});

    /* Bubu: napas 4s, kedip 6s, telinga 5.5s (dari contoh), ditambah ekor, menguap, mengintai */
    var senang=lama('bubu')<2.4,napas=h*(1-Math.cos(t*Math.PI/2))/2,siklus=t%13,kuap=h&&!senang&&siklus>9&&siklus<11?Math.sin((siklus-9)/2*Math.PI):0;
    napasG.scale.y=1+.06*napas;napasG.scale.x=1+.015*napas;
    var tengokY=0,tengokX=0;
    if(h&&!senang){tmp.copy(posKupu);tengokY=Math.max(-.6,Math.min(.6,(tmp.x-(bubu.position.x-.34))*.26));tengokX=-Math.max(-.1,Math.min(.22,(tmp.y-1.2)*.2))}
    kepala.rotation.y+=(tengokY-kepala.rotation.y)*(diam?1:Math.min(1,dt*4));
    kepala.rotation.x+=((senang?-.14:tengokX-kuap*.3)-kepala.rotation.x)*(diam?1:Math.min(1,dt*6));
    kepala.rotation.z=senang?Math.sin(t*5)*.09*h:-.05*napas;
    kepala.position.y=.88+napas*.035+kuap*.04;
    mangap.visible=kuap>.05;mangap.scale.set(1,Math.max(.01,kuap*1.3),.4);
    var lb=lama('bubu');bubu.position.y=.15+(h&&lb<.5?Math.sin(lb/.5*Math.PI)*.22:0);
    bubu.position.x=.3+(senang&&h?Math.sin(t*38)*.008:0);
    kenyal(bubu,'bubu',.1);
    kaki.forEach(function(k,i){k.position.y=.1+(senang&&h?Math.max(0,Math.sin(t*9+i*Math.PI))*.09:0)});
    ekorR.forEach(function(e,i){
      var g=h?Math.sin(t*(senang?7:2.1)-e.t*3.2)*e.t*e.t*(senang?.3:.2):0;
      e.o.position.set(e.p.x+g*.5,e.p.y+Math.max(0,g)*1.1*e.t,e.p.z+g);
    });
    var k=(t%6)/6,lid=.18;
    if(k>.38&&k<.45)lid=1.1;else if(k>.68&&k<.86)lid=.62;
    var buka=Math.max(0,1-lid*.9);
    mata.forEach(function(m){
      var tutup=senang||kuap>.25||(h&&buka<.12);
      m.iris.visible=m.kilau.visible=m.atas.visible=!tutup;m.senyum.visible=tutup;
      var s=h?buka:.7;m.iris.scale.y+=(.72*s-m.iris.scale.y)*(diam?1:.3);m.atas.scale.y=Math.max(.15,s);
    });
    var tw=(t%5.5)/5.5,kedut=h&&tw>.88&&tw<.94?Math.sin((tw-.88)/.06*Math.PI*2)*.3:0;
    telinga[0].rotation.z=.38+kedut;telinga[1].rotation.z=-.38-(h&&tw>.4&&tw<.46?Math.sin((tw-.4)/.06*Math.PI*2)*.25:0);
    zzz.forEach(function(z,i){
      var p=((t+i*1.33)%4)/4,v=new X.Vector3();kepala.getWorldPosition(v);dunia.worldToLocal(v);
      z.position.set(v.x+.4+p*.55+Math.sin(p*7)*.08,v.y+.45+p*1.0,v.z);z.scale.setScalar(.22+p*.2);
      z.material.opacity=(senang||!h||kuap>0)?0:(p<.25?p*3.6:.9*(1-p)/.75);
    });
    hati3.forEach(function(s,i){
      var a=lb-i*.14,p=a/1.4,v=new X.Vector3();
      if(!h||p<0||p>1){s.material.opacity=0;return}
      kepala.getWorldPosition(v);dunia.worldToLocal(v);
      s.position.set(v.x+(i-2)*.26+Math.sin(p*6+i)*.1,v.y+.35+p*1.3,v.z+.2);s.scale.setScalar(.16+Math.sin(p*Math.PI)*.16);s.material.opacity=1-p*p;
    });

    /* lampu: denyut 5s, kap mengangguk saat disentuh, debu cahaya */
    terang+=((lampuNyala?1:0)-terang)*(diam?1:Math.min(1,dt*8));
    var denyut=.92+.08*Math.cos(t*Math.PI*2/5)*h,ll=lama('lampu');
    kap.rotation.x=.18+(h&&ll<1.2?Math.sin(ll*13)*Math.exp(-ll*3.5)*.55:0);
    kenyal(lampu,'lampu',.1);
    sinarLampu.intensity=2.2*terang*denyut;halo.material.opacity=.95*terang*denyut;
    mBohlam.color.setRGB(.35+.65*terang,.3+.65*terang,.3+.47*terang);
    langit.intensity=(.3+.34*terang)*Math.PI;utama.intensity=(.16+.32*terang)*Math.PI;
    for(var i=0;i<46;i++){
      var s=benih[i],q=((s[1]-t*.035*(.5+s[2])*h)%1+1)%1,lebar=.25+(1-q)*.75;
      titikDebu[i*3]=2.0+(s[0]-.5)*lebar*1.6+Math.sin(t*.7+i)*.05*h;titikDebu[i*3+1]=.15+q*1.65;titikDebu[i*3+2]=-1.1+(s[2]-.5)*lebar*1.4;
    }
    geoDebu.attributes.position.needsUpdate=true;debu.material.opacity=.75*terang;

    /* kopi: uap bergiliran, cangkir meloncat saat disentuh */
    var lagi=lama('kopi')<2;
    uap.forEach(function(o,i){
      var p=(((h?t:1)*(lagi?2.4:1.15)+i*1.2)%3.6)/3.6;
      o.position.y=.78+p*.55;o.scale.setScalar((lagi?1.45:1.1)*(.8+p*.5));o.rotation.y=Math.sin(t*1.4+i)*.6*h;
      o.material.opacity=h?(p<.3?p/.3:(1-p)/.7)*(lagi?.9:.65):.3;
    });
    var g=lama('kopi');cangkir.position.y=.07+(h&&g<.5?Math.sin(g/.5*Math.PI)*.28:0);cangkir.rotation.z=g<1&&h?Math.sin(g*20)*.09*(1-g):0;

    /* cheesecake: garpu mengambil satu gigitan */
    var f=lama('kue'),maju=tergigit&&f<1.1?Math.sin(Math.min(1,f/1.1)*Math.PI):0;
    garpu.position.set(rumahGarpu.x-maju*.8*h,rumahGarpu.y+maju*.95*h,rumahGarpu.z-maju*.72*h);
    garpu.rotation.z=maju*.6*h;garpu.rotation.y=-maju*.5*h;
    if(tergigit&&(f>.5||diam)){ujungKue.visible=false;remah.visible=true}
    kenyal(kue,'kue',.1);kenyal(laptop,'laptop',.08);
    buah.rotation.y=h?Math.sin(t*1.3)*.25:0;

    /* rajut: hakpen menusuk sendiri pelan-pelan; disentuh, tiga tusukan cepat */
    if(h){
      otomatis+=dt;
      if(fase===0&&(antre>0||otomatis>2.2)){fase=.0001;otomatis=0}
      if(fase>0){
        var cepat=antre>0?4.2:1.9,sebelum=fase;fase+=dt*cepat;
        if(sebelum<.5&&fase>=.5){tambahTusuk();if(antre>0)antre--}
        if(fase>=1)fase=0;
      }
    }
    for(var i=pop.length-1;i>=0;i--){var pp=pop[i];pp.s=Math.min(1,pp.s+dt*4);setTusuk(pp.n,pantul(pp.s));if(pp.s>=1)pop.splice(i,1)}
    ujung.lerp(lokalKain(tusuk[Math.min(jadi,TOTAL-1)].q),diam?1:Math.min(1,dt*8));
    var tusukK=fase>0?Math.sin(fase*Math.PI*2):0;
    hakpen.position.set(ujung.x-tusukK*.11,.1+(fase>.5?Math.sin((fase-.5)*2*Math.PI)*.26:0)+Math.sin(t*2.2)*.012*h,ujung.z+tusukK*.05);
    badanHak.rotation.x=(fase>0?Math.sin(fase*Math.PI)*2.4:Math.sin(t*1.5)*.12*h);
    hakpen.rotation.z=.5-tusukK*.16;
    jerat.scale.setScalar(1+(fase>0?Math.sin(fase*Math.PI)*.5:0));
    var lr=lama('benang');gulung.rotation.y+=dt*(lr<1.6?9:(fase>0?2.5:.15))*h;gulung.rotation.x=lr<1.6&&h?Math.sin(lr*9)*.5*(1-lr/1.6):0;
    bolaB.position.set(-2.95+(h&&lr<1.6?Math.sin(lr/1.6*Math.PI)*.22:0),.36+(h&&lr<.6?Math.abs(Math.sin(lr/.6*Math.PI*2))*.2*(1-lr/.6):0),-.45);
    benangKeHakpen();

    /* masuk: jatuh memantul saat pertama dibuka */
    if(!h)masuk.forEach(function(m){m.o.visible=true;if(m.o!==kupu&&m.o!==hakpen)m.o.position.y=m.o===bubu?.15:m.y;m.selesai=true});
    if(h)masuk.forEach(function(m){
      var p=Math.max(0,Math.min(1,(t-m.tunda)/.7));if(p>=1&&m.selesai)return;
      m.o.visible=p>0;
      if(m.o!==kupu&&m.o!==hakpen&&m.o!==bubu&&m.o!==bolaB&&m.o!==cangkir)m.o.position.y=m.y+(1-pantul(p))*2.6;
      else if(m.o===bubu||m.o===bolaB||m.o===hakpen)m.o.position.y+=(1-pantul(p))*2.6;
      if(p>=1){m.selesai=true}
    });

    /* editor: mengetik terus, jeda, lalu ulang; kursor berkedip 1s */
    var kursor=diam?1:(Math.floor(t*2)%2);
    if(h&&ketikN<130){ketikT+=dt;if(ketikT>.06){ketikT=0;ketikN+=1;gambarKode(1)}}
    else if(h){jedaKetik+=dt;if(jedaKetik>3.5){jedaKetik=0;ketikN=0}else if(kursor!==kursorLalu){kursorLalu=kursor;gambarKode(!!kursor)}}
    else if(kursor!==kursorLalu){kursorLalu=kursor;gambarKode(true)}

    r.render(scene,cam);
  })();
  gambarKode(true);
  return {
    act:aksi,
    setAngle:function(d){target=Math.max(-50,Math.min(50,d));sentuhAkhir=jam.elapsedTime},
    setColors:function(nama){WARNA[nama].forEach(function(c,i){mGanti[i].color.setHex(c)})},
    dispose:function(){
      mati=true;cancelAnimationFrame(rafId);
      pendengar.forEach(function(p){p[0].removeEventListener(p[1],p[2])});
      scene.traverse(function(o){
        if(o.geometry)o.geometry.dispose();
        [].concat(o.material||[]).forEach(function(m){if(m.map)m.map.dispose();m.dispose()});
      });
      r.dispose();
    }
  };
}
