(() => { const { look, setBeer, BEER, place, shoot, big, txt, OX, ST, rig, W, H, toS, V } = window.K; window.renderFrame(0.3); setBeer(0.3); BEER.sg.visible = false; BEER.m.visible = true;
 place(BEER.m,[-.05,9.2,.9],1.05,.30,{ fly: 0, t: .4, probe: .2 }); BEER.m.traverse(o => { if (o.isMesh) o.visible = true; });
 rig({ kd: [.35,.75,.95], kc: '#ffe0b4', k: 4.4, ext: 11, at: [0,8,0], r: 4.2, rd: [-.8,.4,-1], rc: '#ff6fa6', hc: '#ffd8bc', hg: '#5a2f3a', h: .95, env: .9 });
 look(3.4,12.2,17.6,.05,10.75,0,40,-.03); ST.ap = .10; ST.foc = 16.4; ST.exp = 1.15; ST.bloom = .2; BEER.g.liq.material.uniforms.uG.value = .8; shoot();
 const x = OX; x.clearRect(0,0,W,H); const g = x.createLinearGradient(0,0,0,720); g.addColorStop(0,'rgba(20,4,24,.72)'); g.addColorStop(1,'rgba(20,4,24,0)'); x.fillStyle = g; x.fillRect(0,0,W,720);
 big(x,'+35 %',W/2,400,330,'#ffc23d',1); big(x,'¿CERVEZA?',W/2,560,150,'#fff',1); })()
