// Haqiqiy 3D tanga (WebGL): old va orqa yuz, qirrali yon tomon, yorug'lik va jonli effektlar
(() => {
  const VS = `attribute vec3 p,n;attribute vec2 uv;attribute float part;uniform mat3 rot;uniform float zoom;
  varying vec3 vN,vP;varying vec2 vUv;varying float vPart;varying mat3 vRot;
  void main(){vec3 q=rot*p;vN=rot*n;vP=q;vUv=uv;vPart=part;vRot=rot;float w=(5.0-q.z)/5.0;gl_Position=vec4(q.xy*zoom,-q.z*.3*w,w);}`;
  const FS = `precision mediump float;
  varying vec3 vN,vP;varying vec2 vUv;varying float vPart;varying mat3 vRot;
  uniform sampler2D front,back;uniform float t,type;uniform vec3 glow;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
  float lum(vec3 c){return dot(c,vec3(.3,.6,.1));}
  float spark(vec2 p,float n){vec2 g=floor(p*n),f=fract(p*n)-.5;float h=hash(g);float s=pow(max(0.0,sin(t*2.2+h*40.0)),14.0)*step(.72,h);
    return s*(max(0.0,1.0-22.0*abs(f.x*f.y))*max(0.0,1.0-2.2*length(f)));}
  // Har bir tanganing jonli qismi
  vec3 alive(vec2 uv){
    vec2 d=(uv-.5)*2.0;float r=length(d),a=atan(d.y,d.x);
    float inner=smoothstep(.71,.64,r);
    vec3 raw=texture2D(front,uv).rgb;
    float gold=smoothstep(.42,.62,raw.r)*smoothstep(.02,.16,raw.g-raw.b)*smoothstep(.0,.06,raw.r-raw.g);
    float free=inner*(1.0-gold);
    vec2 w=uv;
    if(type==1.0) w+=vec2(sin(d.y*16.0+t*2.0),cos(d.x*14.0+t*1.6))*.006*free;
    if(type==7.0){float wing=smoothstep(.14,.6,abs(d.x))*smoothstep(.45,.05,abs(d.y+.12))*smoothstep(.74,.6,r);w.y+=sin(t*3.2)*.022*wing;}
    if(type==6.0){vec2 e=vec2(d.x/.64,(d.y+.13)/.38);float eye=smoothstep(1.0,.55,length(e));
      // qorachiq atrofga qaraydi va kengayib-torayadi
      float look=sin(t*.7)*.05+sin(t*1.9)*.015;float wide=1.0+.55*sin(t*1.3);
      float dx=d.x-look*eye;dx=dx/(1.0+(wide-1.0)*.6*smoothstep(.2,.0,abs(dx)));
      w=mix(uv,vec2(dx,d.y)*.5+.5,eye);}
    vec3 c=texture2D(front,w).rgb;
    // tiniqlashtirish
    vec2 px=vec2(1.0/512.0,0.0);
    c+=(c*4.0-texture2D(front,w+px).rgb-texture2D(front,w-px).rgb-texture2D(front,w+px.yx).rgb-texture2D(front,w-px.yx).rgb)*.32;
    if(type==0.0||type==4.0){float sp=type==4.0?2.4:1.0;float arm=pow(.5+.5*sin(a*3.0-t*1.4*sp+r*15.0),3.0);
      c+=glow*arm*noise(d*7.0+t*.3)*.55*free;c+=spark(d+vec2(t*.01,0),11.0)*free;}
    else if(type==1.0){float k=noise(d*6.0+vec2(t*.5,-t*.3))*noise(d*9.0-t*.4);c+=vec3(.3,.75,1.0)*pow(k*1.9,3.0)*.8*free;c+=spark(d,9.0)*free;}
    else if(type==2.0){float ray=pow(.5+.5*sin(a*7.0+t*.9),6.0)+pow(.5+.5*sin(a*5.0-t*.6),8.0);c+=vec3(.35,1.0,.6)*ray*(1.0-r)*.55*free;c+=spark(d,8.0)*free;}
    else if(type==3.0){float f=noise(vec2(d.x*6.0,d.y*5.0+t*2.4))*noise(vec2(d.x*11.0,d.y*9.0+t*3.6));
      c+=vec3(1.0,.42,.05)*f*f*2.6*free*(.45+d.y*.55);c+=vec3(1.0,.7,.2)*spark(d+vec2(sin(t)*.02,t*.12),12.0)*free;}
    else if(type==5.0){c+=glow*(.14+.14*sin(t*2.0))*free*(1.0-r);c+=spark(d,7.0)*inner;}
    else if(type==6.0){vec2 e=vec2(d.x/.66,(d.y+.13)/.40);float open=1.0-pow(max(0.0,sin(t*.9)),60.0);
      float in_=smoothstep(1.05,.9,length(e));float lid=smoothstep(open-.04,open+.04,abs(e.y)/sqrt(max(.001,1.0-e.x*e.x)));
      vec3 skin=texture2D(front,vec2(uv.x,.79-(uv.y-.5)*.12)).rgb;
      c=mix(c,skin*(.7+.3*abs(e.y)),in_*lid*(1.0-gold*step(.2,d.y)));
      c+=vec3(1.0,.5,.05)*(.12+.12*sin(t*2.6))*in_*(1.0-lid)*(1.0-gold)*(1.0-r);}
    else if(type==7.0){c+=vec3(.25,.6,1.0)*(.2+.2*sin(t*2.4))*free*smoothstep(.5,.0,length(d+vec2(0,.45)));c+=spark(d,9.0)*inner;}
    else if(type==8.0){vec3 rain=.5+.5*cos(6.283*(vec3(0,.33,.67)+a*.5+r*1.6-t*.25));c+=rain*lum(c)*.42*inner*(1.0-gold);c+=spark(d,8.0)*1.3*inner;}
    else if(type==9.0){float ray=pow(.5+.5*sin(a*12.0+t*.8),10.0)+pow(.5+.5*sin(a*8.0-t*.5),12.0);
      c+=vec3(1.0,.92,.65)*ray*(1.0-r)*.8*inner*(1.0-gold*.7);c+=spark(d,7.0)*1.4;}
    // gardishdagi toshlar yaltiraydi
    float gem=smoothstep(.7,.76,r)*smoothstep(.5,.85,lum(c));
    c+=glow*gem*pow(max(0.0,sin(t*2.0+hash(floor(uv*9.0))*30.0)),6.0)*.9;
    return c;
  }
  void main(){
    vec3 n=normalize(vN),c;float shine=.0;
    vec3 L=normalize(vec3(-.45+.5*sin(t*.8),.55+.2*cos(t*.6),1.0)),V=normalize(vec3(0,0,5)-vP);
    if(vPart<1.5){
      vec2 uv=vUv;
      vec3 base=vPart<.5?alive(uv):texture2D(back,uv).rgb;
      // bo'rtma: yorug' joylar balandroq
      float e=1.0/256.0;
      float hx=vPart<.5?lum(texture2D(front,uv+vec2(e,0)).rgb)-lum(texture2D(front,uv-vec2(e,0)).rgb):lum(texture2D(back,uv+vec2(e,0)).rgb)-lum(texture2D(back,uv-vec2(e,0)).rgb);
      float hy=vPart<.5?lum(texture2D(front,uv+vec2(0,e)).rgb)-lum(texture2D(front,uv-vec2(0,e)).rgb):lum(texture2D(back,uv+vec2(0,e)).rgb)-lum(texture2D(back,uv-vec2(0,e)).rgb);
      vec3 local=vec3((vPart<.5?-1.0:1.0)*hx*1.3,hy*1.3,vPart<.5?1.0:-1.0);
      // chetdagi qiya gardish
      vec2 q=(uv-.5)*2.0;float bev=smoothstep(.91,1.0,length(q));
      local.xy+=vec2((vPart<.5?1.0:-1.0)*q.x,-q.y)*bev*1.5;
      n=normalize(vRot*local);
      float dif=max(dot(n,L),0.0);
      shine=pow(max(dot(n,normalize(L+V)),0.0),28.0)*(.25+lum(base)*.75);
      c=base*(.52+.66*dif)+vec3(1.0,.93,.72)*shine*.6;
      // metallda atrof aks etadi
      vec3 rf=reflect(-V,n);
      float env=smoothstep(.25,.9,.5+.5*sin(rf.x*5.0+rf.y*3.0+t*.5))*.6+smoothstep(.55,1.0,rf.y)*.8;
      float metal=smoothstep(.12,.4,base.r-base.b)+bev;
      c+=mix(base,vec3(1.0,.9,.6),.5)*env*min(metal,1.0)*.3;
      c=(c-.5)*1.08+.5;
    }else{
      float ridge=.5+.5*sin(vUv.x*6.2832*120.0);
      float dif=max(dot(n,L),0.0);
      c=mix(vec3(.32,.2,.03),vec3(1.0,.8,.34),ridge*.75)*(.35+.8*dif)+pow(max(dot(n,normalize(L+V)),0.0),20.0)*.7;
    }
    // vaqti-vaqti bilan o'tadigan nur chizig'i
    float s=fract(t/4.0)*5.0-2.0;c+=vec3(1.0,.96,.85)*smoothstep(.22,.0,abs(vP.x+vP.y*.5-s))*.22;
    gl_FragColor=vec4(c,1.0);
  }`;

  function mesh() {
    const N = 96, T = .085, v = [];
    const put = (p, n, u, part) => v.push(...p, ...n, ...u, part);
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.2831853, b = (i + 1) / N * 6.2831853;
      const A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)];
      const uv = (q, m) => [.5 + m * q[0] * .497, .5 - q[1] * .497];
      put([0, 0, T], [0, 0, 1], [.5, .5], 0); put([...A, T], [0, 0, 1], uv(A, 1), 0); put([...B, T], [0, 0, 1], uv(B, 1), 0);
      put([0, 0, -T], [0, 0, -1], [.5, .5], 1); put([...B, -T], [0, 0, -1], uv(B, -1), 1); put([...A, -T], [0, 0, -1], uv(A, -1), 1);
      const ua = [i / N, 0], ub = [(i + 1) / N, 0];
      put([...A, T], [...A, 0], ua, 2); put([...A, -T], [...A, 0], ua, 2); put([...B, T], [...B, 0], ub, 2);
      put([...B, T], [...B, 0], ub, 2); put([...A, -T], [...A, 0], ua, 2); put([...B, -T], [...B, 0], ub, 2);
    }
    return new Float32Array(v);
  }

  // Orqa yuz: old yuz gardishi va o'rtada Tencoin muhri
  function backFace(img, color, name) {
    const S = 512, c = S / 2, cv = Object.assign(document.createElement('canvas'), { width: S, height: S }), x = cv.getContext('2d');
    x.drawImage(img, 0, 0, S, S);
    const R = c * .705;
    const g = x.createRadialGradient(c - 50, c - 70, 20, c, c, R);
    g.addColorStop(0, color); g.addColorStop(.45, '#2a1c55'); g.addColorStop(1, '#0a0718');
    x.fillStyle = g; x.beginPath(); x.arc(c, c, R, 0, 7); x.fill();
    const gold = x.createLinearGradient(0, c - 90, 0, c + 90);
    gold.addColorStop(0, '#fff6c4'); gold.addColorStop(.5, '#f2c23a'); gold.addColorStop(.62, '#a87208'); gold.addColorStop(1, '#ffe38a');
    x.strokeStyle = gold;
    for (const [rad, w] of [[R, 10], [R - 16, 3], [R * .6, 3]]) { x.lineWidth = w; x.beginPath(); x.arc(c, c, rad, 0, 7); x.stroke(); }
    x.fillStyle = gold; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 24px "Plus Jakarta Sans",sans-serif';
    const ring = 'AVENZO BATTLEWORLD ★ TENCOIN ★ ';
    [...ring].forEach((ch, i) => { x.save(); x.translate(c, c); x.rotate(i / ring.length * 6.2831853); x.fillText(ch, 0, -R * .77); x.restore(); });
    x.shadowColor = '#000b'; x.shadowOffsetY = 7; x.shadowBlur = 6;
    x.font = '700 110px Georgia,"Times New Roman",serif'; x.fillText('ZC', c, c - 8);
    x.font = '800 20px "Plus Jakarta Sans",sans-serif'; x.fillText(name.toUpperCase(), c, c + 66);
    x.font = '40px serif'; x.fillText('★', c, c - 90);
    return cv;
  }

  const canvas = document.createElement('canvas');
  canvas.className = 'coin-gl';
  let gl, U, count, skin = -1, mode = 'tap', box = null, raf = 0, dead = false;
  const tex = [], images = {};
  let yaw = 0, pitch = 0, vy = 0, vx = 0, drag = null, touched = 0, last = 0, held = 0;

  function init() {
    if (gl || dead) return !!gl;
    gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) { dead = true; return false; }
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn('coin3d', gl.getProgramInfoLog(prog)); dead = true; gl = null; return false; }
    gl.useProgram(prog);
    const data = mesh(); count = data.length / 9;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [['p', 3, 0], ['n', 3, 3], ['uv', 2, 6], ['part', 1, 8]].forEach(([name, size, off]) => {
      const at = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 36, off * 4);
    });
    U = Object.fromEntries(['rot', 'zoom', 'front', 'back', 't', 'type', 'glow'].map(n => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform1i(U.front, 0); gl.uniform1i(U.back, 1); gl.uniform1f(U.zoom, .87);
    gl.enable(gl.DEPTH_TEST);
    for (let i = 0; i < 2; i++) {
      tex[i] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
      for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; skin = -1; box?.classList.remove('gl'); });
    return true;
  }
  const upload = (unit, src) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[unit]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };

  function frame(now) {
    raf = 0;
    if (!gl || !box?.isConnected || !box.offsetParent) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const px = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
    if (px && canvas.width !== px) { canvas.width = canvas.height = px; gl.viewport(0, 0, px, px); }
    if (mode === 'turn') {
      if (!drag) {
        yaw += vy * dt; pitch += vx * dt; vy *= .94; vx *= .94;
        if (now - touched > 2200) { yaw += .7 * dt; pitch += (Math.sin(now / 1400) * .22 - Math.sin(pitch)) * dt; }
      }
    } else if (now - held > 1400) {
      // Bosish ekrani: tanga tik turadi; bosilsa egilib, aylantirilsa biroz turib qaytadi
      // Tinch turganda ham tirik: sekin chayqalib turadi
      const live = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
      const ty = Math.round(yaw / 6.2831853) * 6.2831853 + live * Math.sin(now / 760) * .3, tx = Math.round(pitch / 6.2831853) * 6.2831853 + live * Math.sin(now / 1130) * .13;
      vy += ((ty - yaw) * 160 - vy * 18) * dt; vx += ((tx - pitch) * 160 - vx * 18) * dt;
      yaw += vy * dt; pitch += vx * dt;
    }
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
    // ustun bo'yicha: Rx(pitch) * Ry(yaw)
    gl.uniformMatrix3fv(U.rot, false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
    gl.uniform1f(U.t, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : now / 1000);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    raf = requestAnimationFrame(frame);
  }

  canvas.addEventListener('pointerdown', e => {
    if (mode !== 'turn') return;
    drag = [e.clientX, e.clientY]; vy = vx = 0; try { canvas.setPointerCapture(e.pointerId); } catch {}
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = (e.clientX - drag[0]) * .014, dy = (e.clientY - drag[1]) * .014;
    yaw += dx; pitch += dy; vy = dx * 40; vx = dy * 40; drag = [e.clientX, e.clientY]; touched = performance.now();
  });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { drag = null; touched = performance.now(); });

  function mount(target, i, how, color, name) {
    if (!init()) return false;
    box = target; mode = how; yaw = pitch = vy = vx = 0; drag = null; touched = 0; held = -1e9;
    if (how === 'turn') { yaw = -.5; pitch = .15; }
    const show = img => {
      if (box !== target || !gl) return;
      if (skin !== i) { upload(0, img); upload(1, backFace(img, color, name)); gl.uniform1f(U.type, i); gl.uniform3fv(U.glow, [1, 3, 5].map(k => parseInt(color.slice(k, k + 2), 16) / 255)); skin = i; }
      target.append(canvas); target.classList.add('gl');
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const img = images[i] ||= Object.assign(new Image(), { src: `/coins/zc${i}.webp` });
    if (img.complete && img.naturalWidth) show(img); else img.addEventListener('load', () => show(img), { once: true });
    return true;
  }
  // Bosilgan tomonga egilish
  const kick = (x, y) => { if (performance.now() - held > 1400) { vy += x * 4.2; vx += y * 4.2; } };
  const grab = (dx, dy) => { yaw += dx; pitch += dy; vy = vx = 0; held = performance.now(); };
  window.Coin3D = { mount, kick, grab };
})();
