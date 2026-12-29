
const Astro=(()=>{
const rad=Math.PI/180,deg=180/Math.PI;
const norm=x=>((x%360)+360)%360;
function solar(y,m,d){
 const jd=Date.UTC(y,m-1,d)/86400000+2440587.5+0.5;
 const n=jd-2451545;
 const L=norm(280.460+0.9856474*n),g=norm(357.528+0.9856003*n)*rad;
 const lambda=norm(L+1.915*Math.sin(g)+.020*Math.sin(2*g))*rad;
 const eps=(23.439-.0000004*n)*rad;
 const decl=Math.asin(Math.sin(eps)*Math.sin(lambda))*deg;
 let ra=Math.atan2(Math.cos(eps)*Math.sin(lambda),Math.cos(lambda))*deg;
 let eq=norm(L-ra+180)-180;
 return {decl,eq:4*eq};
}
function calculate(y,m,d,lat,lon,method){
 const {decl,eq}=solar(y,m,d),base=Date.UTC(y,m-1,d),noon=720-4*lon-eq;
 const angleMinutes=alt=>{
  const denominator=Math.cos(lat*rad)*Math.cos(decl*rad);
  if(Math.abs(denominator)<1e-12)return null;
  const x=(Math.sin(alt*rad)-Math.sin(lat*rad)*Math.sin(decl*rad))/denominator;
  if(x < -1 || x > 1)return null;
  return Math.acos(x)*deg*4;
 };
 const sun=angleMinutes(-.833),fajr=angleMinutes(-method.fajr);
 const asrAlt=Math.atan(1/(1+Math.tan(Math.abs(lat-decl)*rad)))*deg;
 const asr=angleMinutes(asrAlt),isha=method.isha?angleMinutes(-method.isha):null;
 const toTime=min=>min===null||!Number.isFinite(min)?null:base+min*60000;
 const sunset=sun===null?null:noon+sun;
 return {fajr:toTime(fajr===null?null:noon-fajr),sunrise:toTime(sun===null?null:noon-sun),dhuhr:toTime(noon),asr:toTime(asr===null?null:noon+asr),maghrib:toTime(sunset),isha:toTime(method.interval?(sunset===null?null:sunset+method.interval):(isha===null?null:noon+isha))};
}
function bearing(lat,lon){
 const p1=lat*rad,p2=21.4225*rad,dl=(39.8262-lon)*rad;
 const y=Math.sin(dl),x=Math.cos(p1)*Math.tan(p2)-Math.sin(p1)*Math.cos(dl);
 if(Math.abs(x)<1e-12&&Math.abs(y)<1e-12)return null;
 return norm(Math.atan2(y,x)*deg);
}
return {calculate,bearing};
})();
