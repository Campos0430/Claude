(() => { const { look, big, txt, OX, W, H, TE, AM, BOOT, DUST, ST, FU, shoot, update, cam, marsDay, GU } = window.K; const gl = document.querySelector('#stage canvas');
 const grab = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(gl,0,0); return c; };
 window.K.update(38.25); look([-1.5,.5,13.6],[-.5,.1,0],40,{ ap: .18, near: .3, far: 200 }); shoot(38.15); const inset = grab();
 update(.5); DUST.U.uA.value = .32; BOOT.position.y = 0; BOOT.rotation.z = 0; const D = 1180, yaw = -.38, pit = .13; look([-5+Math.sin(yaw)*D*Math.cos(pit),62+Math.sin(pit)*D,-50+Math.cos(yaw)*D*Math.cos(pit)],[-5,62,-50],40,{ near: 40, far: 200000, ap: .05, foc: D*.96 }); ST.exp = 1.2; shoot(.5);
 const x = OX; x.clearRect(0,0,W,H); const g = x.createLinearGradient(0,0,0,760); g.addColorStop(0,'rgba(30,8,3,.55)'); g.addColorStop(1,'rgba(30,8,3,0)'); x.fillStyle = g; x.fillRect(0,0,W,760);
 const cx = 560, cy = 1460, r = 375; x.save(); x.strokeStyle = 'rgba(20,6,2,.9)'; x.lineWidth = 34; x.beginPath(); x.arc(cx,cy,r,0,7); x.stroke(); x.restore(); x.save(); x.beginPath(); x.arc(cx,cy,r,0,7); x.clip(); const s = 1.0; x.drawImage(inset,cx-W*s/2+0,cy-H*s/2,W*s,H*s); x.restore(); x.save(); x.strokeStyle = TE; x.lineWidth = 16; x.shadowColor = TE; x.shadowBlur = 46; x.beginPath(); x.arc(cx,cy,r,0,7); x.stroke(); x.restore();
 txt(x,'microbio hipotético',W/2,1888,'800 44px Mont','#fff','center',1);
 big(x,'2 mm',W/2,330,380,AM,1); big(x,'BAJO TU BOTA',W/2,490,150,'#fff',1); })()
