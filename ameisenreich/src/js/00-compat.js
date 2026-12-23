// ---------- Ältere Browser und Handys: fehlende Funktionen nachrüsten ----------
if (!Object.hasOwn) Object.hasOwn = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', {value(i){ i = Math.trunc(i) || 0; return this[i < 0 ? this.length+i : i]; }, writable:true, configurable:true});
for (const C of [window.CanvasRenderingContext2D, window.Path2D]) if (C && !C.prototype.roundRect) C.prototype.roundRect = function(x,y,w,h,r=0){
  const q = Array.isArray(r) ? r : [r], m = Math.min(Math.abs(w),Math.abs(h))/2, R = [q[0], q[1] ?? q[0], q[2] ?? q[0], q[3] ?? q[1] ?? q[0]].map(v => Math.max(0,Math.min(m,+v || 0)));
  this.moveTo(x+R[0],y); this.lineTo(x+w-R[1],y); this.quadraticCurveTo(x+w,y,x+w,y+R[1]); this.lineTo(x+w,y+h-R[2]); this.quadraticCurveTo(x+w,y+h,x+w-R[2],y+h);
  this.lineTo(x+R[3],y+h); this.quadraticCurveTo(x,y+h,x,y+h-R[3]); this.lineTo(x,y+R[0]); this.quadraticCurveTo(x,y,x+R[0],y); this.closePath();
};
