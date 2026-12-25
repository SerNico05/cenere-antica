/* ===== OMBRE DIREZIONALI, WebGL 1 ===== */
const shadows=(()=>{
  // Una profondità su due canali evita di richiedere WEBGL_depth_texture.
  const storeDepth=`
  void storeDepth(){
    highp float z=gl_FragCoord.z*255.;
    gl_FragColor=vec4(floor(z)/255.,fract(z),0.,1.);
  }`;
  const varyings=`
  varying highp vec4 vShadow;
  varying mediump vec3 vDirect;
  uniform highp vec4 uShade;`;
  const vertex=varyings+`
  uniform mat4 uLightVP;
  void projectShadow(vec3 w,vec3 n,vec3 light){
    float slope=1.-clamp(dot(n,uSun),0.,1.);
    vec3 offset=(n*(.7+1.15*slope)+uSun*.38)*uShade.x;
    vShadow.xyz=(uLightVP*vec4(w+offset,1.)).xyz*.5+.5;
    vShadow.w=distance(w.xz,uCam.xz)*uShade.w;
    vDirect=light;
  }`;
  const fragment=varyings+`
  uniform highp sampler2D uDepthMap;
  highp float occluded(highp vec2 uv){
    highp vec2 rg=texture2D(uDepthMap,uv).rg;
    return step(dot(rg,vec2(1.,1./255.)),vShadow.z);
  }
  float shadowFactor(){
    highp vec3 edge=abs(vShadow.xyz*2.-1.);
    float fade=1.-smoothstep(.76,1.,max(max(edge.x,edge.y),max(edge.z,vShadow.w*.54)));
    if(fade<=0.)return 0.;
    highp float d=uShade.y;
    highp vec2 p=vShadow.xy/d-.5;
    highp vec2 uv=(floor(p)+.5)*d;
    vec2 f=fract(p);
    highp vec2 x=vec2(d,0.),y=vec2(0.,d);
    // PCF interpolato in Media. In Alta, filtro lineare 3x3 a nove letture.
    float s;
    if(d>.0006){
      s=mix(mix(occluded(uv),occluded(uv+x),f.x),
            mix(occluded(uv+y),occluded(uv+x+y),f.x),f.y);
    }else{
      uv+=floor(f+.5)*d;f=fract(f+.5);
      vec3 wx=vec3(1.-f.x,1.,f.x)*.5;
      vec3 wy=vec3(1.-f.y,1.,f.y)*.5;
      vec3 rows=vec3(
        dot(wx,vec3(occluded(uv-x-y),occluded(uv-y),occluded(uv+x-y))),
        dot(wx,vec3(occluded(uv-x),occluded(uv),occluded(uv+x))),
        dot(wx,vec3(occluded(uv-x+y),occluded(uv+y),occluded(uv+x+y))));
      s=dot(wy,rows);
    }
    return s*fade*uShade.z;
  }`;
  const vp=new Float32Array(16),params=new Float32Array(4);
  let world,skin,castWorld,castSkin,fb,texture,depth,limit=0,size=0,active=false,failed=false;
  function init(){
    const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);
    limit=min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    if(!precision||precision.precision<16||limit<512)return false;
    const pass='precision highp float;uniform mat4 uLightVP;';
    const end='void main(){gl_Position=uLightVP*vec4(worldPos(),1.);}';
    castWorld=prog(pass+'uniform vec4 uFP;uniform vec3 uCam;'+WORLD_POS+end,
      'precision mediump float;'+storeDepth+'void main(){storeDepth();}');
    castSkin=prog(pass+SKIN_POS+end,
      'precision mediump float;'+DISSOLVE+storeDepth+'void main(){dissolve();storeDepth();}');
    world=surfaceProgram(false,{vertex,fragment});
    skin=surfaceProgram(true,{vertex,fragment});
    return true
  }
  function release(){
    if(!fb)return;
    gl.deleteFramebuffer(fb);gl.deleteRenderbuffer(depth);gl.deleteTexture(texture);
    fb=depth=texture=null;size=0;active=false
  }
  function allocate(n){
    release();
    fb=gl.createFramebuffer();depth=gl.createRenderbuffer();texture=gl.createTexture();
    if(!fb||!depth||!texture)return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
    gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,n,n);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE)return false;
    size=n;
    return true
  }
  // Vista ortografica dalla luce. Arrotondare sul reticolo dei texel stabilizza
  // i bordi quando la telecamera segue il giocatore a piccoli passi.
  function projectLight(){
    const radius=size>=2048?36:size>=1024?23:15;
    const cx=PL.x+CAM.dx*radius*.32,cy=PL.y+1,cz=PL.z+CAM.dz*radius*.32;
    const [x,y,z]=E.dir,l=hyp(x,z),rx=z/l,rz=-x/l;
    function axis(i,a,b,c,r){
      vp[i]=a/r;vp[i+4]=b/r;vp[i+8]=c/r;
      const t=-(a*cx+b*cy+c*cz)/r;
      vp[i+12]=i==2?t:Math.round(t*size*.5)*2/size
    }
    axis(0,rx,0,rz,radius);
    axis(1,rz*y,l,-rx*y,radius);
    axis(2,-x,-y,-z,92);
    vp[15]=1;
    params[0]=radius*2/size;params[1]=1/size;
    params[2]=(.86-.18*E.night)*(.74+.26*sstep(.12,.34,y));
    params[3]=1/radius
  }
  // La vista della luce include anche oggetti fuori dall'inquadratura.
  function touches(x,y,z,w,h){
    for(let i=0;i<3;i++){
      const a=vp[i],b=vp[i+4],c=vp[i+8];
      if(abs(x*a+y*b+z*c+vp[i+12])>1+w*(abs(a)+abs(c))+h*abs(b))return false
    }
    return true
  }
  function actor(e){
    const s=e.T.scale||1;
    if(e.dis>=1||!touches(e.x,e.y+s+(e.lift||0),e.z,s*2.7,s*2.7))return;
    gl.uniform1f(castSkin.u.uDis,e.dis||0);
    drawBody(castSkin.u,e)
  }
  function draw(room,quality){
    active=false;
    if(!quality){release();return}
    if(room||failed)return;
    try{
      if(!world&&!init()){failed=true;return}
      const n=min(limit,RS.dm<.8?512:RS.s<.7?quality/2:quality);
      if(size!=n&&!allocate(n)){release();failed=true;return}
    }catch(error){
      release();failed=true;console.warn('Ombre dinamiche disattivate',error);return
    }
    projectLight();
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,size,size);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
    gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.clearColor(.04,.03,.03,1);
    gl.useProgram(castWorld.p);
    gl.uniformMatrix4fv(castWorld.u.uLightVP,false,vp);
    gl.uniform4f(castWorld.u.uFP,0,0,G.t,0);gl.uniform3f(castWorld.u.uGr,0,0,0);
    for(const c of CHK){
      if(touches(c.x+CH*.5,(c.y0+c.y1)*.5,c.z+CH*.5,CH*.5+c.pad,(c.y1-c.y0)*.5))drawMesh(c.m)
    }
    gl.useProgram(castSkin.p);gl.uniformMatrix4fv(castSkin.u.uLightVP,false,vp);
    if(G.mode!='film'){actor(PL);if(PL.mount)actor(ELK);if(!neraGone())actor(NPC)}
    for(const r of RPS)if(r.ok){actor(r);if(r.mount)actor(r.elk)}
    for(const e of EN)if(!e.far)actor(e);
    if(G.mode!='film'&&window.STORY)for(const e of Object.values(STORY.SNPC))if(e.active&&!depthAt(e.x))actor(e);
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,texture);gl.activeTexture(gl.TEXTURE0);
    active=true
  }
  function use(p){
    const program=active&&p===PS?world:active&&p===PK?skin:p;
    gl.useProgram(program.p);
    const u=program.u;
    if(program!==p){
      gl.uniformMatrix4fv(u.uLightVP,false,vp);
      gl.uniform4fv(u.uShade,params);gl.uniform1i(u.uDepthMap,4)
    }
    return u
  }
  return {draw,use,get active(){return active},get size(){return size}}
})();
