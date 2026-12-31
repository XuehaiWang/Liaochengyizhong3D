// 键盘快捷键与连续移动。
function handleKeys(dt){
 let down=(a,b)=>+(keys.has(a)||keys.has(b));
 let dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy.x;
 let dz=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+joy.z;
 let lift=down('KeyE','Space')-down('KeyQ','KeyC')+joy.lift;
 if(mode==='tour'||(!dx&&!dz&&!lift))return;
 const s=dt*(mode==='orbit'?distance*.48:mode==='fly'?22:Zhu.inView()?2.16:3.65)*(down('ShiftLeft','ShiftRight')?2.6:1)/Math.max(1,Math.hypot(dx,dz));
 translate(dx*s,dz*s,lift*s)
}
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('keydown',e=>{
 if(arrival.active)return;
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.code==='Escape'){if(!$('#directory').hidden||!$('#about').hidden)closeMenus();else if(walkView.freeLook())walkView.release();else if(mode==='tour')changeMode('walk');else home();return}
 if(e.target.tagName==='INPUT'&&['ArrowRight','ArrowLeft'].includes(e.code))return;
 if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 if(mode==='walk'&&e.code==='KeyV'){walkView.perspective();return}
 if(e.code==='KeyF'){walkView.toggleMouse();return}
 if(mode==='tour'&&e.code==='Space'){pauseTour();return}
 if(e.code==='KeyH')home();else if(e.code==='KeyM')$('#mood').click();else if(e.code==='KeyT')$('#trees').click();else if(e.code==='KeyL')$('#pins').click();else if(e.code==='KeyP')capture();
 else if(/^Digit[1234]$/.test(e.code))changeMode(['orbit','walk','fly','tour'][Number(e.key)-1],e);
 else if(e.code==='Equal')zoom(.82);else if(e.code==='Minus')zoom(1.22);
 else keys.add(e.code)
});
