/* Two doves behind everything, flying the path of a DNA strand while the page is scrolled:
   they circle one another down the screen when you scroll down, and back up when you scroll up.
   Their size and opacity are in style.css (.dove). The flight is set here. */
{
const TURN=2.3;      // screens of scrolling for one full twist (bigger = slower)
const FALL=2.9;      // screens of scrolling to travel from the top of the screen to the bottom
const WIDE=.36;      // how far they swing out from the middle, as a share of the screen width
const FLAP=.0085;    // wing beat per scrolled pixel
const LIMIT=8;       // top speed, however fast the page is scrolled
const {sin,cos,PI,hypot,abs,min,max}=Math,mix=(a,b,t)=>a+(b-a)*t;

/* ---- the bird, modelled in 3D: x forward, y up, z out along the wing ---- */
const PIT=.2,cp=cos(PIT),sp=sin(PIT);let cy=1,sy=0;                 // cy, sy: which way the bird is facing
const P=(x,y,z)=>{const X=x*cy-z*sy,Z=x*sy+z*cy;return[X,-(y*cp-Z*sp)]};
function wing(side,beat){
  const lift=sin(beat),vel=cos(beat);                // lift: 1 up, -1 down. vel>0: rising
  const a=.3+.72*lift,b=a-.5*vel+.1,fold=max(0,vel)*.38;
  const E=62,H=66*(1-fold*.35);
  const at=(u,c,h=0)=>{                              // a point on the wing surface -> screen
    const i=min(u,E),o=max(0,u-E);
    return P(24-c,16+i*sin(a)+o*sin(b)+h,side*(9+i*cos(a)+o*cos(b)))};
  const lead=u=>u<E?mix(4,-20,(u/E)**1.2):mix(-20,2+fold*30,((u-E)/H)**1.5);   // front edge of the wing
  const f=[];
  const row=(n,k,w,tone)=>{for(let i=0;i<n;i++){const t=i/(n-1),u=mix(4,E+H*.8,t),hand=max(0,(t-.46)/.54);
    const ang=mix(.04,1.2-fold*.75,hand**1.25),L=(t<.46?mix(56,66,t/.46):mix(66,96,hand**.8))*k,c=lead(u)+3;
    const bend=-vel*9*hand*k;
    f.push([at(u,c),at(u+sin(ang)*L*.55,c+cos(ang)*L*.55,bend*.2),at(u+sin(ang)*L,c+cos(ang)*L,bend),w*(1+.12*hand),tone,t])}};
  row(19,1,8.6,0);row(16,.62,8.4,1);row(13,.34,8,2);
  const edge=[];for(let i=0;i<=12;i++){const u=mix(0,E+H*.86,i/12);edge.push(at(u,lead(u)))}
  return{f,edge};
}
function feather(g,[r,m,t,w],fill,line){
  const dx=t[0]-r[0],dy=t[1]-r[1],l=hypot(dx,dy)||1,k=w*min(1,.35+l/70),nx=-dy/l*k,ny=dx/l*k;
  g.beginPath();g.moveTo(r[0],r[1]);
  g.bezierCurveTo(m[0]+nx*.9-dx*.2,m[1]+ny*.9-dy*.2,m[0]+nx*1.15+dx*.32,m[1]+ny*1.15+dy*.32,t[0],t[1]);
  g.bezierCurveTo(m[0]-nx*1.15+dx*.32,m[1]-ny*1.15+dy*.32,m[0]-nx*.9-dx*.2,m[1]-ny*.9-dy*.2,r[0],r[1]);
  g.fillStyle=fill;g.fill();g.strokeStyle=line;g.stroke()}
const tint=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.substr(i,2),16),parseInt(b.substr(i,2),16),t)).toString(16).padStart(2,'0')).join('');
function drawWing(g,side,beat){
  const {f,edge}=wing(side,beat),c=(a,b)=>side<0?tint(a,b,cy):a;   // the far wing sits in soft shade
  const r=edge[0],q=edge[12],gr=g.createLinearGradient(r[0],r[1],q[0],q[1]);
  gr.addColorStop(0,c('#fffdfb','#eadfdc'));gr.addColorStop(.55,c('#fff6f4','#e3d8dc'));gr.addColorStop(1,c('#f0d3dc','#d3cfdc'));const cover=c('#fffdfc','#efe6e3');
  g.lineWidth=.7;
  for(const x of f)feather(g,x,x[4]?cover:gr,'#94808c99');
  g.beginPath();edge.forEach((e,i)=>i?g.lineTo(...e):g.moveTo(...e));g.lineWidth=7;g.lineCap=g.lineJoin='round';g.strokeStyle=cover;g.stroke()}
function tube(g,pts){                                 // body: round sections joined up, so it holds from any side
  const q=pts.map(p=>[...P(p[0],p[1],p[2]),p[3]]);g.beginPath();
  q.forEach((p,i)=>{g.moveTo(p[0]+p[2],p[1]);g.arc(p[0],p[1],p[2],0,2*PI);const n=q[i+1];if(!n)return;
    const dx=n[0]-p[0],dy=n[1]-p[1],l=hypot(dx,dy),e=p[2]-n[2];if(l<=abs(e)+.01)return;
    const m=Math.atan2(dy,dx),t=Math.acos(e/l),A=m+t,B=m-t;
    g.moveTo(p[0]+cos(B)*p[2],p[1]+sin(B)*p[2]);g.lineTo(n[0]+cos(B)*n[2],n[1]+sin(B)*n[2]);g.lineTo(n[0]+cos(A)*n[2],n[1]+sin(A)*n[2]);g.lineTo(p[0]+cos(A)*p[2],p[1]+sin(A)*p[2]);g.closePath()})}
function dove(g,beat){
  const bob=-sin(beat)*4;g.save();g.translate(0,bob);
  drawWing(g,-1,beat-.12);
  g.lineWidth=.7;const spread=.34+.1*cos(beat);       // tail
  for(const i of[-4,4,-3,3,-2,2,-1,1,0]){const a=i/4*spread,L=78-abs(i)*2.4,y=-4-L*.1;
    feather(g,[P(-48,2,i*1.6),P(-48-L*.55*cos(a),y*.6,L*.55*sin(a)+i*1.6),P(-48-L*cos(a),y,L*sin(a)+i*1.6),8.5],i%2?'#fbf1ef':'#fffaf8','#9a838d90')}
  tube(g,[[-66,0,0,3],[-50,1,0,9],[-28,2,0,17],[-4,2,0,23],[20,5,0,24],[40,12,0,19],[54,20,0,14.5],[64,25,0,14],[73,26,0,11.5],[79,25,0,6]]);
  const b=g.createLinearGradient(0,-34,0,30);b.addColorStop(0,'#fffefd');b.addColorStop(.55,'#fdf5f2');b.addColorStop(1,'#dccfd6');g.fillStyle=b;g.fill();
  const k=P(77,25,3),t=P(91,20,2);                    // beak and eye
  g.beginPath();g.moveTo(k[0]-2,k[1]-3.5);g.quadraticCurveTo(k[0]+8,k[1]-3,t[0],t[1]+1);g.quadraticCurveTo(k[0]+7,k[1]+3.5,k[0]-3,k[1]+3.5);g.fillStyle='#e0a29c';g.fill();
  g.fillStyle='#4a3b40';for(const z of sy>.8?[11,-11]:[11]){const e=P(70,29,z);g.beginPath();g.arc(e[0],e[1],2,0,7);g.fill()}
  drawWing(g,1,beat);g.restore()}

/* ---- placing them: one pair behind the page, one pair inside every gallery page ---- */
const sets=[];
function pair(host,where){const c=[0,1].map(()=>{const e=document.createElement('canvas');e.className='dove';e.setAttribute('aria-hidden','true');host.insertAdjacentElement(where,e);return e});sets.push({host,c})}
const sky=document.createElement('div');sky.className='sky';document.querySelector('.paper').after(sky);pair(sky,'beforeend');
document.querySelectorAll('.panel').forEach(p=>pair(p,'afterbegin'));
let W=0,H=0,box=0,dpr=1,last=scrollY,speed=0,beat=.6,way=0,dir=1;
function size(){W=document.documentElement.clientWidth;H=innerHeight;dpr=min(devicePixelRatio||1,1.5);box=sky.firstChild.offsetWidth;sets.forEach(s=>s.c.forEach(c=>c.width=c.height=box*dpr));draw()}
function draw(){
  const seen=sets.filter((s,i)=>{if(!i)return true;const r=s.host.getBoundingClientRect();return r.bottom>0&&r.top<H});
  const a=.55+way/H/TURN*2*PI,room=H+box*.26,f=((.42+way/H/FALL)%1+1)%1,y=f*room-box*.06,ends=min(1,f/.07,(1-f)/.07);   // soft at the top and bottom
  // the two strands: same height, opposite sides. near: 1 in front, -1 behind
  const birds=[0,PI].map((o,i)=>({x:cos(a+o),near:sin(a+o),go:-sin(a+o)*dir,beat:beat+i*1.9})).sort((p,q)=>p.near-q.near);
  birds.forEach((b,i)=>{
    const v=Math.sign(b.go)*abs(b.go)**.45*.88,flip=v<0?-1:1;cy=abs(v);sy=Math.sqrt(1-cy*cy);   // face the way it flies
    const first=seen[0].c[i],g=first.getContext('2d'),k=box*dpr/400*(.86+.16*b.near);
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,first.width,first.height);
    g.translate(first.width/2,first.height/2);g.scale(flip*k,k);g.rotate((-.06+.24*dir)*cy);dove(g,b.beat);
    const t=`translate3d(${(W/2+b.x*W*WIDE-box/2).toFixed(1)}px,${(y-box/2).toFixed(1)}px,0)`,n=((.84+.16*b.near)*ends).toFixed(3);
    seen.forEach((s,j)=>{if(j){const h=s.c[i].getContext('2d');h.clearRect(0,0,first.width,first.height);h.drawImage(first,0,0)}s.c[i].style.transform=t;s.c[i].style.setProperty('--near',n)})})}
function fly(){                                       // runs every frame, draws only while there is movement
  requestAnimationFrame(fly);
  const y=scrollY,d=max(-90,min(90,y-last));last=y;
  if(!d&&abs(speed)<.03){speed=0;return}
  speed+=(d-speed)*(abs(d)>abs(speed)?.07:.04);speed=max(-LIMIT,min(LIMIT,speed));way+=speed;
  if(abs(speed)>.4)dir+=(Math.sign(speed)-dir)*.05;    // turn round gently when the scrolling changes direction
  beat+=abs(speed)*FLAP+.018*min(1,abs(speed));draw()}
size();addEventListener('resize',size);requestAnimationFrame(fly);
}
