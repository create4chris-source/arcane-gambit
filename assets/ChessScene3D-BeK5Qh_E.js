import{Nn as a,Pn as l,Vn as ii,Xt as ca,Zt as i,cr as e,j as o,k as s,sr as c,ur as t,z as u}from"./index-D_oJQjC3.js";var d=t(e(),1),f={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},p={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},m=1e3,h=1001,g=1002,_=1003,v=1004,y=1005,b=1006,x=1007,S=1008,C=1009,w=1010,T=1011,E=1012,D=1013,O=1014,k=1015,A=1016,j=1017,M=1018,ee=1020,N=35902,P=35899,te=1021,ne=1022,re=1023,ie=1026,ae=1027,oe=1028,se=1029,F=1030,ce=1031,le=1033,ue=33776,de=33777,fe=33778,pe=33779,me=35840,he=35841,ge=35842,_e=35843,et=36196,tt=37492,nt=37496,rt=37488,it=37489,at=37490,ot=37491,st=37808,ct=37809,lt=37810,ut=37811,dt=37812,ft=37813,pt=37814,mt=37815,ht=37816,gt=37817,_t=37818,en=37819,I=37820,tn=37821,nn=36492,rn=36494,L=36495,an=36283,R=36284,on=36285,sn=36286,cn=2300,ln=2301,un=2302,dn=2303,fn=2400,pn=2401,mn=2402,hn=3200,gn=`srgb`,_n=`srgb-linear`,er=`linear`,tr=`srgb`,nr=7680,rr=35044,ir=2e3;function ar(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var or={};function sr(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function cr(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function z(...e){e=cr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function B(...e){e=cr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function lr(...e){let t=e.join(` `);t in or||(or[t]=!0,z(...e))}var ur={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},V=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},dr=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),fr=1234567,pr=Math.PI/180,mr=180/Math.PI;function hr(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(dr[e&255]+dr[e>>8&255]+dr[e>>16&255]+dr[e>>24&255]+`-`+dr[t&255]+dr[t>>8&255]+`-`+dr[t>>16&15|64]+dr[t>>24&255]+`-`+dr[n&63|128]+dr[n>>8&255]+`-`+dr[n>>16&255]+dr[n>>24&255]+dr[r&255]+dr[r>>8&255]+dr[r>>16&255]+dr[r>>24&255]).toLowerCase()}function H(e,t,n){return Math.max(t,Math.min(n,e))}function gr(e,t){return(e%t+t)%t}function _r(e,t,n){return(1-n)*e+n*t}function ei(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function ti(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function ni(e,t){if(t.constructor===Float32Array)return e;let n=ti(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ri(e,t){if(t.constructor===Float32Array)return e;let n=ti(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var n={DEG2RAD:pr,RAD2DEG:mr,generateUUID:hr,clamp:H,euclideanModulo:gr,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:_r,damp:function(e,t,n,r){return _r(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(gr(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(fr=e);let t=fr+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*pr},radToDeg:function(e){return e*mr},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log(e)/Math.LN2)},floorPowerOfTwo:ei,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:z(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:ri,denormalize:ni},U=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ai=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:z(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(H(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},W=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(si.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(si.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return oi.copy(this).projectOnVector(e),this.sub(oi)}reflect(e){return this.sub(oi.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},oi=new W,si=new ai,G=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return lr(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(ci.makeScale(e,t)),this}rotate(e){return lr(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(ci.makeRotation(-e)),this}translate(e,t){return lr(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(ci.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ci=new G,li=new G().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ui=new G().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),di=function(){let e={enabled:!0,workingColorSpace:_n,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=fi(e.r),e.g=fi(e.g),e.b=fi(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=pi(e.r),e.g=pi(e.g),e.b=pi(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?er:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[_n]:{primaries:t,whitePoint:r,transfer:er,toXYZ:li,fromXYZ:ui,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:t,whitePoint:r,transfer:tr,toXYZ:li,fromXYZ:ui,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}}),e}();function fi(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function pi(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var mi,hi=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{mi===void 0&&(mi=ar(`canvas`)),mi.width=e.width,mi.height=e.height;let t=mi.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=mi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ar(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=fi(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(fi(t[e]/255)*255):t[e]=fi(t[e]);return{data:t,width:e.width,height:e.height}}return z(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},gi=0,_i=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:gi++}),this.uuid=hr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ea(r[t].image)):e.push(ea(r[t]))}else e=ea(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ea(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?hi.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(z(`Texture: Unable to serialize Texture.`),{})}var ta=0,na=new W,ra=class e extends V{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=h,i=h,a=b,o=S,s=re,c=C,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ta++}),this.uuid=hr(),this.name=``,this.source=new _i(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new G,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(na).x}get height(){return this.source.getSize(na).y}get depth(){return this.source.getSize(na).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){z(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case m:e.x-=Math.floor(e.x);break;case h:e.x=e.x<0?0:1;break;case g:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case m:e.y-=Math.floor(e.y);break;case h:e.y=e.y<0?0:1;break;case g:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};ra.DEFAULT_IMAGE=null,ra.DEFAULT_MAPPING=300,ra.DEFAULT_ANISOTROPY=1;var ia=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this.w=H(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this.w=H(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},aa=class extends V{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:b,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ia(0,0,e,t),this.scissorTest=!1,this.viewport=new ia(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new ra({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:b,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new _i(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},oa=class extends aa{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},sa=class extends ra{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=_,this.minFilter=_,this.wrapR=h,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},r=class extends ra{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=_,this.minFilter=_,this.wrapR=h,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},la=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ua.setFromMatrixColumn(e,0).length(),i=1/ua.setFromMatrixColumn(e,1).length(),a=1/ua.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(fa,e,pa)}lookAt(e,t,n){let r=this.elements;return ga.subVectors(e,t),ga.lengthSq()===0&&(ga.z=1),ga.normalize(),ma.crossVectors(n,ga),ma.lengthSq()===0&&(Math.abs(n.z)===1?ga.x+=1e-4:ga.z+=1e-4,ga.normalize(),ma.crossVectors(n,ga)),ma.normalize(),ha.crossVectors(ga,ma),r[0]=ma.x,r[4]=ha.x,r[8]=ga.x,r[1]=ma.y,r[5]=ha.y,r[9]=ga.y,r[2]=ma.z,r[6]=ha.z,r[10]=ga.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],ee=r[3],N=r[7],P=r[11],te=r[15];return i[0]=a*x+o*T+s*k+c*ee,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*j+c*P,i[12]=a*w+o*O+s*M+c*te,i[1]=l*x+u*T+d*k+f*ee,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*j+f*P,i[13]=l*w+u*O+d*M+f*te,i[2]=p*x+m*T+h*k+g*ee,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*j+g*P,i[14]=p*w+m*O+h*M+g*te,i[3]=_*x+v*T+y*k+b*ee,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*j+b*P,i[15]=_*w+v*O+y*M+b*te,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ua.set(r[0],r[1],r[2]).length(),o=ua.set(r[4],r[5],r[6]).length(),s=ua.set(r[8],r[9],r[10]).length();i<0&&(a=-a),da.copy(this);let c=1/a,l=1/o,u=1/s;return da.elements[0]*=c,da.elements[1]*=c,da.elements[2]*=c,da.elements[4]*=l,da.elements[5]*=l,da.elements[6]*=l,da.elements[8]*=u,da.elements[9]*=u,da.elements[10]*=u,t.setFromRotationMatrix(da),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=ir,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=ir,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ua=new W,da=new la,fa=new W(0,0,0),pa=new W(1,1,1),ma=new W,ha=new W,ga=new W,_a=new la,eo=new ai,to=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(H(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-H(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(H(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(H(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:z(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return _a.makeRotationFromQuaternion(e),this.setFromRotationMatrix(_a,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return eo.setFromEuler(this),this.setFromQuaternion(eo,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};to.DEFAULT_ORDER=`XYZ`;var no=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},ro=0,io=new W,ao=new ai,oo=new la,so=new W,co=new W,lo=new W,uo=new ai,fo=new W(1,0,0),po=new W(0,1,0),mo=new W(0,0,1),ho={type:`added`},go={type:`removed`},_o={type:`childadded`,child:null},es={type:`childremoved`,child:null},ts=class e extends V{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ro++}),this.uuid=hr(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new W,n=new to,r=new ai,i=new W(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new la},normalMatrix:{value:new G}}),this.matrix=new la,this.matrixWorld=new la,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new no,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ao.setFromAxisAngle(e,t),this.quaternion.multiply(ao),this}rotateOnWorldAxis(e,t){return ao.setFromAxisAngle(e,t),this.quaternion.premultiply(ao),this}rotateX(e){return this.rotateOnAxis(fo,e)}rotateY(e){return this.rotateOnAxis(po,e)}rotateZ(e){return this.rotateOnAxis(mo,e)}translateOnAxis(e,t){return io.copy(e).applyQuaternion(this.quaternion),this.position.add(io.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(fo,e)}translateY(e){return this.translateOnAxis(po,e)}translateZ(e){return this.translateOnAxis(mo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(oo.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?so.copy(e):so.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),co.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?oo.lookAt(co,so,this.up):oo.lookAt(so,co,this.up),this.quaternion.setFromRotationMatrix(oo),r&&(oo.extractRotation(r.matrixWorld),ao.setFromRotationMatrix(oo),this.quaternion.premultiply(ao.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?B(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ho),_o.child=e,this.dispatchEvent(_o),_o.child=null):B(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(go),es.child=e,this.dispatchEvent(es),es.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),oo.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),oo.multiply(e.parent.matrixWorld)),e.applyMatrix4(oo),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ho),_o.child=e,this.dispatchEvent(_o),_o.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(co,e,lo),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(co,uo,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};ts.DEFAULT_UP=new W(0,1,0),ts.DEFAULT_MATRIX_AUTO_UPDATE=!0,ts.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ns=class extends ts{constructor(){super(),this.isGroup=!0,this.type=`Group`}},rs={type:`move`},is=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ns,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ns,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ns,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(rs)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ns;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},as={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},os={h:0,s:0,l:0},ss={h:0,s:0,l:0};function cs(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=gn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,di.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=di.workingColorSpace){return this.r=e,this.g=t,this.b=n,di.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=di.workingColorSpace){if(e=gr(e,1),t=H(t,0,1),n=H(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=cs(i,r,e+1/3),this.g=cs(i,r,e),this.b=cs(i,r,e-1/3)}return di.colorSpaceToWorking(this,r),this}setStyle(e,t=gn){function n(t){t!==void 0&&parseFloat(t)<1&&z(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:z(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);z(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=gn){let n=as[e.toLowerCase()];return n===void 0?z(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}copyLinearToSRGB(e){return this.r=pi(e.r),this.g=pi(e.g),this.b=pi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=gn){return di.workingToColorSpace(ls.copy(this),e),Math.round(H(ls.r*255,0,255))*65536+Math.round(H(ls.g*255,0,255))*256+Math.round(H(ls.b*255,0,255))}getHexString(e=gn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=di.workingColorSpace){di.workingToColorSpace(ls.copy(this),t);let n=ls.r,r=ls.g,i=ls.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=di.workingColorSpace){return di.workingToColorSpace(ls.copy(this),t),e.r=ls.r,e.g=ls.g,e.b=ls.b,e}getStyle(e=gn){di.workingToColorSpace(ls.copy(this),e);let t=ls.r,n=ls.g,r=ls.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(os),this.setHSL(os.h+e,os.s+t,os.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(os),e.getHSL(ss);let n=_r(os.h,ss.h,t),r=_r(os.s,ss.s,t),i=_r(os.l,ss.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ls=new K;K.NAMES=as;var us=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new K(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},ds=class extends ts{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new to,this.environmentIntensity=1,this.environmentRotation=new to,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},fs=new W,ps=new W,ms=new W,hs=new W,gs=new W,_s=new W,ec=new W,q=new W,tc=new W,nc=new W,rc=new ia,ic=new ia,ac=new ia,J=class e{constructor(e=new W,t=new W,n=new W){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),fs.subVectors(e,t),r.cross(fs);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){fs.subVectors(r,t),ps.subVectors(n,t),ms.subVectors(e,t);let a=fs.dot(fs),o=fs.dot(ps),s=fs.dot(ms),c=ps.dot(ps),l=ps.dot(ms),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,hs)!==null&&hs.x>=0&&hs.y>=0&&hs.x+hs.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,hs)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,hs.x),s.addScaledVector(a,hs.y),s.addScaledVector(o,hs.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return rc.setScalar(0),ic.setScalar(0),ac.setScalar(0),rc.fromBufferAttribute(e,t),ic.fromBufferAttribute(e,n),ac.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(rc,i.x),a.addScaledVector(ic,i.y),a.addScaledVector(ac,i.z),a}static isFrontFacing(e,t,n,r){return fs.subVectors(n,t),ps.subVectors(e,t),fs.cross(ps).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return fs.subVectors(this.c,this.b),ps.subVectors(this.a,this.b),fs.cross(ps).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;gs.subVectors(r,n),_s.subVectors(i,n),q.subVectors(e,n);let s=gs.dot(q),c=_s.dot(q);if(s<=0&&c<=0)return t.copy(n);tc.subVectors(e,r);let l=gs.dot(tc),u=_s.dot(tc);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(gs,a);nc.subVectors(e,i);let f=gs.dot(nc),p=_s.dot(nc);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(_s,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return ec.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(ec,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(gs,a).addScaledVector(_s,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},oc=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(cc.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(cc.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=cc.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,cc):cc.fromBufferAttribute(r,t),cc.applyMatrix4(e.matrixWorld),this.expandByPoint(cc);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),lc.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),lc.copy(e.boundingBox)),lc.applyMatrix4(e.matrixWorld),this.union(lc)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,cc),cc.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(gc),_c.subVectors(this.max,gc),uc.subVectors(e.a,gc),dc.subVectors(e.b,gc),fc.subVectors(e.c,gc),pc.subVectors(dc,uc),mc.subVectors(fc,dc),hc.subVectors(uc,fc);let t=[0,-pc.z,pc.y,0,-mc.z,mc.y,0,-hc.z,hc.y,pc.z,0,-pc.x,mc.z,0,-mc.x,hc.z,0,-hc.x,-pc.y,pc.x,0,-mc.y,mc.x,0,-hc.y,hc.x,0];return!nl(t,uc,dc,fc,_c)||(t=[1,0,0,0,1,0,0,0,1],!nl(t,uc,dc,fc,_c))?!1:(el.crossVectors(pc,mc),t=[el.x,el.y,el.z],nl(t,uc,dc,fc,_c))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,cc).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(cc).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(sc[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),sc[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),sc[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),sc[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),sc[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),sc[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),sc[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),sc[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(sc)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},sc=[new W,new W,new W,new W,new W,new W,new W,new W],cc=new W,lc=new oc,uc=new W,dc=new W,fc=new W,pc=new W,mc=new W,hc=new W,gc=new W,_c=new W,el=new W,tl=new W;function nl(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){tl.fromArray(e,a);let o=i.x*Math.abs(tl.x)+i.y*Math.abs(tl.y)+i.z*Math.abs(tl.z),s=t.dot(tl),c=n.dot(tl),l=r.dot(tl);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var rl=new W,il=new U,al=0,ol=class extends V{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:al++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=rr,this.updateRanges=[],this.gpuType=k,this.version=0,this._normalizationScale=e===void 0?void 0:ti(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)il.fromBufferAttribute(this,t),il.applyMatrix3(e),this.setXY(t,il.x,il.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)rl.fromBufferAttribute(this,t),rl.applyMatrix3(e),this.setXYZ(t,rl.x,rl.y,rl.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)rl.fromBufferAttribute(this,t),rl.applyMatrix4(e),this.setXYZ(t,rl.x,rl.y,rl.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)rl.fromBufferAttribute(this,t),rl.applyNormalMatrix(e),this.setXYZ(t,rl.x,rl.y,rl.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)rl.fromBufferAttribute(this,t),rl.transformDirection(e),this.setXYZ(t,rl.x,rl.y,rl.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ni(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ri(e,this.array):Math.round(e*t)}},sl=class extends ol{constructor(e,t,n){super(new Uint16Array(e),t,n)}},cl=class extends ol{constructor(e,t,n){super(new Uint32Array(e),t,n)}},ll=class extends ol{constructor(e,t,n){super(new Float32Array(e),t,n)}},ul=new oc,dl=new W,fl=new W,Y=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?ul.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;dl.subVectors(e,this.center);let t=dl.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(dl,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(fl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(dl.copy(e.center).add(fl)),this.expandByPoint(dl.copy(e.center).sub(fl)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},pl=0,ml=new la,hl=new ts,gl=new W,_l=new oc,eu=new oc,tu=new W,nu=class e extends V{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pl++}),this.uuid=hr(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?cl:sl)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new G().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ml.makeRotationFromQuaternion(e),this.applyMatrix4(ml),this}rotateX(e){return ml.makeRotationX(e),this.applyMatrix4(ml),this}rotateY(e){return ml.makeRotationY(e),this.applyMatrix4(ml),this}rotateZ(e){return ml.makeRotationZ(e),this.applyMatrix4(ml),this}translate(e,t,n){return ml.makeTranslation(e,t,n),this.applyMatrix4(ml),this}scale(e,t,n){return ml.makeScale(e,t,n),this.applyMatrix4(ml),this}lookAt(e){return hl.lookAt(e),hl.updateMatrix(),this.applyMatrix4(hl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(gl).negate(),this.translate(gl.x,gl.y,gl.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new ll(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&z(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new oc);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];_l.setFromBufferAttribute(n),this.morphTargetsRelative?(tu.addVectors(this.boundingBox.min,_l.min),this.boundingBox.expandByPoint(tu),tu.addVectors(this.boundingBox.max,_l.max),this.boundingBox.expandByPoint(tu)):(this.boundingBox.expandByPoint(_l.min),this.boundingBox.expandByPoint(_l.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&B(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Y);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new W,1/0);else if(e){let n=this.boundingSphere.center;if(_l.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];eu.setFromBufferAttribute(n),this.morphTargetsRelative?(tu.addVectors(_l.min,eu.min),_l.expandByPoint(tu),tu.addVectors(_l.max,eu.max),_l.expandByPoint(tu)):(_l.expandByPoint(eu.min),_l.expandByPoint(eu.max))}_l.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)tu.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(tu));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)tu.fromBufferAttribute(a,t),o&&(gl.fromBufferAttribute(e,t),tu.add(gl)),r=Math.max(r,n.distanceToSquared(tu))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&B(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){B(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new ol(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new W,s[e]=new W;let l=new W,u=new W,d=new W,f=new U,p=new U,m=new U,h=new W,g=new W;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new W,b=new W,x=new W,S=new W;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new ol(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new W,i=new W,a=new W,o=new W,s=new W,c=new W,l=new W,u=new W;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)tu.fromBufferAttribute(e,t),tu.normalize(),e.setXYZ(t,tu.x,tu.y,tu.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new ol(a,r,i)}if(this.index===null)return z(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ru=new W,iu=new W,au=new G,ou=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ru.subVectors(n,t).cross(iu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ru),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||au.getNormalMatrix(e),r=this.coplanarPoint(ru).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},su=0,cu=class extends V{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:su++}),this.uuid=hr(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=nr,this.stencilZFail=nr,this.stencilZPass=nr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){z(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new K().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new ou().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new U().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new U().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},lu=new W,uu=new W,du=new W,fu=new W,pu=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,lu)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=lu.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(lu.copy(this.origin).addScaledVector(this.direction,t),lu.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){uu.copy(e).add(t).multiplyScalar(.5),du.copy(t).sub(e).normalize(),fu.copy(this.origin).sub(uu);let i=e.distanceTo(t)*.5,a=-this.direction.dot(du),o=fu.dot(this.direction),s=-fu.dot(du),c=fu.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(uu).addScaledVector(du,d),f}intersectSphere(e,t){if(e.radius<0)return null;lu.subVectors(e.center,this.origin);let n=lu.dot(this.direction),r=lu.dot(lu)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,lu)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,ee;if(y>=b&&y>=x?(w=s,D=u,A=p,ee=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,ee=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,ee=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let N=S/w,P=C/w,te=1/w,ne=T-N*D,re=E-P*D,ie=O-N*A,ae=k-P*A,oe=j-N*ee,se=M-P*ee,F=oe*ae-se*ie,ce=ne*se-re*oe,le=ie*re-ae*ne;if(r){if(F<0||ce<0||le<0)return null}else if((F<0||ce<0||le<0)&&(F>0||ce>0||le>0))return null;let ue=F+ce+le;if(ue===0)return null;let de=te*(F*D+ce*A+le*ee);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},X=class extends cu{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new to,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},mu=new la,hu=new pu,gu=new Y,_u=new W,ed=new W,td=new W,nd=new W,rd=new W,id=new W,ad=new W,od=new W,Z=class extends ts{constructor(e=new nu,t=new X){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){id.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(rd.fromBufferAttribute(s,e),a?id.addScaledVector(rd,r):id.addScaledVector(rd.sub(t),r))}t.add(id)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),gu.copy(n.boundingSphere),gu.applyMatrix4(i),hu.copy(e.ray).recast(e.near),gu.containsPoint(hu.origin)===!1&&(hu.intersectSphere(gu,_u)===null||hu.origin.distanceToSquared(_u)>(e.far-e.near)**2)||(mu.copy(i).invert(),hu.copy(e.ray).applyMatrix4(mu),(n.boundingBox===null||hu.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,hu)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=sd(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=sd(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=sd(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=sd(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function sd(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,ed),e.getVertexPosition(c,td),e.getVertexPosition(l,nd);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;od.copy(s),od.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(od);return c<n.near||c>n.far?null:{distance:c,point:od.clone(),object:e}}(e,t,n,r,ed,td,nd,ad);if(u){let e=new W;J.getBarycoord(ad,ed,td,nd,e),i&&(u.uv=J.getInterpolatedAttribute(i,s,c,l,e,new U)),a&&(u.uv1=J.getInterpolatedAttribute(a,s,c,l,e,new U)),o&&(u.normal=J.getInterpolatedAttribute(o,s,c,l,e,new W),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new W,materialIndex:0};J.getNormal(ed,td,nd,t.normal),u.face=t,u.barycoord=e}return u}var cd=class extends ra{constructor(e=null,t=1,n=1,r,i,a,o,s,c=_,l=_,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ld=class extends ol{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ud=new la,dd=new la,fd=[],pd=new oc,md=new la,hd=new Z,gd=new Y,_d=class extends Z{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ld(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,md)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new oc),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ud),pd.copy(e.boundingBox).applyMatrix4(ud),this.boundingBox.union(pd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Y),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ud),gd.copy(e.boundingSphere).applyMatrix4(ud),this.boundingSphere.union(gd)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(hd.geometry=this.geometry,hd.material=this.material,hd.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),gd.copy(this.boundingSphere),gd.applyMatrix4(n),e.ray.intersectsSphere(gd)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ud),dd.multiplyMatrices(n,ud),hd.matrixWorld=dd,hd.raycast(e,fd);for(let e=0,n=fd.length;e<n;e++){let n=fd[e];n.instanceId=i,n.object=this,t.push(n)}fd.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ld(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new cd(new Float32Array(r*this.count),r,this.count,oe,k));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ef=new Y,tf=new U(.5,.5),nf=new W,rf=class{constructor(e=new ou,t=new ou,n=new ou,r=new ou,i=new ou,a=new ou){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ir,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ef.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ef.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ef)}intersectsSprite(e){return ef.center.set(0,0,0),ef.radius=.7071067811865476+tf.distanceTo(e.center),ef.applyMatrix4(e.matrixWorld),this.intersectsSphere(ef)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(nf.x=r.normal.x>0?e.max.x:e.min.x,nf.y=r.normal.y>0?e.max.y:e.min.y,nf.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(nf)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},af=new la,of=class e{constructor(){this.coordinateSystem=ir,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];af.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new rf),n[e].setFromProjectionMatrix(af,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new rf),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},sf=class extends cu{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},cf=new W,lf=new W,uf=new la,df=new pu,ff=new Y,pf=new W,mf=new W,hf=class extends ts{constructor(e=new nu,t=new sf){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)cf.fromBufferAttribute(t,e-1),lf.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=cf.distanceTo(lf);e.setAttribute(`lineDistance`,new ll(n,1))}else z(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ff.copy(n.boundingSphere),ff.applyMatrix4(r),ff.radius+=i,e.ray.intersectsSphere(ff)===!1)return;uf.copy(r).invert(),df.copy(e.ray).applyMatrix4(uf);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=gf(this,e,df,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=gf(this,e,df,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=gf(this,e,df,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=gf(this,e,df,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function gf(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(cf.fromBufferAttribute(s,i),lf.fromBufferAttribute(s,a),n.distanceSqToSegment(cf,lf,pf,mf)>r)return;pf.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(pf);if(!(c<t.near||c>t.far))return{distance:c,point:mf.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var _f=class extends ra{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ep=class extends ra{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},tp=class extends ra{constructor(e,t,n=O,r,i,a,o=_,s=_,c,l=ie,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _i(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},np=class extends tp{constructor(e,t=O,n=301,r,i,a=_,o=_,s,c=ie){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},rp=class extends ra{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ip=class e extends nu{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new ll(c,3)),this.setAttribute(`normal`,new ll(l,3)),this.setAttribute(`uv`,new ll(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new W;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ap=class e extends nu{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new W,l=new U;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new ll(a,3)),this.setAttribute(`normal`,new ll(o,3)),this.setAttribute(`uv`,new ll(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},op=class e extends nu{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new W,_=new W,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new ll(u,3)),this.setAttribute(`normal`,new ll(d,3)),this.setAttribute(`uv`,new ll(f,2));function _(n){let i=p,a=new U,m=new W,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},sp=class e extends nu{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new W,r=new W,i=new W;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new W;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new W;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new W,t=new W,n=new W,r=new W,o=new U,s=new U,c=new U;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new ll(i,3)),this.setAttribute(`normal`,new ll(i.slice(),3)),this.setAttribute(`uv`,new ll(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},cp=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){z(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new U:new W);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new W,r=[],i=[],a=[],o=new W,s=new la;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new W)}i[0]=new W,a[0]=new W;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(H(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(H(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},lp=class extends cp{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new U){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},up=class extends lp{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function dp(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var fp=new W,pp=new W,mp=new dp,hp=new dp,gp=new dp,_p=class extends cp{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new W){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(pp.subVectors(n[0],n[1]).add(n[0]),s=pp);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(fp.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=fp),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),mp.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),hp.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),gp.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(mp.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),hp.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),gp.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(mp.calc(o),hp.calc(o),gp.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new W().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function em(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function tm(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function nm(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var rm=class extends cp{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(nm(e,n.x,r.x,i.x,a.x),nm(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},im=class extends cp{constructor(e=new W,t=new W,n=new W,r=new W){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new W){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(nm(e,n.x,r.x,i.x,a.x),nm(e,n.y,r.y,i.y,a.y),nm(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},am=class extends cp{constructor(e=new U,t=new U){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new U){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},om=class extends cp{constructor(e=new W,t=new W){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new W){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},sm=class extends cp{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=this.v0,r=this.v1,i=this.v2;return t.set(tm(e,n.x,r.x,i.x),tm(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},cm=class extends cp{constructor(e=new W,t=new W,n=new W){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new W){let n=this.v0,r=this.v1,i=this.v2;return t.set(tm(e,n.x,r.x,i.x),tm(e,n.y,r.y,i.y),tm(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},lm=class extends cp{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new U){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(em(a,o.x,s.x,c.x,l.x),em(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this}},um=Object.freeze({__proto__:null,ArcCurve:up,CatmullRomCurve3:_p,CubicBezierCurve:rm,CubicBezierCurve3:im,EllipseCurve:lp,LineCurve:am,LineCurve3:om,QuadraticBezierCurve:sm,QuadraticBezierCurve3:cm,SplineCurve:lm}),dm=class extends cp{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new um[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new um[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},fm=class extends dm{constructor(e){super(),this.type=`Path`,this.currentPoint=new U,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new am(this.currentPoint.clone(),new U(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new sm(this.currentPoint.clone(),new U(e,t),new U(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new rm(this.currentPoint.clone(),new U(e,t),new U(n,r),new U(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new lm([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new lp(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},pm=class extends fm{constructor(e){super(e),this.uuid=hr(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new fm().fromJSON(n))}return this}};function mm(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=hm(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=hm(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(ch(o))}i.sort(ih);for(let e=0;e<i.length;e++)n=ah(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return _m(a,o,n,s,c,l,0),o}function hm(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=tg(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=tg(i/r|0,e[i],e[i+1],a);return a&&ph(a,a.next)&&(ng(a),a=a.next),a}function gm(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(ph(n,n.next)||fh(n.prev,n,n.next)===0)){if(ng(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function _m(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=sh(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?th(e,r,i,a):eh(e))t.push(c.i,e.i,l.i),ng(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=nh(gm(e),t),_m(e,t,n,r,i,a,2)):o===2&&rh(e,t,n,r,i,a):_m(gm(e),t,n,r,i,a,1);break}}}function eh(e){let t=e.prev,n=e.next;if(fh(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&uh(r,o,i,s,a,c,p.x,p.y)&&fh(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function th(e,t,n,r){let i=e.prev,a=e.next;if(fh(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=sh(f,p,t,n,r),_=sh(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&uh(o,l,s,u,c,d,v.x,v.y)&&fh(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&uh(o,l,s,u,c,d,y.x,y.y)&&fh(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&uh(o,l,s,u,c,d,v.x,v.y)&&fh(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&uh(o,l,s,u,c,d,y.x,y.y)&&fh(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function nh(e,t){let n=e;do{let r=n.prev,i=n.next.next;!ph(r,i)&&mh(r,n,n.next,i)&&_h(r,i)&&_h(i,r)&&(t.push(r.i,n.i,i.i),ng(n),ng(n.next),n=e=i),n=n.next}while(n!==e);return gm(n)}function rh(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&dh(o,e)){let s=eg(o,e);o=gm(o,o.next),s=gm(s,s.next),_m(o,t,n,r,i,a,0),_m(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function ih(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function ah(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(ph(e,n))return n;do{if(ph(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&lh(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);_h(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&oh(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=eg(n,e);return gm(r,r.next),gm(n,n.next)}function oh(e,t){return fh(e.prev,e,t.prev)<0&&fh(t.next,e,e.next)<0}function sh(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function ch(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function lh(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function uh(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&lh(e,t,n,r,i,a,o,s)}function dh(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&mh(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(_h(e,t)&&_h(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(fh(e.prev,e,t.prev)||fh(e,t.prev,t))||ph(e,t)&&fh(e.prev,e,e.next)>0&&fh(t.prev,t,t.next)>0)}function fh(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function ph(e,t){return e.x===t.x&&e.y===t.y}function mh(e,t,n,r){let i=gh(fh(e,t,n)),a=gh(fh(e,t,r)),o=gh(fh(n,r,e)),s=gh(fh(n,r,t));return!!(i!==a&&o!==s||i===0&&hh(e,n,t)||a===0&&hh(e,r,t)||o===0&&hh(n,e,r)||s===0&&hh(n,t,r))}function hh(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function gh(e){return e>0?1:e<0?-1:0}function _h(e,t){return fh(e.prev,e,e.next)<0?fh(e,t,e.next)>=0&&fh(e,e.prev,t)>=0:fh(e,t,e.prev)<0||fh(e,e.next,t)<0}function eg(e,t){let n=rg(e.i,e.x,e.y),r=rg(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function tg(e,t,n,r){let i=rg(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function ng(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function rg(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var ig=class{static triangulate(e,t,n=2){return mm(e,t,n)}},ag=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];og(e),sg(n,e);let a=e.length;t.forEach(og);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,sg(n,t[e]);let o=ig.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function og(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function sg(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var cg=class e extends nu{constructor(e=[new U(0,-.5),new U(.5,0),new U(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=H(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new W,d=new U,f=new W,p=new W,m=new W,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r+e.length,o=r+e.length+1,s=r+1;i.push(r,a,s),i.push(o,s,a)}this.setIndex(i),this.setAttribute(`position`,new ll(a,3)),this.setAttribute(`uv`,new ll(o,2)),this.setAttribute(`normal`,new ll(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},lg=class e extends sp{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},ug=class e extends nu{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new ll(p,3)),this.setAttribute(`normal`,new ll(m,3)),this.setAttribute(`uv`,new ll(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},dg=class e extends nu{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new W,p=new U;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r+n+1,a=r+n+2,s=r+1;o.push(r,i,s),o.push(i,a,s)}}this.setIndex(o),this.setAttribute(`position`,new ll(s,3)),this.setAttribute(`normal`,new ll(c,3)),this.setAttribute(`uv`,new ll(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},fg=class e extends nu{constructor(e=new pm([new U(0,.5),new U(-.5,-.5),new U(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new ll(r,3)),this.setAttribute(`normal`,new ll(i,3)),this.setAttribute(`uv`,new ll(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;ag.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];ag.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=ag.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}},pg=class e extends nu{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new W,d=new W,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new ll(p,3)),this.setAttribute(`normal`,new ll(m,3)),this.setAttribute(`uv`,new ll(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},mg=class e extends nu{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new W,f=new W,p=new W;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new ll(c,3)),this.setAttribute(`normal`,new ll(l,3)),this.setAttribute(`uv`,new ll(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function hg(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(_g(i))i.isRenderTargetTexture?(z(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(_g(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function gg(e){let t={};for(let n=0;n<e.length;n++){let r=hg(e[n]);for(let e in r)t[e]=r[e]}return t}function _g(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function e_(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:di.workingColorSpace}var t_={clone:hg,merge:gg},n_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,r_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,i_=class extends cu{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=n_,this.fragmentShader=r_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=hg(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new K().setHex(r.value);break;case`v2`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new ia().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new G().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new la().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},a_=class extends i_{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},o_=class extends cu{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new K(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new to,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},s_=class extends cu{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new to,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},c_=class extends cu{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=hn,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},l_=class extends cu{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function u_(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function d_(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var f_=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},p_=class extends f_{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fn,endingEnd:fn}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case pn:i=e,o=2*t-n;break;case mn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case pn:a=e,s=2*n-t;break;case mn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},m_=class extends f_{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},h_=class extends f_{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},g_=class extends f_{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=t1(n,t,g,y,r);i[p]=__(x,o,_,b,m)}return i}};function __(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function e1(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function t1(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=__(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=e1(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var n1=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=u_(t,this.TimeBufferType),this.values=u_(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:u_(e.times,Array),values:u_(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),d_(e.settings)&&(n.settings={inTangents:u_(e.settings.inTangents,Array),outTangents:u_(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new h_(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new m_(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new p_(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new g_(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case cn:t=this.InterpolantFactoryMethodDiscrete;break;case ln:t=this.InterpolantFactoryMethodLinear;break;case un:t=this.InterpolantFactoryMethodSmooth;break;case dn:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return z(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return cn;case this.InterpolantFactoryMethodLinear:return ln;case this.InterpolantFactoryMethodSmooth:return un;case this.InterpolantFactoryMethodBezier:return dn}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;d_(this.settings)&&(r1(this.settings.inTangents,e),r1(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;d_(this.settings)&&(i1(this.settings.inTangents,e),i1(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(B(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(B(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){B(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){B(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){B(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===un,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,d_(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function r1(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function i1(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}n1.prototype.ValueTypeName=``,n1.prototype.TimeBufferType=Float32Array,n1.prototype.ValueBufferType=Float32Array,n1.prototype.DefaultInterpolation=ln;var a1=class extends n1{constructor(e,t,n){super(e,t,n)}};a1.prototype.ValueTypeName=`bool`,a1.prototype.ValueBufferType=Array,a1.prototype.DefaultInterpolation=cn,a1.prototype.InterpolantFactoryMethodLinear=void 0,a1.prototype.InterpolantFactoryMethodSmooth=void 0;var o1=class extends n1{constructor(e,t,n,r){super(e,t,n,r)}};o1.prototype.ValueTypeName=`color`;var s1=class extends n1{constructor(e,t,n,r){super(e,t,n,r)}};s1.prototype.ValueTypeName=`number`;var c1=class extends f_{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)ai.slerpFlat(i,0,a,c-o,a,c,s);return i}},l1=class extends n1{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new c1(this.times,this.values,this.getValueSize(),e)}};l1.prototype.ValueTypeName=`quaternion`,l1.prototype.InterpolantFactoryMethodSmooth=void 0;var u1=class extends n1{constructor(e,t,n){super(e,t,n)}};u1.prototype.ValueTypeName=`string`,u1.prototype.ValueBufferType=Array,u1.prototype.DefaultInterpolation=cn,u1.prototype.InterpolantFactoryMethodLinear=void 0,u1.prototype.InterpolantFactoryMethodSmooth=void 0;var d1=class extends n1{constructor(e,t,n,r){super(e,t,n,r)}};d1.prototype.ValueTypeName=`vector`;var f1=class extends ts{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new K(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},p1=class extends f1{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(ts.DEFAULT_UP),this.updateMatrix(),this.groundColor=new K(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},m1=new la,h1=new W,g1=new W,_1=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new U(512,512),this.mapType=C,this.map=null,this.mapPass=null,this.matrix=new la,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rf,this._frameExtents=new U(1,1),this._viewportCount=1,this._viewports=[new ia(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;h1.setFromMatrixPosition(e.matrixWorld),t.position.copy(h1),g1.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(g1),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){m1.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(m1,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(m1)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},e0=new W,t0=new ai,n0=new W,r0=class extends ts{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new la,this.projectionMatrix=new la,this.projectionMatrixInverse=new la,this.coordinateSystem=ir,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(e0,t0,n0),n0.x===1&&n0.y===1&&n0.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(e0,t0,n0.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(e0,t0,n0),n0.x===1&&n0.y===1&&n0.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(e0,t0,n0.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},i0=new W,a0=new U,o0=new U,s0=class extends r0{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=mr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(pr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return mr*2*Math.atan(Math.tan(pr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){i0.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(i0.x,i0.y).multiplyScalar(-e/i0.z),i0.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(i0.x,i0.y).multiplyScalar(-e/i0.z)}getViewSize(e,t){return this.getViewBounds(e,a0,o0),t.subVectors(o0,a0)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(pr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},c0=class extends _1{constructor(){super(new s0(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=mr*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},l0=class extends f1{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(ts.DEFAULT_UP),this.updateMatrix(),this.target=new ts,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new c0}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},u0=class extends _1{constructor(){super(new s0(90,1,.5,500)),this.isPointLightShadow=!0}},d0=class extends f1{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new u0}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},f0=class extends r0{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},p0=class extends _1{constructor(){super(new f0(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},m0=class extends f1{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(ts.DEFAULT_UP),this.updateMatrix(),this.target=new ts,this.shadow=new p0}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},h0=-90,g0=1,_0=class extends ts{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new s0(h0,g0,e,t);r.layers=this.layers,this.add(r);let i=new s0(h0,g0,e,t);i.layers=this.layers,this.add(i);let a=new s0(h0,g0,e,t);a.layers=this.layers,this.add(a);let o=new s0(h0,g0,e,t);o.layers=this.layers,this.add(o);let s=new s0(h0,g0,e,t);s.layers=this.layers,this.add(s);let c=new s0(h0,g0,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ev=class extends s0{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},tv=RegExp(`[\\[\\]\\.:\\/]`,`g`),nv=`[^\\[\\]\\.:\\/]`,rv=`((?:WC+[\\/:])*)`.replace(`WC`,nv),iv=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,nv),av=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,nv),ov=RegExp(`^`+rv+`([^\\[\\]:\\/]+)?`+iv+av+`$`),sv=[`material`,`materials`,`bones`,`map`],cv=class{constructor(e,t,n){let r=n||lv.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},lv=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(tv,``)}static parseTrackName(e){let t=ov.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);sv.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){z(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){B(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){B(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){B(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){B(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){B(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){B(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};lv.Composite=cv,lv.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},lv.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},lv.prototype.GetterByBindingType=[lv.prototype._getValue_direct,lv.prototype._getValue_array,lv.prototype._getValue_arrayElement,lv.prototype._getValue_toArray],lv.prototype.SetterByBindingTypeAndVersioning=[[lv.prototype._setValue_direct,lv.prototype._setValue_direct_setNeedsUpdate,lv.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[lv.prototype._setValue_array,lv.prototype._setValue_array_setNeedsUpdate,lv.prototype._setValue_array_setMatrixWorldNeedsUpdate],[lv.prototype._setValue_arrayElement,lv.prototype._setValue_arrayElement_setNeedsUpdate,lv.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[lv.prototype._setValue_fromArray,lv.prototype._setValue_fromArray_setNeedsUpdate,lv.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var uv=new la,dv=class{constructor(e,t,n=0,r=1/0){this.ray=new pu(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new no,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):B(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return uv.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(uv),this}intersectObject(e,t=!0,n=[]){return pv(e,this,n,t),n.sort(fv),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)pv(e[r],this,n,t);return n.sort(fv),n}};function fv(e,t){return e.distance-t.distance}function pv(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)pv(r[e],t,n,!0)}}var mv=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=H(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(H(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var hv=class extends V{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function gv(e,t,n,r){let i=function(e){switch(e){case C:case w:return{byteLength:1,components:1};case E:case T:case A:return{byteLength:2,components:1};case j:case M:return{byteLength:2,components:4};case O:case D:case k:return{byteLength:4,components:1};case N:case P:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case te:return e*t;case oe:case se:return e*t/i.components*i.byteLength;case F:case ce:return e*t*2/i.components*i.byteLength;case ne:return e*t*3/i.components*i.byteLength;case re:case le:return e*t*4/i.components*i.byteLength;case ue:case de:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case fe:case pe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case he:case _e:return Math.max(e,16)*Math.max(t,8)/4;case me:case ge:return Math.max(e,8)*Math.max(t,8)/2;case et:case tt:case rt:case it:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case nt:case at:case ot:case st:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ct:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case lt:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case ut:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case dt:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ft:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case pt:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case mt:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ht:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case gt:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case _t:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case en:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case I:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case tn:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case nn:case rn:case L:return Math.ceil(e/4)*Math.ceil(t/4)*16;case an:case R:return Math.ceil(e/4)*Math.ceil(t/4)*8;case on:case sn:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?z(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function _v(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function ey(e){let t=new WeakMap;return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(n,r){if(n.isInterleavedBufferAttribute&&(n=n.data),n.isGLBufferAttribute){let e=t.get(n);(!e||e.version<n.version)&&t.set(n,{buffer:n.buffer,type:n.type,bytesPerElement:n.elementSize,version:n.version});return}let i=t.get(n);if(i===void 0)t.set(n,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(n,r));else if(i.version<n.version){if(i.size!==n.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()})(i.buffer,n,r),i.version=n.version}}}}var ty={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Q={common:{diffuse:{value:new K(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new G}},envmap:{envMap:{value:null},envMapRotation:{value:new G},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new G}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new G}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new G},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new G},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new G},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new G}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new G}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new G}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new K(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0},uvTransform:{value:new G}},sprite:{diffuse:{value:new K(0xffffff)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new G},alphaMap:{value:null},alphaMapTransform:{value:new G},alphaTest:{value:0}}},ny={basic:{uniforms:gg([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:ty.meshbasic_vert,fragmentShader:ty.meshbasic_frag},lambert:{uniforms:gg([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:ty.meshlambert_vert,fragmentShader:ty.meshlambert_frag},phong:{uniforms:gg([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ty.meshphong_vert,fragmentShader:ty.meshphong_frag},standard:{uniforms:gg([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ty.meshphysical_vert,fragmentShader:ty.meshphysical_frag},toon:{uniforms:gg([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new K(0)}}]),vertexShader:ty.meshtoon_vert,fragmentShader:ty.meshtoon_frag},matcap:{uniforms:gg([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:ty.meshmatcap_vert,fragmentShader:ty.meshmatcap_frag},points:{uniforms:gg([Q.points,Q.fog]),vertexShader:ty.points_vert,fragmentShader:ty.points_frag},dashed:{uniforms:gg([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ty.linedashed_vert,fragmentShader:ty.linedashed_frag},depth:{uniforms:gg([Q.common,Q.displacementmap]),vertexShader:ty.depth_vert,fragmentShader:ty.depth_frag},normal:{uniforms:gg([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:ty.meshnormal_vert,fragmentShader:ty.meshnormal_frag},sprite:{uniforms:gg([Q.sprite,Q.fog]),vertexShader:ty.sprite_vert,fragmentShader:ty.sprite_frag},background:{uniforms:{uvTransform:{value:new G},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ty.background_vert,fragmentShader:ty.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new G}},vertexShader:ty.backgroundCube_vert,fragmentShader:ty.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ty.cube_vert,fragmentShader:ty.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ty.equirect_vert,fragmentShader:ty.equirect_frag},distance:{uniforms:gg([Q.common,Q.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ty.distance_vert,fragmentShader:ty.distance_frag},shadow:{uniforms:gg([Q.lights,Q.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:ty.shadow_vert,fragmentShader:ty.shadow_frag}};ny.physical={uniforms:gg([ny.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new G},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new G},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new G},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new G},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new G},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new G},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new G},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new G},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new G},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new G},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new G},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new G},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new G}}]),vertexShader:ty.meshphysical_vert,fragmentShader:ty.meshphysical_frag};var ry={r:0,b:0,g:0},iy=new la,ay=new G;ay.set(-1,0,0,0,1,0,0,0,1);function oy(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(ry,e_(e)),n.buffers.color.setClear(ry.r,ry.g,ry.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Z(new ip(1,1,1),new i_({name:`BackgroundCubeMaterial`,uniforms:hg(ny.backgroundCube.uniforms),vertexShader:ny.backgroundCube.vertexShader,fragmentShader:ny.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(iy.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ay),l.material.toneMapped=di.getTransfer(i.colorSpace)!==tr,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Z(new ug(2,2),new i_({name:`BackgroundMaterial`,uniforms:hg(ny.background.uniforms),vertexShader:ny.background.vertexShader,fragmentShader:ny.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=di.getTransfer(i.colorSpace)!==tr,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function sy(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function cy(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function ly(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(z(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&z(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&z(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function uy(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ou,s=new G,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var dy=class extends oa{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new _f(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ip(5,5,5),i=new i_({name:`CubemapFromEquirect`,uniforms:hg(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Z(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=b),new _0(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},fy=256,py=3,my=20,hy=256,gy=16,_y=3,e2=new W,t2=new K,n2=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new _0(1,10,null),this._boxMesh=new Z(new ip(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=e2}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(t2));let h=new _0(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=o2(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=a2(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(fy,ei(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?fy:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=r2(e,!1,!1),n=Math.log2(e)-py;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=r2(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=o2()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=a2()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=i2(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${hy}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=i2(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:gy}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/gy);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-_y)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(hy*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=i2(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${my}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function r2(e,t,n){return new dy(e,{minFilter:S,generateMipmaps:t,type:A,colorSpace:_n,depthBuffer:n})}function i2(e,t,n){return new i_({name:e,uniforms:t,vertexShader:ty.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function a2(){return i2(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function o2(){return i2(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function s2(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new n2(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new n2(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new dy(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function c2(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&lr(`WebGLRenderer: `+e+` extension not supported.`),t}}}function l2(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?cl:sl)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function u2(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function d2(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:B(`WebGLInfo: Unknown draw mode:`,r)}}}}function f2(e,t,n){let r=new WeakMap,i=new ia;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new sa(h,p,m,u);g.type=k,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new U(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function p2(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var m2={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function h2(e,t,n,r,i,a){let o=new oa(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new nu;u.setAttribute(`position`,new ll([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new ll([0,2,0,0,2,0],2));let d=new a_({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Z(u,d),p=new f0(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new oa(t,n,{type:A,depthBuffer:!1,stencilBuffer:!1}),c=new oa(t,n,{type:A,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new tp(t,n),a===!0&&(l.format=ae,l.type=ee)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},di.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=m2[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var g2=new ra,_2=new tp(1,1),e4=new np(1),t4=new sa,n4=new r,r4=new _f,i4=[],a4=[],o4=new Float32Array(16),s4=new Float32Array(9),c4=new Float32Array(4);function l4(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=i4[i];if(a===void 0&&(a=new Float32Array(i),i4[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function u4(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function d4(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function f4(e,t){let n=a4[t];n===void 0&&(n=new Int32Array(t),a4[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function p4(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function m4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(u4(n,t))return;e.uniform2fv(this.addr,t),d4(n,t)}}function h4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(u4(n,t))return;e.uniform3fv(this.addr,t),d4(n,t)}}function g4(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(u4(n,t))return;e.uniform4fv(this.addr,t),d4(n,t)}}function _4(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(u4(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),d4(n,t)}else{if(u4(n,r))return;c4.set(r),e.uniformMatrix2fv(this.addr,!1,c4),d4(n,r)}}function e3(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(u4(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),d4(n,t)}else{if(u4(n,r))return;s4.set(r),e.uniformMatrix3fv(this.addr,!1,s4),d4(n,r)}}function t3(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(u4(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),d4(n,t)}else{if(u4(n,r))return;o4.set(r),e.uniformMatrix4fv(this.addr,!1,o4),d4(n,r)}}function n3(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function r3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(u4(n,t))return;e.uniform2iv(this.addr,t),d4(n,t)}}function i3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(u4(n,t))return;e.uniform3iv(this.addr,t),d4(n,t)}}function a3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(u4(n,t))return;e.uniform4iv(this.addr,t),d4(n,t)}}function o3(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function s3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(u4(n,t))return;e.uniform2uiv(this.addr,t),d4(n,t)}}function c3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(u4(n,t))return;e.uniform3uiv(this.addr,t),d4(n,t)}}function l3(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(u4(n,t))return;e.uniform4uiv(this.addr,t),d4(n,t)}}function u3(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function d3(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?u3(_2):g2,n.setTexture2D(t||a,i)}function f3(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||n4,i)}function p3(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?u3(e4):r4,n.setTextureCube(t||a,i)}function m3(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||t4,i)}function h3(e,t){e.uniform1fv(this.addr,t)}function g3(e,t){let n=l4(t,this.size,2);e.uniform2fv(this.addr,n)}function _3(e,t){let n=l4(t,this.size,3);e.uniform3fv(this.addr,n)}function e6(e,t){let n=l4(t,this.size,4);e.uniform4fv(this.addr,n)}function t6(e,t){let n=l4(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function n6(e,t){let n=l4(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function r6(e,t){let n=l4(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function i6(e,t){e.uniform1iv(this.addr,t)}function a6(e,t){e.uniform2iv(this.addr,t)}function o6(e,t){e.uniform3iv(this.addr,t)}function s6(e,t){e.uniform4iv(this.addr,t)}function c6(e,t){e.uniform1uiv(this.addr,t)}function l6(e,t){e.uniform2uiv(this.addr,t)}function u6(e,t){e.uniform3uiv(this.addr,t)}function d6(e,t){e.uniform4uiv(this.addr,t)}function f6(e,t,n){let r=this.cache,i=t.length,a=f4(n,i),o;u4(r,a)||(e.uniform1iv(this.addr,a),d4(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?u3(_2):g2;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function p6(e,t,n){let r=this.cache,i=t.length,a=f4(n,i);u4(r,a)||(e.uniform1iv(this.addr,a),d4(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||n4,a[e])}function m6(e,t,n){let r=this.cache,i=t.length,a=f4(n,i),o;u4(r,a)||(e.uniform1iv(this.addr,a),d4(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?u3(e4):r4;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function h6(e,t,n){let r=this.cache,i=t.length,a=f4(n,i);u4(r,a)||(e.uniform1iv(this.addr,a),d4(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||t4,a[e])}var g6=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return p4;case 35664:return m4;case 35665:return h4;case 35666:return g4;case 35674:return _4;case 35675:return e3;case 35676:return t3;case 5124:case 35670:return n3;case 35667:case 35671:return r3;case 35668:case 35672:return i3;case 35669:case 35673:return a3;case 5125:return o3;case 36294:return s3;case 36295:return c3;case 36296:return l3;case 35678:case 36198:case 36298:case 36306:case 35682:return d3;case 35679:case 36299:case 36307:return f3;case 35680:case 36300:case 36308:case 36293:return p3;case 36289:case 36303:case 36311:case 36292:return m3}}(t.type)}},_6=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return h3;case 35664:return g3;case 35665:return _3;case 35666:return e6;case 35674:return t6;case 35675:return n6;case 35676:return r6;case 5124:case 35670:return i6;case 35667:case 35671:return a6;case 35668:case 35672:return o6;case 35669:case 35673:return s6;case 5125:return c6;case 36294:return l6;case 36295:return u6;case 36296:return d6;case 35678:case 36198:case 36298:case 36306:case 35682:return f6;case 35679:case 36299:case 36307:return p6;case 35680:case 36300:case 36308:case 36293:return m6;case 36289:case 36303:case 36311:case 36292:return h6}}(t.type)}},eb=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},tb=/(\w+)(\])?(\[|\.)?/g;function nb(e,t){e.seq.push(t),e.map[t.id]=t}function rb(e,t,n){let r=e.name,i=r.length;for(tb.lastIndex=0;;){let a=tb.exec(r),o=tb.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){nb(n,l===void 0?new g6(s,e,t):new _6(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new eb(s),nb(n,e)),n=e}}}var ib=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);rb(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ab(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ob=37297,sb=0,cb=new G;function lb(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var ub={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},db=new W;function fb(e){return e!==``}function pb(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function mb(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var hb=/^[ \t]*#include +<([\w\d./]+)>/gm;function gb(e){return e.replace(hb,_b)}function _b(e,t){let n=ty[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return gb(n)}var e8=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function t8(e){return e.replace(e8,n8)}function n8(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function r8(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var i8={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},a8={302:`ENVMAP_MODE_REFRACTION`},o8={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function s8(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return i8[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:a8[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:o8[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(fb).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(fb).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(fb).join(`
`)).length>0&&(g+=`
`)):(h=[r8(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(fb).join(`
`),g=[r8(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:ty.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=ub[t];return n===void 0?(z(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,ty.colorspace_pars_fragment,function(e,t){let n=function(e){di._getMatrix(cb,di.workingColorSpace,e);let t=`mat3( ${cb.elements.map(e=>e.toFixed(4))} )`;switch(di.getTransfer(e)){case er:return[t,`LinearTransferOETF`];case tr:return[t,`sRGBTransferOETF`];default:return z(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(di.getLuminanceCoefficients(db),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${db.x.toFixed(4)}, ${db.y.toFixed(4)}, ${db.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(fb).join(`
`)),o=gb(o),o=pb(o,n),o=mb(o,n),s=gb(s),s=pb(s,n),s=mb(s,n),o=t8(o),s=t8(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=ab(i,i.VERTEX_SHADER,v),x=ab(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=lb(i,b,`vertex`),n=lb(i,x,`fragment`);B(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):z(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new ib(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,ob)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=sb++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var c8=0,l8=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new u8(e),t.set(e,n)),n}},u8=class{constructor(e){this.id=c8++,this.code=e,this.usedTimes=0}};function d8(e,t,n,r,i,a){let o=new no,s=new l8,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&z(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=ny[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),ee=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,te=!!i.matcap,ne=!!x,re=ne&&x.isPMREMTexture===!0,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,se=!!i.normalMap,F=!!i.displacementMap,ce=!!i.emissiveMap,le=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,et=i.transmission>0,tt=de&&!!i.anisotropyMap,nt=fe&&!!i.clearcoatMap,rt=fe&&!!i.clearcoatNormalMap,it=fe&&!!i.clearcoatRoughnessMap,at=pe&&!!i.diffuseRoughnessMap,ot=ge&&!!i.iridescenceMap,st=ge&&!!i.iridescenceThicknessMap,ct=_e&&!!i.sheenColorMap,lt=_e&&!!i.sheenRoughnessMap,ut=!!i.specularMap,dt=!!i.specularColorMap,ft=!!i.specularIntensityMap,pt=et&&!!i.transmissionMap,mt=et&&!!i.thicknessMap,ht=!!i.gradientMap,gt=!!i.alphaMap,_t=i.alphaTest>0,en=!!i.alphaHash,I=!!i.extensions,tn=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(tn=e.toneMapping);let nn=re?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,rn={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:ee,instancingColor:ee&&m.instanceColor!==null,instancingMorph:ee&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:di.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:te,envMap:ne,envMapMode:ne&&x.mapping,envMapPMREM:re,envMapMaxLod:re?nn.length-1:null,envMapSize:re?nn[0].width:null,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:se,displacementMap:F,emissiveMap:ce,normalMapObjectSpace:se&&i.normalMapType===1,normalMapTangentSpace:se&&i.normalMapType===0,packedNormalMap:se&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:le,roughnessMap:ue,anisotropy:de,anisotropyMap:tt,clearcoat:fe,clearcoatMap:nt,clearcoatNormalMap:rt,clearcoatRoughnessMap:it,diffuseRoughness:pe,diffuseRoughnessMap:at,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:ot,iridescenceThicknessMap:st,sheen:_e,sheenColorMap:ct,sheenRoughnessMap:lt,specularMap:ut,specularColorMap:dt,specularIntensityMap:ft,transmission:et,transmissionMap:pt,thicknessMap:mt,gradientMap:ht,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:gt,alphaTest:_t,alphaHash:en,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:ae&&p(i.lightMap.channel),bumpMapUv:oe&&p(i.bumpMap.channel),normalMapUv:se&&p(i.normalMap.channel),displacementMapUv:F&&p(i.displacementMap.channel),emissiveMapUv:ce&&p(i.emissiveMap.channel),metalnessMapUv:le&&p(i.metalnessMap.channel),roughnessMapUv:ue&&p(i.roughnessMap.channel),anisotropyMapUv:tt&&p(i.anisotropyMap.channel),clearcoatMapUv:nt&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:rt&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:it&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:at&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ot&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:st&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ct&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:lt&&p(i.sheenRoughnessMap.channel),specularMapUv:ut&&p(i.specularMap.channel),specularColorMapUv:dt&&p(i.specularColorMap.channel),specularIntensityMapUv:ft&&p(i.specularIntensityMap.channel),transmissionMapUv:pt&&p(i.transmissionMap.channel),thicknessMapUv:mt&&p(i.thicknessMap.channel),alphaMapUv:gt&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(se||de),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(P||gt),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&se===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:tn,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&di.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&i.emissiveMap.isVideoTexture===!0&&di.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:I&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(I&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return rn.vertexUv1s=c.has(1),rn.vertexUv2s=c.has(2),rn.vertexUv3s=c.has(3),c.clear(),rn},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(n.push(t.precision),n.push(t.outputColorSpace),n.push(t.envMapMode),n.push(t.envMapPMREM),n.push(t.envMapMaxLod),n.push(t.envMapSize),n.push(t.mapUv),n.push(t.alphaMapUv),n.push(t.lightMapUv),n.push(t.aoMapUv),n.push(t.bumpMapUv),n.push(t.normalMapUv),n.push(t.displacementMapUv),n.push(t.emissiveMapUv),n.push(t.metalnessMapUv),n.push(t.roughnessMapUv),n.push(t.anisotropyMapUv),n.push(t.clearcoatMapUv),n.push(t.clearcoatNormalMapUv),n.push(t.clearcoatRoughnessMapUv),n.push(t.diffuseRoughnessMapUv),n.push(t.iridescenceMapUv),n.push(t.iridescenceThicknessMapUv),n.push(t.sheenColorMapUv),n.push(t.sheenRoughnessMapUv),n.push(t.specularMapUv),n.push(t.specularColorMapUv),n.push(t.specularIntensityMapUv),n.push(t.transmissionMapUv),n.push(t.thicknessMapUv),n.push(t.combine),n.push(t.fogExp2),n.push(t.sizeAttenuation),n.push(t.morphTargetsCount),n.push(t.numSunLights),n.push(t.numDirLights),n.push(t.numPointLights),n.push(t.numSpotLights),n.push(t.numSpotLightMaps),n.push(t.numHemiLights),n.push(t.numRectAreaLights),n.push(t.numSunLightShadows),n.push(t.numDirLightShadows),n.push(t.numPointLightShadows),n.push(t.numSpotLightShadows),n.push(t.numSpotLightShadowsWithMaps),n.push(t.numLightProbes),n.push(t.numLightProbeGrids),n.push(t.shadowMapType),n.push(t.toneMapping),n.push(t.numClippingPlanes),n.push(t.numClipIntersection),n.push(t.depthPacking),o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),n.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),n.push(o.mask),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=ny[t];n=t_.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new s8(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function f8(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function p8(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function m8(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function h8(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||p8),r.length>1&&r.sort(t||m8),i.length>1&&i.sort(t||m8)}}}function g8(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new h8,e.set(t,[i])):n>=r.length?(i=new h8,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function _8(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new W,color:new K};break;case`SpotLight`:n={position:new W,direction:new W,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new W,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new W,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new W,halfWidth:new W,halfHeight:new W}}return e[t.id]=n,n}}}var ex=0;function tx(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function nx(e){let t=new _8,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new W);let i=new W,a=new la,o=new la;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(tx);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ex++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function rx(e){let t=new nx(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function ix(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new rx(e),t.set(n,[a])):r>=i.length?(a=new rx(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var ax=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ox=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,sx=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],cx=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],lx=new la,ux=new W,dx=new W;function fx(e,t,n){let r=new rf,i=new U,a=new U,o=new ia,s=new c_,c=new l_,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new i_({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:ax,fragmentShader:ox}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new nu;m.setAttribute(`position`,new ol(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new Z(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(z(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=v!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){z(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){z(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new oa(i.x,i.y,{format:F,type:A,minFilter:b,magFilter:b,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new tp(i.x,i.y,k),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=ie,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=_,d.map.depthTexture.magFilter=_}else l.isPointLight?(d.map=new dy(i.x),d.map.depthTexture=new np(i.x,O)):(d.map=new oa(i.x,i.y),d.map.depthTexture=new tp(i.x,i.y,O)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=ie,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=b,d.map.depthTexture.magFilter=b):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=_,d.map.depthTexture.magFilter=_);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let v=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),ux.setFromMatrixPosition(l.matrixWorld),e.position.copy(ux),dx.copy(e.position),dx.add(sx[t]),e.up.copy(cx[t]),e.lookAt(dx),e.updateMatrixWorld(),n.makeTranslation(-ux.x,-ux.y,-ux.z),lx.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(lx,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),S(n,s,i,l,v,this.type)}d.isPointLightShadow!==!0&&this.type===3&&y(d,s),d.needsUpdate=!1}v=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function y(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new oa(i.x,i.y,{format:F,type:A}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,C)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=x(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)S(l[e],i,a,o,s,c)}function C(e){e.target.removeEventListener(`dispose`,C);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function px(e,t){let n=new function(){let t=!1,n=new ia,r=null,i=new ia(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ur[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let ee=null,N={},P=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new ia().fromArray(P),re=new ia().fromArray(te);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),oe(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),oe(e.CULL_FACE),le(0);function oe(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function se(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let F={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};F[103]=e.MIN,F[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(se(e.BLEND),p=!1);else if(p===!1&&(oe(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:B(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:B(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:B(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:B(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(F[n],F[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ue(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function de(t){t===0?se(e.CULL_FACE):(oe(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function fe(t,n,i){t?(oe(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):se(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:oe,disable:se,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?se(e.CULL_FACE):oe(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:fe,setScissorTest:function(t){t?oe(e.SCISSOR_TEST):se(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),ee!==t&&(e.activeTexture(t),ee=t)},bindTexture:function(t,n,r){r===void 0&&(r=ee===null?e.TEXTURE0+k-1:ee);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(ee!==r&&(e.activeTexture(r),ee=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[ee];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},scissor:function(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))},viewport:function(t){re.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),re.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},ee=null,N={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ne.set(0,0,e.canvas.width,e.canvas.height),re.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function mx(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new U,u=new WeakMap,d=new Set,f,p=new WeakMap,C=new Set,w=new FinalizationRegistry(e=>C.delete(e)),T=!1;try{T=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function E(e,t){return T?new OffscreenCanvas(e,t):ar(`canvas`)}function D(e,t,n){let r=1,i=ot(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=E(n,a));let o=t?E(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),z(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&z(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function O(e){return e.generateMipmaps}function k(t){e.generateMipmap(t)}function A(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function j(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];z(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||z(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?er:di.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function M(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,z(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function ee(e,t){return O(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function N(e){let t=new WeakRef(e);r.get(e).__ref=t,C.add(t),w.register(e,t,t)}function P(e){let t=r.get(e).__ref;t!==void 0&&(C.delete(t),w.unregister(t))}function te(e){re(e.target)}function ne(e){ie(e.target)}function re(e){e.removeEventListener(`dispose`,te),P(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&oe(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function ie(t){t.removeEventListener(`dispose`,ne),P(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&re(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function oe(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let se=0;function F(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)z(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)z(`WebGLRenderer: Texture marked for update but image is incomplete`);else{he(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ce(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=pe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=di.getPrimaries(di.workingColorSpace),r=o.colorSpace===``?null:di.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=D(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=at(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=j(o.internalFormat,g,_,o.normalized,o.colorSpace),y=o.isVideoTexture!==!0,b=u.__version===void 0||c===!0,x=l.dataReady,S=ee(o,h),C;if(fe(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(v=M(o.format===ae,o.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=o.mipmaps,y&&b){C.length>0&&S++;let t=ot(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}O(o)&&o.mipmapsAutoUpdate===!0&&k(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let le={[m]:e.REPEAT,[h]:e.CLAMP_TO_EDGE,[g]:e.MIRRORED_REPEAT},ue={[_]:e.NEAREST,[v]:e.NEAREST_MIPMAP_NEAREST,[y]:e.NEAREST_MIPMAP_LINEAR,[b]:e.LINEAR,[x]:e.LINEAR_MIPMAP_NEAREST,[S]:e.LINEAR_MIPMAP_LINEAR},de={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function fe(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&z(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,le[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,le[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,le[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ue[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ue[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,de[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function pe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,te),N(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&oe(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function me(e,t,n){return Math.floor(Math.floor(e/n)/t)}function he(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=pe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=di.getPrimaries(di.workingColorSpace),r=o.colorSpace===``?null:di.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=D(o.image,!1,i.maxTextureSize);t=at(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=j(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);fe(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,v=f.__version===void 0||l===!0,y=u.dataReady,b=ee(o,t);if(o.isDepthTexture)m=M(o.format===ae,o.type),v&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&v&&n.texStorage2D(e.TEXTURE_2D,b,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(v&&n.texStorage2D(e.TEXTURE_2D,b,m,t.width,t.height),y&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=me(n.start,r.width,4),c=me(t.start,r.width,4);n.start<=i+1&&a===c&&me(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&v&&n.texStorage3D(e.TEXTURE_2D_ARRAY,b,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(y){if(o.layerUpdates.size>0){let t=gv(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?y&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&v&&n.texStorage2D(e.TEXTURE_2D,b,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?y&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(v&&n.texStorage3D(e.TEXTURE_2D_ARRAY,b,m,t.width,t.height,t.depth),y){if(o.layerUpdates.size>0){let i=gv(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(v&&n.texStorage3D(e.TEXTURE_3D,b,m,t.width,t.height,t.depth),y&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(v){if(_)n.texStorage2D(e.TEXTURE_2D,b,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<b;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&v){let t=ot(g[0]);n.texStorage2D(e.TEXTURE_2D,b,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(v){let r=ot(t);n.texStorage2D(e.TEXTURE_2D,b,m,r.width,r.height)}y&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);O(o)&&o.mipmapsAutoUpdate===!0&&k(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ge(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=j(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),it(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,rt(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function _e(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=M(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;it(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,rt(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,rt(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=j(o.internalFormat,c,l,o.normalized,o.colorSpace);it(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,rt(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,rt(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function et(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ce(i.depthTexture,0):F(i.depthTexture,0);let u=c.__webglTexture,d=rt(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)it(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)it(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function tt(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)et(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?et(i.__webglFramebuffer[0],t,0):et(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),_e(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),_e(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let nt=[];function rt(e){return Math.min(i.maxSamples,e.samples)}function it(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function at(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(di.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&z(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):B(`WebGLTextures: Unsupported texture color space:`,n)),t}function ot(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=se;return e>=i.maxTextures&&z(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),se+=1,e},this.resetTextureUnits=function(){se=0},this.getTextureUnits=function(){return se},this.setTextureUnits=function(e){se=e},this.setTexture2D=F,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?he(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?he(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ce,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ge(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&tt(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,ne),N(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&it(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=j(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=rt(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),_e(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),fe(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ge(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ge(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);O(i)?k(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),fe(c,a),ge(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),O(a)&&k(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),fe(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ge(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ge(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);O(i)?k(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&tt(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(O(a)&&a.mipmapsAutoUpdate===!0){let t=A(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),k(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(it(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(nt.length=0,nt.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&nt.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,nt))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=tt,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=it,this.dispose=function(){for(let e of C){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ie(t):re(t))}C.clear(),d.clear()}}function hx(e,t){return{convert:function(n,r=``){let i,a=di.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var gx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_x=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,e5=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new rp(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new i_({vertexShader:gx,fragmentShader:_x,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Z(new ug(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},t5=class extends V{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new e5,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new U,w=null,T=null,E=new s0;E.viewport=new ia;let D=new s0;D.viewport=new ia;let k=[E,D],A=new ev,j=null,M=null;function N(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function P(){r.removeEventListener(`select`,N),r.removeEventListener(`selectstart`,N),r.removeEventListener(`selectend`,N),r.removeEventListener(`squeeze`,N),r.removeEventListener(`squeezestart`,N),r.removeEventListener(`squeezeend`,N),r.removeEventListener(`end`,P),r.removeEventListener(`inputsourceschange`,te);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}j=null,M=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,se.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(S.width,S.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}function te(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ne(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new is,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new is,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new is,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,N),r.addEventListener(`selectstart`,N),r.addEventListener(`selectend`,N),r.addEventListener(`squeeze`,N),r.addEventListener(`squeezestart`,N),r.addEventListener(`squeezeend`,N),r.addEventListener(`end`,P),r.addEventListener(`inputsourceschange`,te),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ae:ie,a=_.stencil?ee:O);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new oa(d.textureWidth,d.textureHeight,{format:re,type:C,depthTexture:new tp(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new oa(f.framebufferWidth,f.framebufferHeight,{format:re,type:C,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),se.setContext(r),se.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),A.near=D.near=E.near=t,A.far=D.far=E.far=n,(j!==A.near||M!==A.far)&&(r.updateRenderState({depthNear:A.near,depthFar:A.far}),j=A.near,M=A.far),A.layers.mask=e.layers.mask|6,E.layers.mask=A.layers.mask&-5,D.layers.mask=A.layers.mask&-3;let i=e.parent,a=A.cameras;ne(A,i);for(let e=0;e<a.length;e++)ne(a[e],i);A.projectionMatrix.copy(E.projectionMatrix),A.projectionMatrixInverse.copy(E.projectionMatrixInverse),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=mr*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,A,i)},this.getCamera=function(){return A},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(A)},this.getCameraTexture=function(e){return g[e]};let oe=null,se=new _v;se.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==A.cameras.length&&(A.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=k[n];o===void 0&&(o=new s0,o.layers.enable(n),o.viewport=new ia,k[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(A.matrix.copy(o.matrix),A.matrix.decompose(A.position,A.quaternion,A.scale)),i===!0&&A.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new rp,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}oe&&oe(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){oe=e},this.dispose=function(){}}},n5=new la,r5=new G;r5.set(-1,0,0,0,1,0,0,0,1);function i5(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(n5.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(r5),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,e_(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function a5(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?z(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):z(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var o5=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),s5=null,c5=class{constructor(e={}){let{canvas:t=function(){let e=ar(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=C}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,g=new Set([le,ce,se]),_=new Set([C,O,E,ee,j,M]),v=new Uint32Array(4),y=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[]},w=null,T=null,D=[],k=[],N=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,te=!1,ne=null,re=null,ie=null,ae=null;this._outputColorSpace=gn;let oe=0,ue=0,de=null,fe=-1,pe=null,me=new ia,he=new ia,ge=null,_e=new K(0),et=0,tt=t.width,nt=t.height,rt=1,it=null,at=null,ot=new ia(0,0,tt,nt),st=new ia(0,0,tt,nt),ct=!1,lt=new rf,ut=new of,dt=!1,ft=!1,pt=new la,mt=new W,ht=new ia,gt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},_t=!1;function en(){return de===null?rt:1}let I=n;function tn(e,n){return t.getContext(e,n)}let nn,rn,L,an,R,on,sn,cn,ln,un,dn,fn,pn,mn,hn,_n,er,tr,nr,rr,or,cr,lr;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,dr,!1),t.addEventListener(`webglcontextrestored`,fr,!1),t.addEventListener(`webglcontextcreationerror`,pr,!1),I===null){let t=`webgl2`;if((I=tn(t,e))===null)throw tn(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ur()}catch(e){throw t.removeEventListener(`webglcontextlost`,dr,!1),t.removeEventListener(`webglcontextrestored`,fr,!1),t.removeEventListener(`webglcontextcreationerror`,pr,!1),B(`WebGLRenderer: `+e.message),e}function ur(){nn=new c2(I),nn.init(),or=new hx(I,nn),rn=new ly(I,nn,e,or),L=new px(I,nn),rn.reversedDepthBuffer&&d&&L.buffers.depth.setReversed(!0),re=I.createFramebuffer(),ie=I.createFramebuffer(),ae=I.createFramebuffer(),an=new d2(I),R=new f8,on=new mx(I,nn,L,R,rn,or,an),sn=new s2(P),cn=new ey(I),cr=new sy(I,cn),ln=new l2(I,cn,an,cr),un=new p2(I,ln,cn,cr,an),tr=new f2(I,rn,on),hn=new uy(R),dn=new d8(P,sn,nn,rn,cr,hn),fn=new i5(P,R),pn=new g8,mn=new ix(nn),er=new oy(P,sn,L,un,p,s),_n=new fx(P,un,rn),lr=new a5(I,an,rn,L),nr=new cy(I,nn,an),rr=new u2(I,nn,an),an.programs=dn.programs,P.capabilities=rn,P.extensions=nn,P.properties=R,P.renderLists=pn,P.shadowMap=_n,P.state=L,P.info=an}m!==1009&&(N=new h2(m,t.width,t.height,o,r,i));let V=new t5(P,I);function dr(e){e.preventDefault(),sr(`WebGLRenderer: Context Lost.`),te=!0}function fr(){sr(`WebGLRenderer: Context Restored.`),te=!1;let e=an.autoReset,t=_n.enabled,n=_n.autoUpdate,r=_n.needsUpdate,i=_n.type;ur(),an.autoReset=e,_n.enabled=t,_n.autoUpdate=n,_n.needsUpdate=r,_n.type=i}function pr(e){B(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function mr(e){let t=e.target;t.removeEventListener(`dispose`,mr),function(e){(function(e){let t=R.get(e).programs;t!==void 0&&(t.forEach(function(e){dn.releaseProgram(e)}),e.isShaderMaterial&&dn.releaseShaderCache(e))})(e),R.remove(e)}(t)}function hr(e,t,n,r){ne!==null&&e.isNodeMaterial&&ne.setObject(r,e),dt===!0&&hn.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,oi(e,t,r),e.side=0,e.needsUpdate=!0,oi(e,t,r),e.side=2):oi(e,t,r)}this.xr=V,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=nn.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=nn.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return rt},this.setPixelRatio=function(e){e!==void 0&&(rt=e,this.setSize(tt,nt,!1))},this.getSize=function(e){return e.set(tt,nt)},this.setSize=function(e,n,r=!0){V.isPresenting?z(`WebGLRenderer: Can't change size while VR device is presenting.`):(tt=e,nt=n,t.width=Math.floor(e*rt),t.height=Math.floor(n*rt),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(tt*rt,nt*rt).floor()},this.setDrawingBufferSize=function(e,n,r){tt=e,nt=n,rt=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)B(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){z(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}N.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(me)},this.getViewport=function(e){return e.copy(ot)},this.setViewport=function(e,t,n,r){e.isVector4?ot.set(e.x,e.y,e.z,e.w):ot.set(e,t,n,r),L.viewport(me.copy(ot).multiplyScalar(en()).round())},this.getScissor=function(e){return e.copy(st)},this.setScissor=function(e,t,n,r){e.isVector4?st.set(e.x,e.y,e.z,e.w):st.set(e,t,n,r),L.scissor(he.copy(st).multiplyScalar(en()).round())},this.getScissorTest=function(){return ct},this.setScissorTest=function(e){L.setScissorTest(ct=e)},this.setOpaqueSort=function(e){it=e},this.setTransparentSort=function(e){at=e},this.getClearColor=function(e){return e.copy(er.getClearColor())},this.setClearColor=function(){er.setClearColor(...arguments)},this.getClearAlpha=function(){return er.getClearAlpha()},this.setClearAlpha=function(){er.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(de!==null){let t=de.texture.format;e=g.has(t)}if(e){let e=de.texture.type,t=_.has(e),n=er.getClearColor(),r=er.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(v[0]=i,v[1]=a,v[2]=o,v[3]=r,I.clearBufferuiv(I.COLOR,0,v)):(y[0]=i,y[1]=a,y[2]=o,y[3]=r,I.clearBufferiv(I.COLOR,0,y))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ne=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,dr,!1),t.removeEventListener(`webglcontextrestored`,fr,!1),t.removeEventListener(`webglcontextcreationerror`,pr,!1),er.dispose(),pn.dispose(),mn.dispose(),on.dispose(),R.dispose(),sn.dispose(),un.dispose(),ln.dispose(),cr.dispose(),lr.dispose(),dn.dispose(),V.dispose(),V.removeEventListener(`sessionstart`,gr),V.removeEventListener(`sessionend`,_r),ei.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=gt);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=gt),on.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=de===null?P.outputColorSpace:de.isXRRenderTarget===!0?de.texture.colorSpace:di.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=sn.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,g=0;r.toneMapped&&(de===null||de.isXRRenderTarget===!0)&&(g=P.toneMapping);let _=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,v=_===void 0?0:_.length,y=R.get(r),S=T.state.lights;if(dt===!0&&(ft===!0||e!==pe)){let t=e===pe&&r.id===fe;hn.setState(r,e,t)}let C=!1,w=!1;r.version===y.__version?y.needsLights&&y.lightsStateVersion!==S.state.version||i.isBatchedMesh&&y.batching===!1||!i.isBatchedMesh&&y.batching===!0||i.isBatchedMesh&&y.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&y.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&y.instancing===!1||!i.isInstancedMesh&&y.instancing===!0||i.isSkinnedMesh&&y.skinning===!1||!i.isSkinnedMesh&&y.skinning===!0||i.isInstancedMesh&&y.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&y.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&y.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&y.instancingMorph===!1&&i.morphTexture!==null?C=!0:y.envMap===l?r.fog===!0&&y.fog!==a||y.numClippingPlanes!==void 0&&(y.numClippingPlanes!==hn.numPlanes||y.numIntersection!==hn.numIntersection)?C=!0:y.vertexAlphas===u&&y.vertexTangents===d&&y.morphTargets===f&&y.morphNormals===p&&y.morphColors===m&&y.morphTargetsCount===v&&y.numLightProbeGrids===ai(T.state.lightProbeGridArray)?(y.outputColorSpace!==s||y.toneMapping!==g)&&(w=!0):C=!0:C=!0:(C=!0,y.__version=r.version);let E=y.currentProgram;(C===!0||w===!0)&&(E=w===!0?function(e,t,n,r,i){let a=R.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=oi(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,g):oi(r,t,i),ne&&r.isNodeMaterial&&ne.onUpdateProgram(r,E,y));let D=!1,O=!1,k=!1,j=E.getUniforms(),M=y.uniforms;if(L.useProgram(E.program)&&(k=O=D=!0),r.id!==fe&&(fe=r.id,O=!0),D||pe!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),j.setValue(I,`projectionMatrix`,e.projectionMatrix),j.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=j.map.cameraPosition;t!==void 0&&t.setValue(I,mt.setFromMatrixPosition(e.matrixWorld)),rn.logarithmicDepthBuffer&&j.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&j.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),pe!==e&&(pe=e,k=O=!0)}if(y.needsLights&&(S.state.sunShadowMap.length>0&&j.setValue(I,`sunShadowMap`,S.state.sunShadowMap,on),S.state.directionalShadowMap.length>0&&j.setValue(I,`directionalShadowMap`,S.state.directionalShadowMap,on),S.state.spotShadowMap.length>0&&j.setValue(I,`spotShadowMap`,S.state.spotShadowMap,on),S.state.pointShadowMap.length>0&&j.setValue(I,`pointShadowMap`,S.state.pointShadowMap,on)),i.isSkinnedMesh){j.setOptional(I,i,`bindMatrix`),j.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),j.setValue(I,`boneTexture`,e.boneTexture,on))}i.isBatchedMesh&&(j.setOptional(I,i,`batchingTexture`),j.setValue(I,`batchingTexture`,i._matricesTexture,on),j.setOptional(I,i,`batchingIdTexture`),j.setValue(I,`batchingIdTexture`,i._indirectTexture,on),j.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&j.setValue(I,`batchingColorTexture`,i._colorsTexture,on));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&tr.update(i,n,E),(O||y.receiveShadow!==i.receiveShadow)&&(y.receiveShadow=i.receiveShadow,j.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(M.envMapIntensity.value=t.environmentIntensity),M.dfgLUT!==void 0&&(M.dfgLUT.value=(s5===null&&(s5=new cd(o5,16,16,F,A),s5.name=`DFG_LUT`,s5.minFilter=b,s5.magFilter=b,s5.wrapS=h,s5.wrapT=h,s5.generateMipmaps=!1,s5.needsUpdate=!0),s5)),O){if(j.setValue(I,`toneMappingExposure`,P.toneMappingExposure),y.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(M,k),a&&r.fog===!0&&fn.refreshFogUniforms(M,a),fn.refreshMaterialUniforms(M,r,rt,nt,T.state.transmissionRenderTarget[e.id]),y.needsLights&&y.numLightProbeGrids>0){let e=x,t=0;for(let n of T.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;M.probesSH.value=e.textures,M.probesMin.value=e.min,M.probesMax.value=e.max,M.probesResolution.value=e.resolution}ib.upload(I,si(y),M,on)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(ib.upload(I,si(y),M,on),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&j.setValue(I,`center`,i.center),j.setValue(I,`modelViewMatrix`,i.modelViewMatrix),j.setValue(I,`normalMatrix`,i.normalMatrix),j.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];lr.update(n,E),lr.bind(n,E)}}return E}(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=ln.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;cr.setup(i,r,s,n,c);let g,_=nr;if(c!==null&&(g=cn.get(c),(_=rr).setIndex(g)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*en()),_.setMode(I.LINES)):_.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*en()),i.isLineSegments?_.setMode(I.LINES):i.isLineLoop?_.setMode(I.LINE_LOOP):_.setMode(I.LINE_STRIP)}else i.isPoints?_.setMode(I.POINTS):i.isSprite&&_.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(nn.get(`WEBGL_multi_draw`))_.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?cn.get(c).bytesPerElement:1,o=R.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),_.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)_.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);_.renderInstances(f,m,t)}else _.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),ne!==null&&ne.renderStart(e,t,n),T=mn.get(n),T.init(t),k.push(T),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(T.pushLight(e),e.castShadow&&T.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(T.pushLight(e),e.castShadow&&T.pushShadow(e))}),T.setupLights(),ne!==null&&ne.updateLights(T.state.lightsArray),ft=this.localClippingEnabled,(dt=hn.init(this.clippingPlanes,ft))===!0&&hn.setGlobalState(this.clippingPlanes,t),ne!==null&&_n.render(T.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];hr(o,n,t,e),r.add(o)}else hr(i,n,t,e),r.add(i)}}),T=k.pop(),ne!==null&&ne.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=R.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}nn.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let H=null;function gr(){ei.stop()}function _r(){ei.start()}let ei=new _v;function ti(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)T.pushLight(e),e.castShadow&&T.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?ut:lt;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ht.setFromMatrixPosition(e.matrixWorld).applyMatrix4(pt);let i=un.update(e),a=e.material;a.visible&&w.push(e,i,a,n,ht.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?ut:lt;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=un.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ht.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ht.copy(e.boundingSphere.center)),ht.applyMatrix4(e.matrixWorld).applyMatrix4(pt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&w.push(e,i,c,n,ht.z,s,t)}}else a.visible&&w.push(e,i,a,n,ht.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)ti(i[e],t,n,r)}function ni(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;T.setupLightsView(n),dt===!0&&hn.setGlobalState(P.clippingPlanes,n),r&&L.viewport(me.copy(r)),i.length>0&&ii(i,t,n),a.length>0&&ii(a,t,n),o.length>0&&ii(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function ri(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[r.id]===void 0){let e=nn.has(`EXT_color_buffer_half_float`)||nn.has(`EXT_color_buffer_float`);T.state.transmissionRenderTarget[r.id]=new oa(1,1,{generateMipmaps:!0,type:e?A:C,minFilter:S,samples:Math.max(4,rn.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:di.workingColorSpace})}let a=T.state.transmissionRenderTarget[r.id],o=r.viewport||me;a.setSize(o.z*P.transmissionResolutionScale,o.w*P.transmissionResolutionScale);let s=P.getRenderTarget(),c=P.getActiveCubeFace(),l=P.getActiveMipmapLevel();P.setRenderTarget(a),P.getClearColor(_e),(et=P.getClearAlpha())<1&&P.setClearColor(0xffffff,.5),P.clear(),_t&&er.render(n);let u=P.toneMapping;P.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),T.setupLightsView(r),dt===!0&&hn.setGlobalState(P.clippingPlanes,r),ii(e,n,r),on.updateMultisampleRenderTarget(a),on.updateRenderTargetMipmap(a),nn.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,U(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(on.updateMultisampleRenderTarget(a),on.updateRenderTargetMipmap(a))}P.setRenderTarget(s,c,l),P.setClearColor(_e,et),d!==void 0&&(r.viewport=d),P.toneMapping=u}function ii(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&U(o,t,n,s,l,c)}}function U(e,t,n,r,i,a){ne!==null&&i.isNodeMaterial&&ne.setObject(e,i),e.onBeforeRender(P,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(P,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=2):P.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(P,t,n,r,i,a)}function ai(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function oi(e,t,n){t.isScene!==!0&&(t=gt);let r=R.get(e),i=T.state.lights,a=T.state.shadowsArray,o=i.state.version,s=dn.getParameters(e,i.state,a,t,n,T.state.lightProbeGridArray),c=dn.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=sn.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,mr),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return G(e,s),d}else s.uniforms=dn.getUniforms(e),ne!==null&&e.isNodeMaterial&&ne.build(e,n,s),e.onBeforeCompile(s,P),d=dn.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=hn.uniform),G(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=ai(T.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function si(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=ib.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function G(e,t){let n=R.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ci(e){let t=R.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=rn.textureFormatReadable(e.format),t.__typeReadable=rn.textureTypeReadable(e.type)),t}ei.setAnimationLoop(function(e){H&&H(e)}),typeof self<`u`&&ei.setContext(self),this.setAnimationLoop=function(e){H=e,V.setAnimationLoop(e),e===null?ei.stop():ei.start()},V.addEventListener(`sessionstart`,gr),V.addEventListener(`sessionend`,_r),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){B(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(te===!0)return;ne!==null&&ne.renderStart(e,t);let n=V.enabled===!0&&V.isPresenting===!0,r=N!==null&&(de===null||n)&&N.begin(P,de);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),V.enabled===!0&&V.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(V.cameraAutoUpdate===!0&&V.updateCamera(t),t=V.getCamera()),e.isScene===!0&&e.onBeforeRender(P,e,t,de),T=mn.get(e,k.length),T.init(t),T.state.textureUnits=on.getTextureUnits(),k.push(T),pt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?ut.setFromArrayCamera(t):lt.setFromProjectionMatrix(pt,ir,t.reversedDepth),ft=this.localClippingEnabled,dt=hn.init(this.clippingPlanes,ft),w=pn.get(e,D.length),w.init(),D.push(w),this.info.render.frame++,V.enabled===!0&&V.isPresenting===!0){let e=P.xr.getDepthSensingMesh();e!==null&&ti(e,t,-1/0,P.sortObjects)}ti(e,t,0,P.sortObjects),w.finish(),ne!==null&&ne.updateLights(T.state.lightsArray),P.sortObjects===!0&&w.sort(it,at),(_t=V.enabled===!1||V.isPresenting===!1||V.hasDepthSensing()===!1)&&er.addToRenderList(w,e),this.info.autoReset===!0&&this.info.reset(),dt===!0&&hn.beginShadows();let i=T.state.shadowsArray;if(_n.render(i,e,t),dt===!0&&hn.endShadows(),(r&&N.hasRenderPass())===!1){let n=w.opaque,r=w.transmissive;if(T.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)ri(n,r,e,i[t]);_t&&er.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];ni(w,e,n,n.viewport)}}else r.length>0&&ri(n,r,e,t),_t&&er.render(e),ni(w,e,t)}de!==null&&ue===0&&(on.updateMultisampleRenderTarget(de),on.updateRenderTargetMipmap(de)),r&&N.end(P),e.isScene===!0&&e.onAfterRender(P,e,t),cr.resetDefaultState(),fe=-1,pe=null,k.pop(),k.length>0?(T=k[k.length-1],on.setTextureUnits(T.state.textureUnits),dt===!0&&hn.setGlobalState(P.clippingPlanes,T.state.camera)):T=null,D.pop(),w=D.length>0?D[D.length-1]:null,ne!==null&&ne.renderEnd()},this.getActiveCubeFace=function(){return oe},this.getActiveMipmapLevel=function(){return ue},this.getRenderTarget=function(){return de},this.setRenderTargetTextures=function(e,t,n){let r=R.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),R.get(e.texture).__webglTexture=t,R.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=R.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){de=e,oe=t,ue=n;let r=null,i=!1,a=!1;if(e){let o=R.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),me.copy(e.viewport),he.copy(e.scissor),ge=e.scissorTest,L.viewport(me),L.scissor(he),L.setScissorTest(ge),fe=-1;return}if(o.__webglFramebuffer===void 0)on.setupRenderTarget(e);else if(o.__hasExternalTextures)on.rebindTextures(e,R.get(e.texture).__webglTexture,R.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&R.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);on.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=R.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&on.useMultisampledRTT(e)===!1?R.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,me.copy(e.viewport),he.copy(e.scissor),ge=e.scissorTest}else me.copy(ot).multiplyScalar(rt).floor(),he.copy(st).multiplyScalar(rt).floor(),ge=ct;if(n!==0&&(r=re),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(me),L.scissor(he),L.setScissorTest(ge),i){let r=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=R.get(e.textures[r]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}fe=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){L.bindFramebuffer(I.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=ci(o);if(u.__formatReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,or.convert(c),or.convert(l),a)}finally{let e=de===null?null:R.get(de).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){L.bindFramebuffer(I.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let d=ci(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,or.convert(l),or.convert(u),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null);let p=de===null?null:R.get(de).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,p);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,f),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(f),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;on.setTexture2D(e,0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=or.convert(t.format),_=or.convert(t.type),v;t.isData3DTexture?(on.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(on.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(on.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=R.get(e),r=R.get(t),h=R.get(n.__renderTarget),g=R.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||R.has(e)){let n=R.get(e),r=R.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,ie),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,ae);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){R.get(e).__webglFramebuffer===void 0&&on.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?on.setTextureCube(e,0):e.isData3DTexture?on.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?on.setTexture2DArray(e,0):on.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){oe=0,ue=0,de=null,L.reset(),cr.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ir}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=di._getDrawingBufferColorSpace(e),t.unpackColorSpace=di._getUnpackColorSpace()}},l5={type:`change`},u5={type:`start`},d5={type:`end`},f5=new pu,p5=new ou,m5=Math.cos(70*n.DEG2RAD),h5=new W,g5=2*Math.PI,_5={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},e7=1e-6,t7=class extends hv{constructor(e,t=null){super(e,t),this.state=_5.NONE,this.target=new W,this.cursor=new W,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:f.ROTATE,MIDDLE:f.DOLLY,RIGHT:f.PAN},this.touches={ONE:p.ROTATE,TWO:p.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle=`auto`,this._domElementKeyEvents=null,this._lastPosition=new W,this._lastQuaternion=new ai,this._lastTargetPosition=new W,this._quat=new ai().setFromUnitVectors(e.up,new W(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new mv,this._sphericalDelta=new mv,this._scale=1,this._panOffset=new W,this._rotateStart=new U,this._rotateEnd=new U,this._rotateDelta=new U,this._panStart=new U,this._panEnd=new U,this._panDelta=new U,this._dollyStart=new U,this._dollyEnd=new U,this._dollyDelta=new U,this._dollyDirection=new W,this._mouse=new U,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=r7.bind(this),this._onPointerDown=n7.bind(this),this._onPointerUp=i7.bind(this),this._onContextMenu=d7.bind(this),this._onMouseWheel=s7.bind(this),this._onKeyDown=c7.bind(this),this._onTouchStart=l7.bind(this),this._onTouchMove=u7.bind(this),this._onMouseDown=a7.bind(this),this._onMouseMove=o7.bind(this),this._interceptControlDown=f7.bind(this),this._interceptControlUp=p7.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e===`grab`?this.domElement.style.cursor=`grab`:this.domElement.style.cursor=`auto`}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.state=_5.NONE,this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener(`keyup`,this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction=``,this.domElement.style.cursor=`auto`}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(l5),this.update(),this.state=_5.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;h5.copy(t).sub(this.target),h5.applyQuaternion(this._quat),this._spherical.setFromVector3(h5),this.autoRotate&&this.state===_5.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=g5:n>Math.PI&&(n-=g5),r<-Math.PI?r+=g5:r>Math.PI&&(r-=g5),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=e!=this._spherical.radius}if(h5.setFromSpherical(this._spherical),h5.applyQuaternion(this._quatInverse),t.copy(this.target).add(h5),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=h5.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),i=!!n}else if(this.object.isOrthographicCamera){let t=new W(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=n!==this.object.zoom;let r=new W(this._mouse.x,this._mouse.y,0);r.unproject(this.object),this.object.position.sub(r).add(t),this.object.updateMatrixWorld(),e=h5.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(f5.origin.copy(this.object.position),f5.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(f5.direction))<m5?this.object.lookAt(this.target):(p5.setFromNormalAndCoplanarPoint(this.object.up,this.target),f5.intersectPlane(p5,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>e7||8*(1-this._lastQuaternion.dot(this.object.quaternion))>e7||this._lastTargetPosition.distanceToSquared(this.target)>e7?(this.dispatchEvent(l5),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?g5/60/60*this.autoRotateSpeed:g5/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){h5.setFromMatrixColumn(t,0),h5.multiplyScalar(-e),this._panOffset.add(h5)}_panUp(e,t){this.screenSpacePanning===!0?h5.setFromMatrixColumn(t,1):(h5.setFromMatrixColumn(t,0),h5.crossVectors(this.object.up,h5)),h5.multiplyScalar(e),this._panOffset.add(h5)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;h5.copy(r).sub(this.target);let i=h5.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(g5*this._rotateDelta.x/t.clientHeight),this._rotateUp(g5*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(g5*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-g5*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(g5*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-g5*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(g5*this._rotateDelta.x/t.clientHeight),this._rotateUp(g5*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new U,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function n7(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.addEventListener(`pointerup`,this._onPointerUp)),this._isTrackingPointer(e)||(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e),this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grabbing`)))}function r7(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function i7(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(d5),this.state=_5.NONE,this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grab`);break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function a7(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case f.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=_5.DOLLY;break;case f.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=_5.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=_5.ROTATE}break;case f.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=_5.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=_5.PAN}break;default:this.state=_5.NONE}this.state!==_5.NONE&&this.dispatchEvent(u5)}function o7(e){switch(this.state){case _5.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case _5.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case _5.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function s7(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===_5.NONE&&(e.preventDefault(),this.dispatchEvent(u5),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(d5))}function c7(e){this.enabled!==!1&&this._handleKeyDown(e)}function l7(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case p.ROTATE:if(this.enableRotate===!1){this.state=_5.NONE;break}this._handleTouchStartRotate(e),this.state=_5.TOUCH_ROTATE;break;case p.PAN:if(this.enablePan===!1){this.state=_5.NONE;break}this._handleTouchStartPan(e),this.state=_5.TOUCH_PAN;break;default:this.state=_5.NONE}break;case 2:switch(this.touches.TWO){case p.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=_5.TOUCH_DOLLY_PAN;break;case p.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=_5.TOUCH_DOLLY_ROTATE;break;default:this.state=_5.NONE}break;default:this.state=_5.NONE}this.state!==_5.NONE&&this.dispatchEvent(u5)}function u7(e){switch(this._trackPointer(e),this.state){case _5.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case _5.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case _5.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case _5.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=_5.NONE}}function d7(e){this.enabled!==!1&&e.preventDefault()}function f7(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function p7(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}var m7=class extends ds{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new ip;e.deleteAttribute(`uv`);let t=new o_({side:1}),n=new o_,r=new d0(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new Z(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new _d(e,n,6),o=new ts;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new Z(e,h7(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new Z(e,h7(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new Z(e,h7(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new Z(e,h7(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new Z(e,h7(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new Z(e,h7(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function h7(e){return new s_({color:0,emissive:0xffffff,emissiveIntensity:e})}function g7(e=256){let t=document.createElement(`canvas`);return t.width=e,t.height=e,[t,t.getContext(`2d`)]}function _7(e){let t=e>>>0;return()=>(t=t*1664525+0x3c6ef35f>>>0)/4294967296}function e9(e,t,n,r=2){let i=new ep(e);return i.wrapS=m,i.wrapT=m,i.repeat.set(r,r),t&&(i.colorSpace=gn),i.anisotropy=Math.min(4,n||1),i.needsUpdate=!0,i}function t9(e,t,n,r,i,a){let[o,s]=g7(256),c=_7(a),l=s.createLinearGradient(0,0,256,256);l.addColorStop(0,e),l.addColorStop(.55,t),l.addColorStop(1,e),s.fillStyle=l,s.fillRect(0,0,256,256);for(let t=0;t<24;t++){let n=c()*256,i=c()*256,a=24+c()*58,o=s.createRadialGradient(n,i,2,n,i,a);o.addColorStop(0,t%2==0?r:e),o.addColorStop(1,`rgba(0,0,0,0)`),s.globalAlpha=.16+c()*.16,s.fillStyle=o,s.beginPath(),s.arc(n,i,a,0,Math.PI*2),s.fill()}s.globalAlpha=1;for(let e=0;e<14;e++){s.beginPath();let t=c()*256,i=c()*256;s.moveTo(t,i);let a=(c()-.5)*1.1+.55;for(let e=0;e<16;e++){let e=a+(c()-.5)*.9;t+=Math.cos(e)*(10+c()*14),i+=Math.sin(e)*(10+c()*14),s.lineTo(t,i)}s.strokeStyle=e%3==0?r:n,s.lineWidth=e%4==0?2.1:.9+c()*1.1,s.globalAlpha=.25+c()*.38,s.stroke()}s.fillStyle=i;for(let e=0;e<260;e++)s.globalAlpha=.08+c()*.14,s.fillRect(c()*256,c()*256,1.5,1.5);return s.globalAlpha=1,o}function n9(e,t,n,r,i){let[a,o]=g7(256),[s,c]=g7(256),[l,u]=g7(256),d=_7(i),f=o.createLinearGradient(0,0,256,256);f.addColorStop(0,e),f.addColorStop(.5,t),f.addColorStop(1,e),o.fillStyle=f,o.fillRect(0,0,256,256),c.fillStyle=`#000000`,c.fillRect(0,0,256,256),u.fillStyle=`#909090`,u.fillRect(0,0,256,256);for(let e=0;e<420;e++){let t=d()*256,n=d()*256,r=1+d()*2.5;o.fillStyle=e%2==0?`rgba(255,255,255,0.05)`:`rgba(0,0,0,0.16)`,o.fillRect(t,n,r,r),u.fillStyle=e%2==0?`rgba(220,220,220,0.18)`:`rgba(40,40,40,0.2)`,u.fillRect(t,n,r,r)}let p=(e,t,i,a,s)=>{let l=e,f=t,p=[[l,f]];for(let e=0;e<a;e++){i+=(d()-.5)*.85;let e=12+d()*14;l+=Math.cos(i)*e,f+=Math.sin(i)*e,p.push([l,f])}c.save(),c.beginPath(),c.moveTo(p[0][0],p[0][1]);for(let e=1;e<p.length;e++)c.lineTo(p[e][0],p[e][1]);c.strokeStyle=r,c.lineWidth=s*3.4,c.lineCap=`round`,c.lineJoin=`round`,c.globalAlpha=.42,c.stroke(),c.strokeStyle=n,c.lineWidth=s,c.globalAlpha=.96,c.stroke(),c.restore(),o.save(),o.beginPath(),o.moveTo(p[0][0],p[0][1]);for(let e=1;e<p.length;e++)o.lineTo(p[e][0],p[e][1]);o.strokeStyle=r,o.lineWidth=s*1.4,o.globalAlpha=.55,o.stroke(),o.restore(),u.save(),u.beginPath(),u.moveTo(p[0][0],p[0][1]);for(let e=1;e<p.length;e++)u.lineTo(p[e][0],p[e][1]);u.strokeStyle=`#181818`,u.lineWidth=s*2.2,u.globalAlpha=.85,u.stroke(),u.restore()};for(let e=0;e<12;e++){let t=d()*256,n=d()*256,r=d()*Math.PI*2;p(t,n,r,10,1.5+d()*1.3),e%2==0&&p(t,n,r+(d()>.5?.95:-.95),6,1)}return{albedo:a,emissive:s,bump:l}}function r9(e,t,n,r,i){let[a,o]=g7(256),[s,c]=g7(256),l=_7(i),u=o.createLinearGradient(0,0,0,256);u.addColorStop(0,e),u.addColorStop(.5,t),u.addColorStop(1,e),o.fillStyle=u,o.fillRect(0,0,256,256),c.fillStyle=`#808080`,c.fillRect(0,0,256,256);for(let e=0;e<340;e++){let t=l()*256,i=.6+l()*1.4;o.fillStyle=e%2==0?n:r,o.globalAlpha=.06+l()*.14,o.fillRect(0,t,256,i),c.fillStyle=e%2==0?`#a8a8a8`:`#585858`,c.globalAlpha=.14+l()*.18,c.fillRect(0,t,256,i)}return o.globalAlpha=1,c.globalAlpha=1,{albedo:a,bump:s}}function i9(e,t,n,r,i){let[a,o]=g7(256),s=_7(i),c=o.createRadialGradient(115.2,102.4,16,128,128,217.6);c.addColorStop(0,e),c.addColorStop(1,t),o.fillStyle=c,o.fillRect(0,0,256,256);for(let e=0;e<36;e++){let t=s()*256,i=s()*256,a=18+s()*48,c=o.createRadialGradient(t,i,2,t,i,a);c.addColorStop(0,e%3==0?n:r),c.addColorStop(1,`rgba(0,0,0,0)`),o.globalAlpha=.24+s()*.22,o.fillStyle=c,o.beginPath(),o.arc(t,i,a,0,Math.PI*2),o.fill()}for(let e=0;e<9;e++){o.beginPath();let e=s()*256,t=s()*256;o.moveTo(e,t);for(let n=0;n<10;n++)e+=(s()-.5)*28,t+=(s()-.5)*28,o.lineTo(e,t);o.strokeStyle=n,o.lineWidth=.9,o.globalAlpha=.28,o.stroke()}return o.globalAlpha=1,a}function a9(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new nu;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=o9(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=o9(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function o9(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new ol(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var s9={r:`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DgAVAB8AFgAVACAAHwAQACAAFQAYACEAEAAXACIAGAAXACMAIgALACMAFwASACQACwAZACUAEgAcACYAFAAfACcAFgAiACgAGAAaACkAGQAaACoAKQAbACsALAAdAC0AHAAdAC4ALQAeAC8AMAAgADEAHwAgADIAMQAhADMANAAjADUAIgAjADYANQAkADcAOAApADkAOgApADsAOQAqADsAKQAtADwAPQAtAD4APAAuAD4ALQAxAD8AQAAxAEEAPwAyAEEAMQA1AEIAQwA1AEQAQgA2AEQANQAqAEUAOwAsAEYARQAsAEcARgAuAEgAPgAwAEkASAAwAEoASQAyAEsAQQA0AEwASwA0AE0ATAA2AE4ARAA4AE8ATgA4AFAATwBRAFIAUwA7AFQAOQBVAFYAVwA+AFgAPABZAFoAWwBBAFwAPwBdAF4AXwBEAGAAQgBTAGEAYgBUAGMAOQA7AGQAZQBFAGQAOwBXAGYAZwBYAGgAPAA+AGkAagBIAGkAPgBbAGsAbABcAG0APwBBAG4AbwBLAG4AQQBfAHAAcQBgAHIAQgBEAHMAdABOAHMARAB1AHYAUwB3AHgAVwBaAHkAWwB6AHsAXwBjAHwAdQBUAH0AYwBlAH4AVABlAH8AfgBkAH8AZQBkAIAAfwCBAIAAZACBAIIAgABoAIMAdwBYAIQAaABqAIUAWABqAIYAhQBpAIYAagBpAIcAhgCIAIcAaQCIAIkAhwBtAIoAWgBcAIsAbQBvAIwAXABvAI0AjABuAI0AbwBuAI4AjQCPAI4AbgCPAJAAjgByAJEAegBgAJIAcgB0AJMAYAB0AJQAkwBzAJQAdABzAJUAlACWAJUAcwCWAJcAlQCYAJkAdgCaAJsAeACcAJ0AeQCeAJ8AewCgAKEAogCjAKQAoACZAKUAdgB8AKYAmACAAKcAfwCCAKgAgACpAKoAggCpAKsArACtAK4AqwCvALAArQCbALEAeACDALIAmgCHALMAhgCJALQAhwC1ALYAiQC1ALcAuAC5ALoAtwC7ALwAuQCdAL0AeQCKAL4AnACOAL8AjQCQAMAAjgDBAMIAkADBAMMAxADFAMYAwwDHAMgAxQCfAMkAewCRAMoAngCVAMsAlACXAMwAlQDNAM4AlwDNAKIAzwCuAKwAqwC6ALgAtwDGAMQAwwChAM8AogClANAApAClANEA0ADSANMApgDUANUA0gDUANYA1QCnANYA1ACnANcA2ACoANcApwCsANkA2gCsAK4A2QCxANsAsACxANwA2wDdAN4AsgDfAOAA3QDfAOEA4ACzAOEA3wCzAOIA4wC0AOIAswC4AOQA5QC4ALoA5AC9AOYAvAC9AOcA5gDoAOkAvgDqAOsA6ADqAOwA6wC/AOwA6gC/AO0A7gDAAO0AvwDEAO8A8ADEAMYA7wDJAPEAyADJAPIA8QDzAPQAygD1APYA8wD1APcA9gDLAPcA9QDLAPgA+QDMAPgAywDPAPoA+wDPAKEA+gD8AP0A/gD/ANAA/AAAAQEB0wDWAAAB1QACAdoAAwEEAQUBBgEHAdsABAEIAQkB3gDhAAgB4AAKAeUACwEMAQ0BDgEPAeYADAEQAREB6QDsABAB6wASAfAAEwEUARUBFgEXAfEAFAEYARkB9AD3ABgB9gAaAfsAGwEcAR0B0AAeARwB0QAfASAB1gDaACEBAwHZACEB2gAiASEB2QAjASQB2wAlASMB3AAmAScB4QDlACgBCwHkACgB5QApASgB5AAqASsB5gAsASoB5wAtAS4B7ADwAC8BEwHvAC8B8AAwAS8B7wAxATIB8QAzATEB8gA0ATUB9wD7ADYBGwH6ADYB+wA3ATYB+gD8ADgB/QAdATkB/AAcAToBHQEcATsBOgEeATsBHAEBATwBHgE9AT4BPwEAAT4BPQFAAUEBHwEhAUIBAwEEAUMBBQEjAUQBJAFFAUYBRwEIAUYBRQFIAUkBJgEoAUoBCwEMAUsBDQErAUwBDAEqAU0BKwEqAU4BTQEsAU4BKgERAU8BLAFQAVEBUgEQAVEBUAFTAVQBLQEvAVUBEwEUAVYBFQExAVcBMgFYAVkBWgEYAVkBWAFbAVwBNAE2AV0BGwFeAVQBUwFCAV8BYAFhAWIBOAE7ATwBYwFkAWUBQQFmAWcBXwFHAWgBaQFqAWsBSgFsAW0BSwFOAU8BbgFvAXABcQFaAXIBcwF0AXUBXQF2AXcBeAF5AXoBewFjAXwBOgFkAWABZQFGAX0BfgFuAX8BTQFUAYABgQGCAYABXgFVAYMBggFZAYQBhQF3AYYBeAFKAWsBhwFdAXUBiAE/AYkBPAFBAYoBiwGMAY0BQwGOAY8BjAFEAZABjgF3AZEBkgFJAZMBkQGUAZMBSQGVAZYBagFSAZcBTwGYAZkBmgGbAZwBVgGdAZ4BmwFXAZ8BnQF6AaABoQFcAaIBoAGjAaIBXAGkAaUBdAGmAacBqAGPAakBjQGqAasBlgGsAa0BrgGeAa8BnAGwAbEBpQGTAYcBsgGiAYgBswGJAbQBtQG2AbcBiQG4AbkBugGLAbkBuAGKAbsBiwGPAbwBvQG+Ab8BwAGyAcEBwgGXAcMBxAHFAcYBlwHHAcgByQGaAcgBxwGZAcoBmgGeAcsBzAHNAc4BzwGzAdAB0QHSAbsBigHTAdQB1QHWAcoBmQHXAdgB2QG3AdoBtAG7AdsBuQG8Ab8B3AHdAd4BwQHGAd8BwwHKAeAByAHLAc4B4QHQAeIB0QHjAeIB0AHkAeUB5gHnAeUB6AHdAdQB3gHpAeoB6wHsAeoB7QHjAdgB4gG6AdsB2gHJAeAB3wHnAe4B5QHsAe8B6gHeAfAB8QHyAfMB9AHaAfUB8gHbAfUB2gH2AfcB+AH5AfoB+wHfAfwB+QHgAfwB3wH9Af4B/wHcAQAC7gHhAQEC7wHuAQIC5gHeAfgB8AHvAQMC6wEEAv8BBQIAAgIC7gEBAgMC7wEGAgcC9QEIAgkC/AEKAgkCCAIHAgsCDAINAg4CDwIQAhECEgIJAhMCFAIVAhYCFwIYAhkCGgIbAhwCBwIKAh0CCQIcAh4CBwIdAh8CCQIgAiECIgIbAiMCHAIkAiMCGwIRAhACJQIKAiYCHQInAiYCCgIZAhgCKAIOAg0CKQIlAioCEQIWAhUCKwIoAiwCGQItAi4CHgIvAjACMQIyAjMCNAIqAjUCMgI2AjcCHwI4AjkCOgIsAjsCIQIqAjwCNQIlAj0CKgIsAj4COwIoAj8CLAIuAkACQQJCAkMCRAI3AkUCRgJHAkgCSQJBAkoCLgJLAkwCTQI1Ak4CTwI8Ak4CNQJGAlACNwJRAlICUwI7AlQCVQI+AlQCOwJBAlYCSgJXAlgCRAJZAloCWwJLAlwCTAI8Al0CTgJGAl4CUAJfAmACSQJhAmICYwJRAmQCUgJlAmYCZwJoAmkCagJrAmgCagJsAm0CbgJKAmwCbgJvAnACSgJYAnECbwJXAnICcwJaAnQCdQJZAnYCWgJcAncCeAJ5AnoCewJdAnwCeQJ9An4CXQJ9An8CgAJQAoECggKDAoQCUAJgAoUCgwJiAoYChwJhAogCYgKJAooCZQKGAosCjAKHAoYCjAJyAo0CcwKOAo8CkAKRAoACfwKSApMClAKVApYClwKYAokCZwKZApoCbAKbApwCnQKdApwCgQKeAp8CoAKhAqICowKkAqUCpgKnAqgCpAJ6AqgCpwKpAqoCqwKbAqwCqQKtAq4CrwJoAq4CrQJkAogCYQKZArACngKxArICswK0ArICsQK1ArYCtwK4ArkCugK7ArwCvQK+Ar8CwALBAsICwwLEArYCxQK5AsYCxwK9ArwCyALJAsoCywLMAr8CyQLNAs4CzwLQArYCzgLRAsYC0gK4AsgCuQLPAsMCwgK8AsoCyALPAs4CwwK5Ar8CxgLIAr8CuQLDAs4CvwK2AtICzgLTAtQC1QIAAAIABwADAAEACgAEAAUADAAAAAcABQACAA8ABgACAAgADwADAAoACAABAAQACQAEAAwACQAFAAcADQAGAA8ADgAIAAoAEAAJAAwACwALAAUAEQAFAA0AEQANAAYAEwAGAA4AEwAOAAgAFQAIABAAFQAQAAkAFwAJAAsAFwANABsAGgAOAB4AHQAQACEAIAALACQAIwASACUAJAAUACYAGwAWACcAHgAYACgAIQAkACUANwAlABkAOgAZACkAOgAuAB0AHgAuAB4AMAAbACYAKwAmABwAPQAcAC0APQAyACAAIQAyACEANAAeACcALwAnAB8AQAAfADEAQAA2ACMAJAA2ACQAOAAhACgAMwAoACIAQwAiADUAQwB1AFIAOQB1ADkAYwA3AGIAUAA3ACUAYgAlAFEAYgAlADoAUQAsACsARwArAGcARwArACYAZwAmAFUAZwAmAD0AVQAwAC8ASgAvAGwASgAvACcAbAAnAFkAbAAnAEAAWQA0ADMATQAzAHEATQAzACgAcQAoAF0AcQAoAEMAXQA4ADcAUABRADoAUgA6ADkAUgAqACwARQBVAD0AVgA9ADwAVgAuADAASABZAEAAWgBAAD8AWgAyADQASwBdAEMAXgBDAEIAXgA2ADgATgBiAFEAUwBnAFUAVwBsAFkAWwBxAF0AXwBSAHUAUwB3AFYAPAB3ADwAaABUADsAZQBFAIEAZABFAEYAgQBHANYCRgBHAGcA1gJnAGYA1gJWAHcAVwB6AF4AQgB6AEIAcgBYAD4AagBIAIgAaQBIAEkAiABKANcCSQBKAGwA1wJsAGsA1wIqABoAGwAqABsALAA/AG0AWgBcAEEAbwBLAI8AbgBLAEwAjwBNANgCTABNAHEA2AJxAHAA2AJeAHoAXwClAKQAowClAKMAdgBgAEQAdABOAJYAcwBOAE8AlgBQANkCTwBQAGIA2QJiAGEA2QJGAKkAgQBGANYCqQBJALUAiABJANcCtQBMAMEAjwBMANgCwQBPAM0AlgBPANkCzQBhAKAAogBhAFMAoABTAKMAoABTAHYAowB1AJgAdgB1AHwAmABjAH0AfABUAH4AfQCBAKkAggDWAqsAqQDWAmYAqwBmAK0AqwBmAFcArQBXAK8ArQBXAHgArwB3AJoAeAB3AIMAmgBoAIQAgwBYAIUAhACIALUAiQDXArcAtQDXAmsAtwBrALkAtwBrAFsAuQBbALsAuQBbAHkAuwBaAJwAeQBaAIoAnABtAIsAigBcAIwAiwCPAMEAkADYAsMAwQDYAnAAwwBwAMUAwwBwAF8AxQBfAMcAxQBfAHsAxwB6AJ4AewB6AJEAngByAJIAkQBgAJMAkgCWAM0AlwDZAqIAzQDZAmEAogDUANIAfQDUAH0AfgCZAJgApgB9ANIAfACxALAArwCxAK8AeAB/AKcAfgCAAKgApwDfAN0AhADfAIQAhQCbAJoAsgCEAN0AgwC9ALwAuwC9ALsAeQCGALMAhQCHALQAswDqAOgAiwDqAIsAjACdAJwAvgCLAOgAigDJAMgAxwDJAMcAewCNAL8AjACOAMAAvwD1APMAkgD1AJIAkwCfAJ4AygCSAPMAkQD+AKEApAD+AKQA/wCUAMsAkwCVAMwAywChAKAApACmAHwA0gDUAH4ApwCoAIIAqgCqAKkArACuAK0AsACyAIMA3QDfAIUAswC0AIkAtgC2ALUAuAC6ALkAvAC+AIoA6ADqAIwAvwDAAJAAwgDCAMEAxADGAMUAyADKAJEA8wD1AJMAywDMAJcAzgDOAM0AzwAGAa4AsAAGAbAABwGkANAA/wClAJkA0QCZANoC0QCZAKYA2gKmANMA2gLSANUA0wCnANgA1gCoAAIB1wCoAKoAAgGqANoAAgGqAKwA2gAOAboAvAAOAbwADwGwANsABwGxAJsA3ACbANsC3ACbALIA2wKyAN4A2wLdAOAA3gCzAOMA4QC0AAoB4gC0ALYACgG2AOUACgG2ALgA5QAWAcYAyAAWAcgAFwG8AOYADwG9AJ0A5wCdANwC5wCdAL4A3AK+AOkA3ALoAOsA6QC/AO4A7ADAABIB7QDAAMIAEgHCAPAAEgHCAMQA8AAeAdoC0wAeAdMAAQHIAPEAFwHJAJ8A8gCfAN0C8gCfAMoA3QLKAPQA3QLzAPYA9ADLAPkA9wDMABoB+ADMAM4AGgHOAPsAGgHOAM8A+wDZAK4ABgHkALoADgHvAMYAFgH6AKEA/gD/APwA/gDVAAAB0wDXAAIBQAECAQMBQAEHAQQBBgHgAAgB3gDiAAoBSAEKAQsBSAEPAQwBDgHrABAB6QDtABIBUwESARMBUwEXARQBFgH2ABgB9AD4ABoBWwEaARsBWwHaAh4B0QBAAR8B2ABAAdgA1wDWANgAHwEiAdkABgEiAQYBBQElAdsC3gAlAd4ACQHbAiUB3ABIASYB4wBIAeMA4gDhAOMAJgEpAeQADgEpAQ4BDQEsAdwC6QAsAekAEQHcAiwB5wBTAS0B7gBTAe4A7QDsAO4ALQEwAe8AFgEwARYBFQEzAd0C9AAzAfQAGQHdAjMB8gBbATQB+QBbAfkA+AD3APkANAE3AfoA/gA3Af4A/QDeAiABHwHeAh8B3wLQANEAHAHbANwAIwHmAOcAKgHxAPIAMQH8ANAAHQEBAQABPQHWACABAAEEAdsAJAEJAQgBRQHhACcBCAEMAeYAKwERARABUAHsAC4BEAEUAfEAMgEZARgBWAH3ADUBGAH9ADgBpAH8ADkBOAEdAToBOQEeATwBOwEBAT8BPAEBAT0BPwEAAd4CPgEAASAB3gJmAV8BIgFmASIBBQEfAUEB3wJAAQMBZAEDAUIBZAEhAV8BQgEhASIBXwGMAQQBJAGMASQBjgEFAUMBZgEEAYwBQwFEASMBJQFEASUB4AIkAUQBjgHgAiUBCQHgAgkBRwF2AScBJgF2ASYBdwEJAUUBRwEIAXYBRgEIAScBdgGVAWoBKQGVASkBDQEmAUkBdwFIAQsBlAELAUoBlAEoAWoBSgEoASkBagHhAi4BLQHhAi0B4gINAUsBlQEMAUwBSwErAU0BTAEsAU8BTgERAVIBTwERAVABUgEQAeECUQEQAS4B4QJxAVUBLwFxAS8BMAEtAVQB4gJTARMBXgETAVUBXgFvAXEBMAFvATABFQGbARQBMgGbATIBnQEVAVYBbwEUAZsBVgFXATEBMwFXATMB4wIyAVcBnQHjAjMBGQHjAhkBWgF5ATUBNAF5ATQBegEZAVgBWgEYAXkBWQEYATUBeQGkAXQBNwGkATcB/QA0AVwBegFbARsBowEbAV0BowE2AXQBXQE2ATcBdAFhATkBOgFhAToB5AJAAWQBQQFIAZQBSQFbAaMBXAHiAlQBmAE4ATkBYQFsAUwBTQFsAU0B5QJLAUwBbAHmAqQBOAHmAjgBYgFeAYABVAFVAYIBXgHnApUBSwHnAksBbQE7AWMBOgFfAWcB6ALgAkcBaQHpAj4B3gLpAt4C6gJOAW4BTQFUAYEBmAFVAXEBgwFxAXABgwHjAloBcwF2AXgBfQF5AXsBhAHkAjoBfAFkAUIBYAFgAV8B6AJHAX4BaAFHAUYBfgFGAXYBfQHlAk0BfwFaAYUBcgFaAVkBhQFZAXkBhAFBAWUB6wKYAYEB7AJ7AXoB7QJjAbUB7gJjATwBtQE8AYkBtQE/Ae8CiQE/AT4B7wI+AekC7wK4AeoC3gK4Ad4C3wLwAvECZwHwAmcBZgHfAosBuAHfAkEBiwHrAooBQQGNAfACZgGNAWYBQwGQAUQB4AKQAeACwAGMAY8BjQGOAZABjwHAAeACaQHAAWkBvgGTAZQBSgGTAUoBhwF3AZIBhgF3AUkBkQGWAZUB5wKWAecCqgFqAZYBawHyAlEB4QLyAuEC8wJuAcQB9AJuAU8BxAFPAZcBxAFSAfUClwFSAVEB9QJRAfIC9QLHAfMC4QLHAeEC4gL2AvcCcAH2AnABbwHiApoBxwHiApgBmgHsApkBmAGcAfYCbwGcAW8BVgGfAVcB4wKfAeMCzwGbAZ4BnAGdAZ8BngHPAeMCcwHPAXMBzQGiAaMBXQGiAV0BiAF6AaEB7QJ6AVwBoAGlAaQB5gKlAeYCsAF0AaUBdQGrAdUBawGrAWsBlgH4AvkC+gKNAakB8AKTAbIBkQFrAdUBhwGxAdkBdQGxAXUBpQH7AvwC/QKcAa8B9gKiAbMBoAF1AdkBiAH+Av8C8QL+AvEC8ALuArUBAAO1AbQBAAOJAbcBtAG2AboBtwG2AbgBugGLAbsBuQH+AvACqQH+AqkB6AG/AbwBkAG/AZABwAGpAb0B6AGpAY8BvQGPAZABvAEBA5IBkQEBA5EBwgG+AQIDvwHBAbIBhwHBAYcB3QGRAbIBwgHdAYcB1QHdAdUB1AHTAasBqgHTAaoBAwOrAdMB1QEEAwUD9wIEA/cC9gL0AsQBBgPEAcMBBgOXAcYBwwHFAckBxgHFAccByQGaAcoByAEEA/YCrwEEA68B7QHOAcsBnwHOAZ8BzwGvAcwB7QGvAZ4BzAGeAZ8BywEHA6EBoAEHA6AB0QHNAQgDzgHQAbMBiAHQAYgB4wGgAbMB0QHjAYgB2QHjAdkB2AHXAbEBsAHXAbABCQOxAdcB2QHyAfQBAAPyAQADtAHnAb0BvAHnAbwB3AG0AdoB8gG3AboB2gG5AdsBugHoAb0B5wH2AdMBAwP2AQMD9wHBAd4BwgHTAfYB1AH5AfsBBgP5AQYDwwHsAcwBywHsAcsB4QHDAd8B+QHGAckB3wHIAeAByQHtAcwB7AEEAgcD0QEEAtEB4gH9AdcBCQP9AQkD/gHXAf0B2AEKA/ABCwMKAwsDEgK7AQwD2wG7AQ0DDAO/AQ4DDwPKARAD4AHKAREDEAPOARIDEwO/AQ8D3AHxAcIB3gHUAfgB3gHOARMD4QHYAf8B4gHmAeUB7gHUAfYB+AHrAeoB7wHYAf0B/wHuAecB3AHvAewB4QHiAf8BBALbAQwD9QHgARAD/AHcAQ8DAAL4AfcBCwPhARMDAQL/Af4BFAPzAfIB9QEMAwYC9QH6AfkB/AEQAwgC/AH4AQsD8AH/ARQDBQIVAwACDwMWAwECEwPzAfUBDAL6AfwBFAL1AQcCDAIOAhcDAgIOAgICDwL8AQkCFAIAAhUDDwIBAhYDFwIFAhQDGgIAAg8CAgIBAhcCAwIHAgYCGwIVAw0CDwIWAxUCFwIgAgUCGgILAxACEgIUAxgCGgIWAhgDAwIWAgMCFwIKAxICNAIZAwsCHgIZAx4CLgILAgcCHgIvAg4CMAI0AhICMgISAhECMgITAgkCHwI4AhYCOQIgAhoCIQIaAhkCIQIOAikCMAIWAisCOQIyAhECKgIhAhkCLAIlAhACGgMoAhgCGwNNAikCDQJNAg0CHAMtAh0DLgItAh4DHQMtAkICHgMwAh8DIAMwAikCHwMhAxMCHwIhAx8CNwIyAjUCMwJTAisCFQJTAhUCIgM2AiMDNwI2AiQDIwM2AkcCJAM5AiUDJgM5AisCJQNKAm4CGQNKAhkDLgIhAlUCJwMhAjsCVQIxAjACIAM6AjkCJgMfAykCTQIqAj0CPAIlAhoDPQIlAysCUwIsAj8CPgIoAhsDPwJCAkQCHgMcA0sCTQJHAkkCJAMiA1ECUwJBAkACHgNBAh4DRAIoAzECIAMoAyADdQJEAkMCVwJQAoICIQNQAiEDNwIgA1sCdQIgAx8DWwIfA0wCWwIfA00CTAJPAk4CewIaAykDPQJGAkUCJANGAiQDSQKMAjoCJgOMAiYDhwJJAkgCXwIqAycDVQIqA1UCVAImA2MChwImAyUDYwIlA1ICYwIlA1MCUgJ9Al0CPAJ9AjwCPQIbA2YCPwJMAlkCWwJjAmIChwJSAmECYwJBAkQCVgJEAlgCVgJ1AlsCWgJMAlwCWQJOAnkCewJOAl0CeQJrAlQCPgJrAj4CKwM9AikDfQJGAkkCXgJJAmACXgJSAmQCYQJUAmsCKgNlAisDPgJlAj4CPwIsA2sCKwMsAysDLQM/AmYCZQJcAksCdwJ9AikDfwKJAmUCZwJKAnACbAJvAnECcAJXAnMCWAJ1Ao4CKAN1AnQCjgJaAnYCdAJcAnYCWQJcAngCdgJ7AnoCLgNdAn4CfAJ9AoACfgKCAoECnAJQAoQCgQKDAoUChAJiAogCLwMtAysDZQItA2UCigJ4AjADpgJ4AqYCpQIoA44CkAJfApQCYAKUAl8CkgJRApUCZAKVAlEClgJsApoCbQIwA3gCdwJ6AqcCLgOGAjEDiwJoAq0CaQKJApgCoAIyA3MCjQKjAjIDjQIzA6ECjwKOAjMDjwKqAoACkQKrAqoCkQI0A5QCkwKzAjQDkwK0ArECMQOGArQCMQOaApkCngKhAjMDogKvAjUDNgNYAnMCcQJ5AnwCegJgApQChQJiAi8DhgJkApUCiAJrAiwDaAKgAp8CiQKeArACnwKjAqICMgOVApcCNgOVAjYDNQOkAqgCpQKpAqwCqgKbAp0CrAKzArICNAM3AzgDOQM3AzkDOgOvAq4CNQM7A88CPAM9A8YCPgO+Aj8DvwLCAkADzwJAAzwDzwLQArcCtgJBA8UCtgJCA9EC0gLRAkMDxgJDAz4DxgJEA70CyALJAr8CygI/A8MCvwLEAtICtgLEAkUD0gLKAr8CyALSAsYCvwLSAr8CzgJGA0cDSANGA0gDSQNKA0sDTANKA0wDTQPVAtQCTgNPA1ADUQNRA1IDUwNTA9UCTgNUA08DUQNTA04DVANUA1EDUwNVA1YDVwNXA1gDWQNZA1oDWwNcA1UDVwNZA1sDXANcA1cDWQNMA0sDXQNdA14DXwNfA2ADYQNhA2IDYwNjA0wDXQNdA18DYQNdA2EDYwNkA2UDZgNmA2cDaANoA2kDagNqA2sDbANsA20DZANkA2YDaANoA2oDbANoA2wDZANIA0cDbgNuA28DcANwA3EDcgNyA3MDdAN0A0gDbgNuA3ADcgNuA3IDdAN1A3YDdwN3A3gDeQN5A3oDewN7A3wDfQN9A34DdQN1A3cDeQN5A3sDfQN5A30DdQN/A4ADgQN/A4EDggODA4QDhQODA4UDhgOHA4gDiQOHA4kDigOLA4wDjQOLA40DjgOPA5ADkQORA5IDkwOTA5QDlQOWA48DkQOTA5UDlgORA5MDlgOXA5gDmQOZA5oDmwOZA5sDnAOdA5cDmQOZA5wDnQOeA58DoAOgA6EDogOiA6MDpAOkA4sDjgOOA54DoAOgA6IDpAOgA6QDjgOlA6YDpwOnA6gDqQOpA6oDqwOrA6wDrQOtA6UDpwOnA6kDqwOnA6sDrQOuA68DsAOwA7EDsgOyA7MDtAO0A4MDhgOGA64DsAOwA7IDtAOwA7QDhgO1A7YDtwO3A7gDuQO5A7oDuwO7A7wDvQO9A7UDtwO3A7kDuwO3A7sDvQO+A78DwAO+A8ADwQPCA8MDxAPDA8IDxQPGA8cDyAPGA8gDyQPKA8sDzAPKA80DywPOA88D0APQA9ED0gPSA9MD1APVA84D0APSA9QD1QPQA9ID1QPWA9cD2APYA9kD2gPaA9sD3APdA9YD2APaA9wD3QPYA9oD3QPeA98D4APgA+ED4gPiA+MD5APkA+UD5gPmA94D4APgA+ID5APgA+QD5gPnA+gD6QPpA+oD6wPrA+wD7QPtA+4D7wPvA+cD6QPpA+sD7QPpA+0D7wPwA/ED8gPyA/MD9AP0A/UD9gP2A/cD+AP4A/AD8gPyA/QD9gPyA/YD+AP5A/oD+wP7A/wD/QP9A/4D/wP/AwAEAQQBBPkD+wP7A/0D/wP7A/8DAQT/iAL/iP4CiAECiP79iAD/iAEBiAEBiAQBiP//iP//iPwDiAH9iAABiP39iP8DiAD/iAMDiP4JiP/+iP3/iPf9iAL3iAECiAMBiAkMifgIifUDifL4ifT1ifjyif30iQj4iQv9iQ4IiQwLiQgOiQMai/v7i+bmiwUFixoVjOsQjeIAjOMLjt7rjOvijfDjjADejvXrjBXwjR4AjB31jiIVjBUejRAdjAAijgstlt0fje8jl9PdltPvjeHTl93TliPgjhHdly0jli0RjR8tlyMenMUSoLoGlsjFnOK6oO7IlvrinDvuoEb6ljg7nB5GoBI4lgYxlPA6m+RPqO47qcfwlM/km8buqLHHqcXPlBC7pCOxqBLFqTkQlDEcmzoSqE85qTtYr/s7l/xHrs0urbc4r7z7r6j8l8XNrrm3rdK8r8iorwXFlwS5rjPSrUnIr0QFr1gElzszrkdJrS5ErzhOrthgwN7YrrLewKCgwCIork4iwGBYxsZQx7tIyLI9xqoxxqMfrq4kyZzGxqi7x7CyyLiqxsOjxs+uruGcydyoxTmwx0W4yE7DxlbPxl3hrlLcyWQ6xlhFx1BOyEhWxj1dxjFSrh9kySRdx85kzdTOx6PUzZykxTGczSwyx10szWRpx/VtzgFpxgRnx+lrzu1ozt9fzso/zqcxzp8UwpskzpkExpcSzpT1x5cBzpPpx5ntzpXfzpjKzqGnzsGfzs+bwuyZztyXxvyUzu6XxwuTzv+ZxxeVzhOYziGhzjbBzlnPzmHswmXczmf8xmnuzmwLx2n/zm0Xx2cTzmshzmg2zl9Zzj9hzjFlwhRnziRszhJu2uNq2ddWzr1d1cFLzrFT07ZK2qo306BB1qQR2JAe2pLj2pLX2Za9zqrB1aOxzrW2062q2rag08mk1r+Q2O+S2uKS2h2W2SmqzkOj1T+1zk+t00q22lbJ02C/1lzv2HDi2m4d2m4p2WpDzlY/1V1PzktK01NW2kpg0zdc1kFw2BFu2h527PJ37gFw1ABu0/FX7LBj7b8r1Jkp7pHy7YoB7okA1JDx05Kw7KnA7Z2Z1NWR7teK7A6J7v+Q1ACS0w+p7FCd7UHV1GfX7m8O7XYA7ncA1HAP025Q7FdA7WNn1Ctv7ilv8tZ09ONq7spC755O9KYa84wN74rW8pHj9IzK7pae776l9LKM8+aK7/OR8iqM9B2W7ja+72Ky9Frm83Tz73Yq8m8d9HQ27mpi70Jb9E508xp27w14/fh2/etz/t1u/dBp/sVe8rdb/rFi/rs265c9/pkj/o33/ojW/pC38qKx/qW9/ZyX68qY/sWN/t2I/QiK/RWN/iOS/TCX/jui8kml/k+e/kXK62nI/Wrk/nUJ/ngq/nBJ8l5P/ltD/WRp6zZo/jtz/iPV/XAS/okkAY53AO54APptAM4x/pI2AZUE/ogLAYi/AZvFAZiJ/e2RJeeJABKIAAaTADL9/nj1AXjx/XdBAWU7AWh3/RNvJRmn/bCe/ruiAbVZ/VBi/kVeAUtxANerAay2AaKPACnVAHDJAGviAHTsAHZVAVRKAV6fAbmPEttxEiVjE789E5tEFJ/t/or4LJHj/ozlFI3XE5GcE8CfFLyZJ9CS/tCI/vuOJPadE0HAAGbDE2a8FGET/nYILG8d/nQbFHMpE29kEkBhE0RnJzBu/jB4/gVyJAoLd/kLd/kLd/nvJ5CJEfyTMvX1dwf1dwf1dwcRJ3B3EQRtMgugNtFgNi9XQc1pFstVJ7RTO8FME6U+QrFATr4zR67hRKLpQJ3HE5jbUa/LFJajQdmwTNGpQTOXFjWrJ0ytOz+0E1vCQk/ATkLNR1IfRF4XQGM5E2glUVE1FGpeQCdWQjQ4J56bQfaqUu2WNOnIJ2JlQQpWUhNqNBcpbN4dbtnzbtKmSeLWbuzXbCLjbicNbi43ZxxZSh4HZ8MAcdcEctr2ZsL5RZ75Zz0AcSn8ciYKZj4HRWL/duoBdhb1d/jpde8nb+kJePwwa+gGePrObf7Obf/odfnZbxf3eATQaxj6eAYybQIybQEZdQf+ePsCeAUBeAH/eP8mbxkDeAIBeP76eAX/eAIGePsKd/TacBf9eAIQcCkFdhMBeAYddAUcdQYHeAImcOkDeP7wcNf7du3/ePrjdPvjdPn3eP32dwz0dwwMd/TPaR4xaeLzd/rPaufldPLdbSTvdBlYUQsjbdwRdOeoUfUYXkdYTB3oXrmoTOPBVzenODsCVlQFW08AO2kzaRxIVygncBVoKyk/V8lZN8X+Vqz7W7EAO5eYK9dqLCNsLhqVKNqSKeaoD1CpLUa4GV28GWC3MVJYD7BXLbpIGaNEGaBJMa6cDUEuCW4jKGsoL2dmJDNlFz1kDb/QC5PdJ5TYMJmcKMyiLcWrFFK7DWG4Gl0eFHIWG3MPJnEsEW5vFSlVFa5FDZ9IGqPiFI3wHY3uIo7UF5OLDOuKCu6IAPWaAcCgALiXAMWWHtGZAD6VADeYCzypAFKhAEqsAFXAAGW5AGENAHcFDHcgAHQ2AGs1AWtmJTRmAUBmED1uADB2CRV0ACB4AAp3AQ5nAcNoC8VXAK5fALZUAKsAAYj9DIngAIyIAPqKAOkIAIgCC4nBAGb9AXj1AHj3AHh4AAJAAJs/AJpHAJ/LAZW0AKPGAJeIAP+SADCTADNvANJrAMpvAdKMACCJAA2JAAvk/3XbAXLP/25YAFJKAV5IAGBiAEZbAU51AOR4Afd3APR0AOKf/7qlAbKr/6uMACAc/4soAY8w/5IUAYoAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeADvTqb1cdj3b9MIraqqrfj4rVZWrQhk1c3N1Zyc1TMz1WRR/qhI/qDK/pWv/li5/mE2/mt0AOCMACB4AQKIAf4VAYpZAa9SAak7AZfFAWhhAUdsEc9eAbYDEokJE4qnAVGuAVeUETGiAUr9Enf3E3YMd/IMd/IMd/L0dw70dw70dw4BIo0JJY5bQdSjJ7/JJZyZPv3/InP3JXKlQSxSQzg3JWRnPgMFeAL8eAAVcd0hZcjiZ8vtct/rcSPfZTgeZzUTciEDeAD/eAEBeP8BeAr/ePamPDRfSA2hSPMqM2TCWDWxI1MZKW4CL25aPMzWN54+WMtPI63nKZL+L5KdHsP+DHd2CRKcGsORHdyTAM2OANtgAEjxAIk7AGkKAIjIAWruAXc5AZa2AaK7AJ4TTFsTTFsTTFsTTFsAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAUSl0YJXAYKW4USl3sSqPoJZDoKZLsSqP7du0AeAEAeAEAeAEAeAEAeAEAeAEAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeADnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIvnAIsZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHUZAHVZSx1ZSx1ZSx1ZSx1rKSNaSh1aSh1tJSOnSuOnSuOnSuOnSuOVKd2mSuOmSuOTJd0AeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeACOANuOANuOANuOANuOANuOANuOANuOANuOANuOANuOANuOANuOANuOANuOANuOANtyACVyACVyACVyACVyACVyACVyACVyACVyACVyACVyACVyACVyACVyACVyACVyACVFTMJFTMJFTMJFTMJET8Q8Wck7WcpETsO7TD67TD67TD67TD68TzzEWTfFWTa8Tj0AeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeAAAeACnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFCnAFBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALBZALA=`,b:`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XABTAGMAcQBlAHgAYgBUAGkAcwBrAHkAaABVAFcAdQBbAHoAbgBhAHsAcABnAHwAcgBtAH0AdABXAH4AfwB2AIAAVgCBAIIAgwBaAIQAWwBvAIUAWgBdAIYAbwBdAIcAhgB3AIgAXACJAIoAiwBgAIwAYQBxAI0AYABjAI4AcQBjAI8AjgB4AJAAYgCRAJIAkwBmAJQAZwBzAJUAZgBpAJYAcwBpAJcAlgB5AJgAaACZAJoAmwBsAJwAbQB1AJ0AbABXAH8AdQCDAIIAngCfAKAAegBvAIYAoQCLAIoAogCjAKQAewBxAI4ApQCTAJIApgCnAKgAfABzAJYAqQCbAJoAqgCrAKwAfQB1AH8ArQB+AK4AfwCgAK8AegCHALAAhgCkALEAewCPALIAjgCoALMAfACXALQAlgCsALUAfQB+AIAAtgCHAIgAtwCPAJAAuACXAJgAuQCCALoAuwCKALwAvQCSAL4AvwCaAMAAwQCgAJ8AwgCkAKMAwwCoAKcAxACsAKsAxQC7AMYAngCvAMIAxwCfAMgAwgCFAMkAygCwAMsAoQC9AMwAogCxAMMAzQCjAM4AwwCNAM8A0ACyANEApQC/ANIApgCzAMQA0wCnANQAxACVANUA1gC0ANcAqQDBANgAqgC1AMUA2QCrANoAxQCdANsA3ACuAN0ArQC2AN4ArgC7AN8AxgC7AOAA4QDHAOAAugDCAMgA4gC3AOMAsAC9AOQAzAC9AOUA5gDNAOUAvADDAM4A5wC4AOgAsgC/AOkA0gC/AOoA6wDTAOoAvgDEANQA7AC5AO0AtADBAO4A2ADBAO8A8ADZAO8AwADFANoA8QDGAN8A8gDLAOMA8wDMAOQA9ADRAOgA9QDSAOkA9gDXAO0A9wDYAO4A+ADdAN4A+QDyAPoAtgDiAPsAwgD8AP0AygD0AP4AtwDnAP8AwwAAAQEB0AD2AAIBuADsAAMBxAAEAQUB1gD4AAYBuQDxAAcBxQAIAQkB3AD6APkA3gDCAPsAxwD9AAoByADLAPMACwH+APMA4wDDAP8AzQABAQwBzgDRAPUADQECAfUA6ADEAAMB0wAFAQ4B1ADXAPcADwEGAfcA7QDFAAcB2QAJARAB2gDdAPkAEQHyABIB+gDhAOAAEwH7ABQBxwD8ABUB/QD8AAsBFQH0ABYB/gDmAOUAFwH/ABgBzQAAARkBAQEAAQ0BGQH2ABoBAgHrAOoAGwEDARwB0wAEAR0BBQEEAQ8BHQH4AB4BBgHwAO8AHwEHASAB2QAIASEBCQEIAREBIQHfACIB8gAUASMB4ADiACQB+wDkACUB9AAYASYB5QDnACcB/wDpACgB9gAcASkB6gDsACoBAwHuACsB+AAgASwB7wDxAC0BBwESAS4B+gATASIB3wAKAS8B4gD9ABUBMAHzADEBCwEWATIB/gAXASUB5AAMATMB5wABARkBNAH1ADUBDQEaATYBAgEbASgB6QAOATcB7AAFAR0BOAH3ADkBDwEeAToBBgEfASsB7gAQATsB8QAJASEBPAH5AD0BEQEwAS8BCgELAT4BFQExAT4BCwE0ATMBDAENAT8BGQE1AT8BDQE4ATcBDgEPAUABHQE5AUABDwE8ATsBEAERAUEBIQE9AUEBEQEkAUIBFAEvAUMBJAEnAUQBGAEzAUUBJwEqAUYBHAE3AUcBKgEtAUgBIAE7AUkBLQEiAUoBEgFLAUwBEwElAU0BFgFOAU8BFwEoAVABGgFRAVIBGwErAVMBHgFUAVUBHwFKAVYBLgEwAVcBLwEwAT4BVwFNAVgBMgE0AVkBMwE0AT8BWQFQAVoBNgE4AVsBNwE4AUABWwFTAVwBOgE8AV0BOwE8AUEBXQFeAV8BSgFLAWABYQFiAWMBTQFOAWQBZQFmAWcBUAFRAWgBaQFqAWsBUwFUAWwBbQFMAWEBbgFCAUMBbwFwAXEBPgFPAWUBcgFEAUUBcwF0AXUBPwFSAWkBdgFGAUcBdwF4AXkBQAFVAW0BegFIAUkBewF8AX0BQQFWAX4BfAFfAX8BgAFaAYEBdAFnAYIBgwFcAYQBeAGAAX8BVgFuAV8BXgFgAYUBYQFxAYYBhwGIAYkBWAFyAWMBYgFkAYoBZQGDAYIBWgF2AWcBZgFoAYsBaQGMAYQBXAF6AWsBagFsAY0BbQFuAWEBjgFvAYUBYAGPAZABkQFXAYcBkAFwAYkBcQETABgACQATAAkACwByAWUBkgFzAYoBZAGTAZQBlQFZAZYBlAF2AWkBlwF3AYsBaAGYAZkBmgFbAZsBmQF7AY0BbAGcAZ0BngFdAZ8BnQFhAYUBoAFlAYoBoQFpAYsBogGjAaQBeQFtAY0BpQF/AaYBfgF/AacBpgGoAacBfwGRAZABqQGGAaoBhwGrAawBiAGVAZQBrQGuAa8BlgF1AbABrgGCAbEBgQGCAbIBsQGzAbIBggGaAZkBtAGkAbUBmwFrAbYBtwGlAbYBegGeAZ0BuAG5AboBnwF9AbsBuQGFAbwBvQG+Ab8BhgGJAcABcQGKAcEBwgGLAcMBxAG3AcUBhAGNAcYBxwGJAawByAGuAckBrwGkAcoBtQHLAcoBpAHMAc0BowG5Ac4BugGmAc8BuwG9AdABoAGpAdEBvAGqAdIBkAGqAdMB0gHCAdQBoQGtAdUBwQHJAdYBlAGuAbAB1wGxAdgBsAHEAdkBogG0AdoBwwHKAdsBmQHHAdwBpQG4Ad0BxgHOAd4BnQG5AbsB3wGmAacB4AGoAeEB4gGrAeMB5AHYAdcBsAGxAbIB2AGzAeUB5gHGAd0BxwHPAd8BuwHiAecBpwHoAeIB4QG9AdEB6QHqAcAByAHCAdUB6wHEAdoB7AHRAe0B7gHkAe8ByAHUAfAB8QHVAdYB8gHYAfMB1wHmAfQBsgHZAfUB9gHaAdsB9wHcAfgB+QHdAfoBxwHpAfsB0AHtAdIB/AHSAdMB/AHrAf0B1AHJAf4B/wH0AfMB2AHsAQAC2QHKAQECAgL6AQMC3AEEAgUCzgHPAQYC3wHiAQcC5wHuAQgC6QH8AQkC7QEKAgsC5AH/AQwC1gENAg4C5gECAg8C2wEQAhECEgITAhQC3gEVAhYCzwEHAhUC5wEXAgcC4gHwAf0BGALrARkC/QHrAfIBGQL1AQACGgLsARsCAALsAfcBGwIRAhwCAQL4AR0CHgIKAhgCHwINAhoCIAIDAh0C+AEUAiEC+gEVAgcCFgL7ASICFwL/ASMCJAIlAiYC8wECAicCKAIUAhMCKQIXAioCBwIiAioCFwL7AQgCKwLuAQkCKwIsAi0CLgIfAi8CCwIZAjAC/QH/ASQCDAIgAjECDgIbAjICAAICAigCDwIQAjMCNAIzAhACNQIhAjYCAwIFAjcCOAIWAjkCOgIHAjkCFgIHAioCOQIuAjsCPAIuAi0COwIfAj0CLwIYAj4CHwIYAjACPgI/AkACQQIkAkICPwJDAkQCIwIgAkUCMQIaAkYCIAIaAjICRgJHAkgCSQIoAkoCRwJLAkwCJwI2AiECTQIhAikCTQIiAisCTgI8AjsCTwIsAlACUQImAlICUwJUAjQCVQIpAjgCTQI3AjoCVgIqAk4CVwIvAlgCWQJEAloCJAIxAlsCJQJMAlwCKAIzAl0CNAI1Al0CMwJeAl8CNQJNAjgCYAI4AlYCYAJWAjoCYQJiAmMCZAJPAmICZAIwAmUCPgIwAmYCZQIyAmcCRgIyAmgCZwI1Al8CXQJeAmkCXwJqAmsCbAJtAm4CbwJwAnECbQJPAjsCcgJRAnMCOwJRAnQCcwJQAlgCdQI9AnYCWAJlAmYCdwJTAngCWgJTAnkCeAJSAlsCegJFAnsCWwJnAmgCfAJVAn0CXAJVAn4CfQJ/Al0CgAJfAmkCXQJqAoECggKDAoQCgQJzAnICOwJ1AnQCUQJ2AnUCWAJ4AoUCWgJ6AnkCUwJ7AnoCWwJ9AoYCXAKAAn4CVQKHAoACXQKDAogCiQJxAooCiwKMAooCcQKNAo4CdgKNAo8CjgJ3Ao8CjQKQApECewKQApICkQJ8ApICkAJpApMChwKCApQCawJxAosCbgJ2Ao4CdQJ7ApECegKHApMCgAKVAooCjAKWApcCmAJyApcClgKZAo8CdwKaApsCnAKFApsCmgKdApICfAKeAp8CoAKGAp8CngKhAqICaQKCAqMClAKEAqMCggKLAqQCpQJ0AqYCcwKOAqcCdQJ5AqgCeAKRAqkCegJ+AqoCfQKTAqsCgAKLAooCrAKOAo8CrQKRApICrgKTAqICrwKJArAChAKlAqQCiQKLAqwCpAKOAq0CpwKRAq4CqQKTAq8CqwKJAqQCsAKxArIClwKzArQCmwK1ArYCnwKwArcCowKVArgCuQKZAroCuwKdArwCvQKhAr4CogKsAr8CwAKxAsECsgKtAsICwwKzAsQCtAKuAsUCxgK1AscCtgKvAsgCyQLAAsoCywK4AswCvwK4AsECzALDAs0CzgK6As8CwgK6AsQCzwLGAtAC0QK8AtICxQK8AscC0gLJAtMC1AK+AtUCyAK+AtYC1QK/AtcCygK/AswC1wLBAtgCzALCAtkCzQLCAs8C2QLEAtoCzwLFAtsC0ALFAtIC2wLIAtwC0wLIAtUC3ALMAtgC1wLBAt0C2ALZAt0CzQLPAtoC2QLEAt4C2gLbAt4C0ALHAt8C0gLcAt8C0wLWAuAC1QLXAuACygLZAtoC4QLbAtIC4gLcAtUC4wLgAuQC1QLfAuIC0gLkAuMC1QLjAuQC5QLmAucC4ALhAugC3QLiAukC3gLjAuUC3wLgAucC5ALoAuoC5wLpAuoC6ALlAuoC6QLrAuwC7QLuAu8C8AIAAAQAAwABAAYACgADAA0ABgADAAcADQAEAA8ABwAEAAgADwACABEACAACAAkAEQAFAAoACQANAAwABgAPAA4ABwARABAACAAKAAsACQAVABIABgAVAAYADAALAAYAEgAXABQABwAXAAcADgAMAAcAFAAZABYACAAZAAgAEAAOAAgAFgB6AIEAQQB6AEEAbgAQAAkAGAASABwAGgAUAB8AHQAWACIAIAAYACUAIwAkABMAJgATABoAJgAbABUALAAVAB0ALAAeABcAMgAXACAAMgAhABkAOAAZACMAOAAcACsAKgAbAC0AKwAfADEAMAAeADMAMQAiADcANgAhADkANwAlAD0APAAkACcAPQAqACsAQgAwADEARwA2ADcATAA8AD0AUQAmAD8APgAoAFgAPwAoACkAWAApAEEAWAApACoAQQAtAEMAKwAsAEQAQwAuAF4ARAAuAC8AXgAvAEYAXgAvADAARgAzAEgAMQAyAEkASAA0AGQASQA0ADUAZAA1AEsAZAA1ADYASwA5AE0ANwA4AE4ATQA6AGoATgA6ADsAagA7AFAAagA7ADwAUAAnAD4APQA+AD8AVgA/AFkAVgBYAEEAWQBBAEAAbgBAAEIAWwBDAF0AUgBDAEQAXABEAF8AXABeAEYAXwBGAEUAcABFAEcAYQBIAGMAUwBIAEkAYgBJAGUAYgBkAEsAZQBLAEoAcgBKAEwAZwBNAGkAVABNAE4AaABOAGsAaABqAFAAawBQAE8AdABPAFEAbQA+AFcAVQBZAEEAgwBBAIEAgwB7AIkARgB7AEYAcABfAEYAiwBGAIkAiwB8AJEASwB8AEsAcgBlAEsAkwBLAJEAkwB9AJkAUAB9AFAAdABrAFAAmwBQAJkAmwBMAV4BIgFMASIBEwFXAFYAfgB2AFkAgwBdAFwAhwB3AF8AiwBjAGIAjwB4AGUAkwBpAGgAlwB5AGsAmwBWAIAAfgB6AFsAnwBbAIQAnwBaAIUAhABcAIgAhwB7AGEAowBhAIwAowBgAI0AjABiAJAAjwB8AGcApwBnAJQApwBmAJUAlABoAJgAlwB9AG0AqwBtAJwAqwBsAJ0AnAB2AJ4AgACDAJ4AdgCCAIEAugCBAHoAugBvAKEAhQB3AKIAiACLAKIAdwCKAIkAvACJAHsAvABxAKUAjQB4AKYAkACTAKYAeACSAJEAvgCRAHwAvgBzAKkAlQB5AKoAmACbAKoAeQCaAJkAwACZAH0AwAB1AK0AnQB6AK8AugB7ALEAvAB8ALMAvgB9ALUAwACuAH4AtgCGALAAoQCwAIcAtwCOALIApQCyAI8AuACWALQAqQC0AJcAuQB/AK4ArQCCALsAngChAMkAhQCKAL0AogClAM8AjQCSAL8ApgCpANUAlQCaAMEAqgCtANsAnQCeAMYAgACvAKAAwgCEAMgAnwCiAMwAiACxAKQAwwCMAM4AowCmANIAkACzAKgAxACUANQApwCqANgAmAC1AKwAxQCcANoAqwC2AIAAxgCEAMoAyACEAIUAygDJAKEAywC3AIgAzACMANAAzgCMAI0A0ADPAKUA0QC4AJAA0gCUANYA1ACUAJUA1gDVAKkA1wC5AJgA2ACcANwA2gCcAJ0A3ADbAK0A3QC6AOAAuwC6AK8AxwCwAOMAywC8AOUAvQC8ALEAzQCyAOgA0QC+AOoAvwC+ALMA0wC0AO0A1wDAAO8AwQDAALUA2QCuAN4A3QDJAPwAygDPAAAB0ADVAAQB1gDbAAgB3ADeALYA+gDGAPIAtgC7AOEA3wDJAMsA/ADjALcA/gDMAPQAtwC9AOYA5ADPANEAAAHoALgAAgHSAPYAuAC/AOsA6QDVANcABAHtALkABgHYAPgAuQDBAPAA7gDbAN0ACAHKAP0AyADQAAEBzgDWAAUB1ADcAAkB2gDIAAoB4gD8AMsACwHOAAwB5wAAAdEADQHUAA4B7AAEAdcADwHaABAB8QAIAd0AEQHfAOEAEwHHABQB4ADkAOYAFwHNABgB5QDpAOsAGwHTABwB6gDuAPAAHwHZACAB7wD6AC4B+QDyACIBEgHgACMBEwH+ADIB8wD0ACUBFgHlACYBFwECATYB9QD2ACgBGgHqACkBGwEGAToB9wD4ACsBHgHvACwBHwH7ACQBFAEkAeIALwEKAf0AMAHzADIBMQH/ACcBGAEnAecAMwEMAQEBNAH1ADYBNQEDASoBHAEqAewANwEOAQUBOAH3ADoBOQEHAS0BIAEtAfEAOwEQAQkBPAH5AC4BPQESAUoBLgETASMBSwEjARQBSwEUAUIBSwEWAU0BMgEXASYBTgEmARgBTgEYAUQBTgEaAVABNgEbASkBUQEpARwBUQEcAUYBUQEeAVMBOgEfASwBVAEsASABVAEgAUgBVAFPAWIBJQFPASUBFwFCASQBQwFDAS8BjwEVAT4BMAFSAWYBKAFSASgBGwFEAScBRQFFATMBkwEZAT8BNAFVAWoBKwFVASsBHwFGASoBRwFHATcBmAEdAUABOAG8AW8BkQG8AZEBqQFIAS0BSQFJATsBnAEhAUEBPAEiAV4BSgEvAVcBjwE+ATEBcAExATIBcAElAWIBTQEzAVkBkwE/ATUBdAE1ATYBdAEoAWYBUAE3AVsBmAFAATkBeAE5AToBeAErAWoBUwE7AV0BnAFBAT0BfAE9AS4BfAF8AS4BVgFKAYABVgFKAV8BgAFLAWEBTAFLAUIBYAFXAT4BhwFwATIBWAFNAYgBWAFNAWMBiAFOAWUBTwFOAUQBZAFZAT8BlgF0ATYBWgFQAYMBWgFQAWcBgwFRAWkBUgFRAUYBaAFbAUABmwF4AToBXAFTAYwBXAFTAWsBjAFUAW0BVQFUAUgBbAFdAUEBnwFeAUwBbgE+AXEBhwFiAU8BcgE/AXUBlgFmAVIBdgFAAXkBmwFqAVUBegFBAX0BnwFCAW8BYAGPAZEBQwFEAXMBZAGTAZUBRQF0AYEBdQFGAXcBaAGYAZoBRwF4AaMBeQF4AYQBowFIAXsBbAGcAZ4BSQF8AX4BfQFWAX8BfgFDAZEBbwGPAVcBkAFYAYkBcAFFAZUBcwGTAVkBlAFaAYIBgQFHAZoBdwGYAVsBmQFJAZ4BewGcAV0BnQFuAY4BXwFyAZIBYwGBAbABdQF2AZcBZwF+AbsBfQFfAagBfwFhAaABjgFvAbwBhQHBAXMBlQHBAZUBrQGHAaoBkAFjAasBiAFlAaEBkgFzAcEBigHDAXcBmgHDAZoBtAGWAa8BlAGWAXUBrgFnAbMBggFpAaIBlwF3AcMBiwHGAXsBngHGAZ4BuAGbAbUBmQGbAXkBpAFrAbcBjAFtAaUBegF7AcYBjQEKAuMB8QEKAvEB8AGfAboBnQGfAX0BuQF+AaYBuwGoAV8B4QFfAY4B4QFxAb4BhgGJAYgBrAGrAWMB4wFjAZIB4wGBAbEBsAGzAWcB5QFnAZcB5QGjAcsBpAGEAcwBowGEAYwBtwFrAXoBtgGGAb8BqgFxAcABvgHMAYQBxQGgAegBjgGFAb0BoAGhAfEBkgGKAcIBoQGvAckBlAGiAfYBlwGLAcQBogG1AcoBmQGjAc0BywG3AfECxQG2AfICtwGlAfkBtgGNAccBpQG6Ac4BnQHhAY4B6AHoAaAB0AG9AbwB0QGQAe0BqQGQAdIB7QGqAb8B0wGJAcgBwAHjAZIB8QHxAaEB1AHCAcEB1QGUAdYBrQGuAdcByQHlAZcB9gH2AaIB2QHEAcMB2gGZAdsBtAG3AfIC8QLyArYB+QH5AaUB3AGdAd4BuAG5Ad8BzgGmAeABzwGoAeIBpwGpAe0B0QGrAeQBrAGtAdYB1QGzAeYBsgG0AdsB2gG4Ad4B3QGsAeQByAHjAQoC5AENAuUB9gENAvYB9QHlAQ0C5gEFAhMC3gEFAt4BzgHLAc0BEgLyAh4C8QL5AfgB8gKnAecB4AHQAb0B6QHRAe4B6QHqAcgB8wLUAcIB6wHVAfIB6wHJAdcB/gGyAfQB2AHZAcQB7AHaAfcB7AHKAcsBAQIRAssBEgLcAccB+gHOAd8BBALiAegBFwLoAdAB+wHtAQkC7gHIAe8B8wLwAdQB/QHWAQwC8gHWAckB/wH1AdkBAALbAQ8C9wHbAcoBAgIBAssBEQLyAvgBHgL4AdwBAwLeARQC3QE6AjcCBAI6AgQCBgIEAt8BBgLPAeABFQLgAecBFQLoAfsBFwLqAfMC9ALkAQsC7wHmAQ4C9AH6Ad0BFALpAQgC+wHwARgCCgLXAfUC/gHXAfMB9QL1ARoCDQL6ASECAwLPARYCBgL0AvMCLALvAQsC8wIKAh8CCwLyAT8CGQLyAQwCPwL+ASMC/wH+AfUCIwLzAfQBJQL0AQ4CJQINAiACDgL3AUcCGwL3AQ8CRwIBAicCAgIBAhwCJwIuAvQCLAL1AvMBJgIcAhECVAIhAhQCKQIFAgQCNwJUAhECEAJUAhACNAIGAhYCOgL7ASsCIgIIAu4BKwLzAlkCLALzAgsCWQILAi8CWQL9ATACGAIZAkECMAIZAj8CQQIMAiQCPwIjAvUCQwIOAjECJQIAAjICGgIbAkkCMgIbAkcCSQIPAigCRwInAhwCSwKMAnECcAKMAnACYwIDAjYCHQITAjgCKQITAgUCOAJDAvUCJgJLAhwCVAIsAlkCUAIfAj4CPQI/AkICQAIjAkQCJAImAiUCUgIgAkYCRQJHAkoCSAInAkwCKAIiAk4CKgJkAjwCTwIsAlECLQImAlMCQwJUAlUCSwI3AlYCOAIqAmECOQIqAlcCYQItAlECOwJZAlgCUAIvAj0CWAIwAkECZgJBAkACZgIkAloCQgJDAlMCRAIlAlsCUgIxAkUCWwIyAkkCaAJJAkgCaAIoAlwCSgJLAlUCTAI0Al0CfwJhAjoCOQI9Aj4CjQI+AmUCjQJEAlMCWgJFAkYCkAJGAmcCkAJMAlUCXAJVAjQCfwJsAmsCXgJvAm4CiAKcAmYCQAKcAkACmgJiApgCYwJiApYCmAJPApYCYgJQAnUCUQI9Ao0CdgKNAmUCdwKgAmgCSAKgAkgCngJCApoCQAJaAoUCQgJSAnoCUwJFApACewKQAmcCfAKhApQCowKhAqMCtwJKAp4CSAJcAoYCSgJ/AoACVQJdAmkChwJqAoICawKDAm8CiAJtAnECbgJjApgCjAKWAk8CcgJmApwCdwKaAkIChQJoAqACfAKeAkoChgJpAl4CawKCAoEChAKIAm4CpQKDAokChAKYApUCjAKcApkCdwKgAp0CfAJpAqICkwJpAmsCoQKUAqECawJuAosCpQKYApcClQKcApsCmQKgAp8CnQKIAqUCiQJzAqYCcgJ0AnUCpwJ4AqgChQJ5AnoCqQJ9AqoChgJ+AoACqwKKApUCuQJyAqYClwKPApkCuwKFAqgCmwKSAp0CvQKGAqoCnwKEArACowKKArkCrAKXAqYCsQJ0AqcCpgKPArsCrQKbAqgCswJ5AqkCqAKSAr0CrgKfAqoCtQJ+AqsCqgKXArIClQKbArQCmQKfArYCnQK/AqwCuQK/ArkCuAKmAqcCwwKoAqkCxgKqAqsCyQKkAqwCwAKVArICuAKxAqYCzgKmAsMCzgKnAq0CwwKZArQCugKzAqgC0QKoAsYC0QKpAq4CxgKdArYCvAK1AqoC1AKqAskC1AKrAq8CyQKhArcCvgKwAssCtwKwAqQCywKkAsACywLCAq0CuwLCArsCugLFAq4CvQLFAr0CvALIAq8CogLIAqICvgKyAsECuAKxAs4CwQK0AsQCugKzAtECxAK2AscCvAK1AtQCxwK3AtYCvgK3AssC1gLAAr8CygLDAsICzQLGAsUC0ALJAsgC0wLOAs0CwQLRAtACxALUAtMCxwLLAsoC1gLBAs0C3QLEAtAC3gLHAtMC3wLWAsoC4ALXAuYC4ALXAtgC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`,n:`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gfzyCtIWNwPxCmIZ3QLwCmIZH/0gCyIcAgBeC3AV+v9WCwwX7/87CysY/v9VC2QZBAAoCxMaAQAAAAEAAgACAAEAAwADAAEABAAFAAEAAAAEAAEABQAGAAAABwAHAAAAAgACAAMACAAJAAAABgAJAAUAAAAEAAUACgAJAAsABQAKAAUADAALAA0ABQAFAA0ADAAHAAIADgAPAAYABwAQAAMABAAEAAoAEAARAAoADAAKABEAEAALABIADQANABIADAATAA4AAgAUAAIACAAHAA4ADwAIAAMAFQAGAA8AFgADABAAFQAWAAkABgAJABYAFwARABgAEAAXAAsACQAXABkACwAZABoACwARAAwAGwAbAAwAEgAaABIACwAcAA4AEwAdABMAAgAUAB0AAgAdABQAHgAfAA8ADgAUAAgAHgAVAB4ACAARACAAGAAhABkAFwAiABEAGwAgABEAIgATACMAHAAdACMAEwAkAA4AHAAfAA4AJAAQACUAFQAYACUAEAAmACEAFwAgACcAGAAZACEAKAAoABoAGQApABoAKAAiABsAKgASABoAKQAqABsAEgASACkAKwASACsAKgAsABwAIwAtAB0AHgAuAA8ALwAvAA8AHwAVADAAHgAuABYADwAmABcAFgAnACUAGAAxACAAIgAyACgAIQArACkAMwA0ADUAIwA0ACMAHQAdADYANAAcACwAJAAtADYAHQAtAB4ANwAeADgANwAkAC8AHwAwADgAHgA5ABYALgA5ACYAFgAmADoAIQAgADsAJwA7ACAAMQA6ADIAIQAqADwAIgAzACkAKAA8ACoAPQA9ACoAKwA1ACwAIwAkACwAPgAvACQAPwAuAC8AQABBADAAFQAlAEEAFQBCACYAOQBCADoAJgAiAEMAMQBDACIARABEACIAPABFADMAKABFACsAMwA1AEYALABGAD4ALAAkAD4APwA3ADYALQBHADkALgA5AEcASABIAEIAOQA7ACUAJwBJACUAOwBCAEoAOgBDADsAMQBKADIAOgBDAEQASwAyAEUAKABEADwATAArAE0APQA4AE4ANwBBACUASQBPAEkAOwA7AEMATwBQAEsARABRAEUAMgBMADwAPQBFAE0AKwBSADQANgA+AFMAPwAvAD8AVABUAEAALwAwAFUAOABIAEoAQgBPAEMASQBMAFAARABRAFYARQBWAE0ARQBXAD0ATQBMAD0AVwA0AFgANQA3AFkANgA3AE4AWQA/AFMAVABOADgAVQBUAFoAQABBAFUAMAAuAEAAWgBbAEEASQBJAFwAWwBdAEgARwBKAEgAXQBcAEkAQwBeADIASgBeAF8AMgBQAGAASwAyAF8AUQBWAGEATQBNAGEAVwA1AGIARgBiAD4ARgBiAGMAPgBkAFIANgBZAGQANgBaAGUALgBVAEEAWwBHAC4AZQBlAF0ARwBKAF0AZgBcAEMAZwBKAGYAXgBLAGcAQwBRAGgAVgBoAGEAVgBYAGIANQBpAFgANABpADQAUgBjAGoAPgBTAD4AagBOAGsAWQBbAFwAbABtAFwAZwBgAG4ASwBvAGAAUABvAFAATABwAGgAUQBMAFcAbwBxAGEAaABqAHIAUwBlAFoAcwBbAHQAVQBtAGwAXAB1AF4AZgBLAG4AZwBeAHYAXwBfAHAAUQBxAGgAcAB3AFcAYQBvAFcAdwByAFQAUwBVAGsATgByAFoAVABVAHQAawB4AHQAWwB5AHgAWwB5AFsAbABlAHoAXQB6AGYAXQBmAHoAewB7AHUAZgBeAHUAdgBvAHcAfAB9AGEAcQB9AH4AYQBhAH4AdwB/AFIAZABkAFkAgABrAIAAWQCBAIIAdABlAHMAgwB4AIEAdABtAHkAbAB2AHUAhABuAIUAZwCGAG4AYABfAIcAcACIAGAAbwB8AIgAbwBqAGMAiQCKAHIAagCJAIoAagCLAFoAcgCLAHMAWgCDAHoAZQBnAIwAbQB2AI0AXwCIAIYAYABwAH0AcQCOAHcAfgB8AHcAjgBYAI8AYgCPAGMAYgCQAGkAUgB/AJAAUgCAAH8AZACKAIsAcgBzAJEAkgCDAHMAkgBtAJMAeQCMAJMAbQCFAIwAZwB2AIQAjQCNAIcAXwCUAHAAhwCUAH0AcAB9AJUAfgB+AJUAjgBpAI8AWABjAI8AlgCJAGMAlgCCAGsAdACEAHUAewCXAI0AhACGAJgAbgCOAJkAfACZAIgAfACaAI4AlQB9AJsAlQCQAI8AaQB/AIAAnABrAJ0AgAB4AHkAngCfAHoAgwCgAHsAegBuAJgAhQChAJgAhgCIAKEAhgCbAH0AlACVAJsAogCiAKMAlQCVAKMAmgCkAIsAigCkAHMAiwCRAHMApACCAJ0AawClAIIAgQB4AKUAgQCfAIMApgCnAJQAhwCnAJsAlACaAKgAjgCOAKgAmQCpAJAAfwB/AJwAqQCqAIoAiQCrAJwAgACdAKsAgACeAKUAeACeAHkAkwCMAKwAkwB7AKAArQCFAKwAjACEAHsArQCNAJcArgCHAI0ArgCvAJsApwCvAKIAmwCjAKgAmgCiALAAowCjALAAqACWAI8AsQCQALEAjwCqAIkAlgCyAIoAqgCzAK0AoACEAK0AlwC0AKEAiACZALQAiACoALUAmQC1ALYAmQC3AKIArwC3ALAAogC4AKoAlgCyAKQAigCSAJEApACCAKUAnQCDAJIApgCeAJMAuQCfAKAAegCsALkAkwCYALoAhQChALsAmACuAJcAvACnAIcArgCZALYAtAC9ALcArwCwAL4AqAC1AKgAvgC3AL8AsACwAL8AvgC4AJYAsQCpALEAkACcAMAAqQCnAK4ArwDBAL0ArwC1AL4AwgC+AL8AwwDAALEAqQDEAKoAuACyAKoAxACmAJIAxQCeAMYApQDFAJ8ApgDHAKAAnwCFALoArACYALsAugC2ALUAwgC9AMgAtwDIAL8AtwDAAJwAqwDJAKQAsgCdAKUAygDFAJIApADGAMoApQC5AMYAngDHALMAoACuALwAywDMAK8ArgCvAMwAwQDBAM0AvQDNAMgAvQDIAMMAvwDDAM4AvgCrAM8AwADKAKsAnQDFAKQAyQC7ANAAugC0ANEAoQCuAMsAzADCANIAtgC2ANIA0wDUAMIAvgDSAMIA1ADUAL4AzgDJALIA1QDFAMcAnwDWALMAxwDXAJcArQCXANcAvAC2ANgAtADBAMwA2QDZAM0AwQDIANoA2wDIANsAwwDbAM4AwwDPALEAwACyAMQA1QCrAMoA3ADdAK0AswCsALoA3gDdANcArQChANEAuwDfANkAzADIAM0A2gDgANQAzgDhALgAsQDVAMQAuADVALgA4QDKAMYA4gDJAOMAxQDjAOQAxQDGALkA5QC5AOYA5QC5AKwA5gDnANYAxwDQAN4AugDfAMwAywDTANgAtgDaAM0A6ADSANQA4ADOAOkA4ADOANsA6QDbANoA6gDhALEAzwCrAOsAzwDcAOsAqwDjAMkA7ADiANwAygDnAMcAxQCsAO0A5gDWAN0AswC0ANgA0QDuAM0A2QDSAO8A0wDgAO8A0gDbAOoA6QDVAPAAyQDwAOwAyQDiAMYA5QDnAMUA5ADtAPEA5gCsAN4A7QDyANcA3QDLALwA1wDfAMsA8wD0ANgA0wDoAM0A7gDaAOgA9QDqANoA9QD2AOkA6gDwANUA4QDsAPcA4wD4AN0A1gDyAN0A+ADLANcA+QD6AO4A2QD7ANMA7wDuAPwA6ADgAP0A7wD1AOgA/AD9AOAA6QD2AP0A6QDrAOEAzwD+ANwA4gDlAOYA/wAAAdYA5wDQAAEB3gDXAPIAAgG7AAEB0AD5ANcAAgHLAPkA8wD0ANEA2AADAfMABAEDAd8A8wADAdkA3wD0ANMABQH6ANkAAwEFAdMA+wAGAfUA/AAGAeoA9QDqAAYBBwHqAAcB9gDwAOEACAEJAeEA6wDsAPAACAH4ANYAAAH2AAoB/QAIAeEACwELAeEACQHcAAkB6wDxAAwB5gANAfgAAAEBAQ4B3gAEAfMA+QD0AA8B0QD0AAUBDwH9ABAB7wARAQcBBgEHAQoB9gASARMBFAEVARIBFAEVARYBEgESARYBFwEYAfcA7AD+AAkB3ADtAAwB8QDtABkBGgHeABkB7QACAfIA+ADeAA4BGQHRAAEBuwAEARsBAwEFARwBDwEDAR0B+gAFAfsAHgHvABAB+wDuAB8B/AAgAf0ACgERASEBBwEHASEBCgEiARMBEgEiARIBFwEXARYBIwEVASQBIwEVASMBFgEkASUBIwEmAQgBCwEmAQsBCQEYAewACAEYAQgBJgH+AOIAJwEMAf8A5gAaAQwB7QAoAQIB+AABAdEAKQEbAQQB+QAPASkB0QADARsBKgEeARwBBQEfAfoAHQEfAe4A+gAfASsB/AD9ACABEAErAQYB/AAGASsBEQEsASEBEQEtAQoBIQEuAS8BEwEvARQBEwEuARMBIgEVAS8BMAEvARUBFAEiARcBMQEkARUBMAExARcBMgEXASMBMgEyASMBMwEkATQBJQEjASUBMwEnAeIANQHkADYB5wD4AA0BNwEoAfgANwE4AfkAAgEpATkBAQEeAToBHAEdAQMBOwEDASoBOwE8AR4B+wAfAT0BKwE+ASABCgEtAT4BCgEhAT8BLQFAAS4BIgEkATABQQEyAUIBMQFBAUMBNAFBATQBJAEyATMBRAElAUUBMwE0AUYBJQH+ACYBCQH3AEcB4wDjAEcBSAFIAeQA4wDkAEgBNgFJATcBDQEZAUoBGgEOAUoBGQFLARsB+QAPAUwBKQFNARsBSwFNASoBGwEcAUwBDwEQATwB+wAQASABTgFPAREBKwFPASwBEQEsAU8BUAFQASEBLAFAASIBMQFBATABUQFCATIBUgFSATIBRAEzAUUBRAFDAVMBNAFTAUYBNAElAUYBRQFUASYB/gAnAVQB/gAcAToBTAE6AR4BVQE7AVYBHQE9AVcBKwErAVcBTwFYAT4BLQE+AVgBWQE/AVgBLQFQAT8BIQFaAUABMQFCAVoBMQFbAUEBUQFbAUMBQQFcAVIBRAFdAVMBQwFFAUYBXgEYASYBXwFfAWABGAFfASYBVAFgAfcAGAFgAUcB9wDnAGEBAAEAAWIBDQEaAWMBDAFkAWMBGgFlAQ0BYgFlAUkBDQECASgBOAH5ADgBZgFLAfkAZgEpAUwBZwFNAWgBKgFMAToBaQFoATsBKgE7AWoBVgEeATwBVQFrAR8BHQFZASABPgFsATABLwFsAVEBMAFtAVoBQgFuAVsBUQFSAW0BQgFvAW0BUgFvAVIBXAFwAUMBWwFwAV0BQwFcAUQBcQFEAUUBcQFTAXIBRgFGAXIBXgH/AOIA5QBzAUoBDgEBAXMBDgEpAWcBOQFLAWgBTQFMAWkBZwFpAToBVQFoAWoBOwFWAWsBHQFZAXQBIAFPAVcBdQFPAXUBUAE/AVABdgE/AXYBdwFsAXgBUQFuAVEBeAFuAXkBWwFvAVwBegF5AXABWwF6AVwBewF7AVwBcQFFAV4BcQFdAXwBUwF8AXIBUwF9AWABXwF9AV8BVAF+AScBNQF/AeIA/wAaAYABZAFKAYEBGgGCATcBSQE3AYIBKAGDATgBKAE5AXMBAQGDAWYBOAE8AYQBVQGEAYUBVQEQAYYBPAEgAXQBTgFYAYcBWQF1AXYBUAFYAT8BdwGIAXABeQGJAV4BcgF8AYoBcgFyAYoBiQGLAX0BVAGMAUcBYAE2AWEB5wD/AI0BfwH/AAwBjQFhAWIBAAEaAY4BgAGBAY4BGgFzAYEBSgFnAY8BOQFoAUsBkAGRAWcBaQGQAZIBaAFqAWgBkgFqAZMBVgFrAT0BHwEQAU4BhgGUAVcBPQGVAXUBVwGHAVgBlgF1AZcBdgGWAVgBdwF6AZgBbwGYAXoBewFxAZkBewGaAV0BcAFdAZoBfAFxAV4BmQGbAV4BiQFeAZsBmQGcAYoBfAGdAYoBnAGKAZ0BiQGMAWABfQEnAYsBVAE1AeIAfwFJAWUBngGDASgBggGPAXMBOQGQAUsBZgGRAY8BZwGfAWkBVQGSAZMBagGfAVUBhQFWAaABawGUAZUBVwFZAaEBdAGhAVkBhwGXAaIBdgGiAaMBdgF4AaQBbgGkAaUBbgFuAaUBeQF7AaYBmAGnAXABiAGaAXABpwGaAZwBfAGoAZ0BnAGJAZ0BqQF+AYsBJwEMAWMBjQFJAZ4BggFpAaoBkQGfAaoBaQGTAaABVgGEATwBhgGrAZYBdwGrAXcBowGsAW0BbwFvAZgBrAF5AaUBiAGmAXsBrQGZAa0BewGbAa4BmQGaAa8BnAGvAagBnAGbAYkBqQGdAagBsAGxAYwBfQGLAbEBfQGyATYBSAGzAYIBngGBAbQBjgFzAbQBgQGDAbUBZgGQAWYBtQG2AZIBkAG2AbcBkgGTAZIBtwG4AYcBlgGjAaIBuQGjAXcBdgGlAboBiAGmAbsBmAGIAbwBpwG9Aa8BmgGoAa8BvgGwAagBvgGdAbABqQG/ATUBfwFjAWQBwAGCAbMBgwGDAbMBtQGPAaoBcwGRAaoBjwGQAbUBtgF1AcEBlwGiAZcBuQG7AawBmAGlAaQBugHCAbsBpgHCAaYBwwGtAcMBpgGZAcQBrQGuAcQBmQG9AacBxQG9AZoBpwHGAZsBqQHHAakBsAHIAUcBjAHIAckBRwFIAUcByQHKAX4BNQHJAbIBSAG/AcoBNQE2AbIBywFhATYBywF/AY0BzAHLAc0BYQFkAc4BwAHPAWUBYgHQAWsBoAGGAdEBhAFrAdABPQGGAU4B0QGrAbgBlgGIAboBvAGvAb0B0gGvAdIBvgHHAcYBqQHTAbABvgGwAdMBxwGxAYsB1AHIAYwBsQHUAcgBsQHVAdQBiwF+AdUBiwHMAY0BYwFhAc0BYgHNAc8BYgGAAc4BZAFzAdYBtAGqAdYBcwG3AdcBkwGFAdgBnwHZAaAB1wHXAaABkwGEAdoBhQHbAdoBhAHZAdABoAHbAYQB0QHQAdwBPQGUAd0BlQHdAXUBlQGHAd4BoQG4Ad4BhwGXAcEBuQGjAd8BqwGjAeAB3wHhAa4BmwHGAeEBmwHiAdMBvgHHAdMB4wHkAbMBngGqAeUB1gGqAeYB5QHnAbYBtQHoAbYB5wGfAeYBqgHpAbcBtgHYAeYBnwHXAbcB6QGFAdoB2AHRAU4B6gHcAZQBPQHdAcEBdQHrAewBuQHsAaMBuQGrAd8B7QHsAeABowFsAe4BeAGkAe8BugHDAfABwgGtAcQBwwHFAfEBvQGuAeEBxAHxAdIBvQHiAb4B0gHjAcYBxwHyAdMB4gHTAfIB8wHTAfMB4wHJAcgB9AHKAdUBfgHMAb8BfwG0AdYBjgHnAbUBswHoAekBtgF0AeoBTgHqAXQB9QH1AXQBoQHrAbkBwQGrAe0BuAG7AcIB9gG6AfcBvAG8AfgBpwH4AcUBpwHzAfkB4wHUAfQByAHMAWMBwAH6AZ4BZQGOAfsBgAH8AZQB3AH8Ad0BlAHrAf0B7AEvAS4B/gH/AbwB9wG8Af8B+AHDAQAC8AHEAQACwwEBAsQB4QHxAQIC0gECAuIB0gEDAsYB4wECAvIB4gH5AQMC4wEEAvMB8gHzAQQC+QH0AQUCyQEFArIByQH7Ac4BgAH6AWUBzwHmAQYC5QEGAuYB2AEHAtkB1wEIAtoB2wEHAgkC2QHQAdkBCQLRAQoC2wHbAQoCCAIJAtwB0AEKAtEB6gHeAfUBoQG4AQsC3gG4Ae0BCwK6Ae8B9wHCAfAB9gH4AQwCxQEMAvEBxQENAuEBxgEOAgQC8gEPAvkBBAIQAtUBygHAAc4BEQLoARIC6QHYARMCBgLXARQCBwLXAekBFAIIAtgB2gEIAhMC2AEJAhUC3AEVAvwB3AHsARYC4AHgARYC3wEXAgACxAHEAQECFwINAgEC4QEDAg0CxgECAhgC8gEYAg4C8gEPAgMC+QEZAgQCDgIEAhkCGgIPAgQCGgLLARsCzQGOARwC+wEdAp4B+gGeAR0C5AHWAR4CjgEdArMB5AHnAR8C6AEGAiAC5QEfAhIC6AEUAukBEgIIAiECIgIjAgkCBwIKAiECCAIKAiQCIQIKAuoBJAIlAiQC6gH1ASUC6gH8ARUCJgInAvUB3gH8ASgC3QHdASgCwQEpAt8BFgLwAQAC9gEqAgwC+AENAisCAQIsAgIC8QEOAhgCLQItAhkCDgIaAi4CDwIPAi4CLwIwAhoCGQIaAjACLgIxAvQB1AExAtQB1QHMATICvwHAARECzAHNATMCzwE0AvoBzwEfAucBswHlATUC1gEUAjYCBwITAggCIgI2AiMCBwIVAjcCJgL1ATgCJQLtAd8BOQL9AToC7AE6AhYC7AE5At8BKQJAAVoBOwKkAXgBPAI9AvgB/wEXAj4CAAIsAhgCAgINAgMCPwI/AgMCLwIDAg8CLwJAAvQBMQJAAgUC9AG/AUECygERAjICzAEbAjMCzQHOAUICEQLPATMCNALOAfsBQgKOAR4CHALWATUCHgLlASACNQIGAkMCIAITAkMCBgJEAhMCIgJFAgkCIwJGAgkCRQJHAiECJAJGAhUCCQIlAkcCJAJGAjcCFQI4AkcCJQImAigC/AHeAQsCJwJIAusBwQH9AesBSAI5AkkC7QH9AUoCOgI6AksCFgJLAkwCFgIWAkwCKQI+Ak0CAAL4AT0CKgIqAk4CDAIXAgECKwJOAvEBDAJOAiwC8QEYAiwCTwJQAhkCLQJRAjEC1QFRAtUBEAJSAlMCBQJBAhACygFTArIBBQJUArMBHQIfArMBVAJVAhICHwISAlYCFAJWAjYCFAITAkQCQwJXAiMCNgJYAiICIQJHAlkCIQIoAkgCwQHtAUkCCwL3Ae8BWgJaAv8B9wEAAk0C9gFPAiwCWwJQAhgCTwJQAi0CGAJcAj8CLwJQAl0CGQIuAl4CLwJdAjACGQJeAi4CMAJeAjACXwIwAl0CXwJBAmACEAJVAlYCEgJXAjYCVgIiAlgCRAIjAlcCYQJYAiECYgIjAmECRQJiAiECWQJjAjcCRgJHAmQCWQJHAmUCZAI4AmUCRwJmAjkCKQJKAmcCOgJnAksCOgJLAmgCTAJpAikCTAIpAmkCZgL+AWoCLwEvAWoCbAFtAawBawIsAk4CWwI/AmwCDQJtAlACTwJeAlwCLwJuAl8CXQJAAlICBQJTAm8CsgFBAr8BcAJvAssBsgEyAnACvwFVAh8CVAJEAlgCQwJFAmECRgJhAmMCRgJxAjcCYwJyAjgC9QFyAmUCOAInAnIC9QELAkkCcwL9AUgCdAJ1AnYCdwJJAjkCZgJ0AmcCSgJ4AksCZwJLAngCaAJMAmgCaQJpAnkCZgJ5AmkCaAJnAnQCegJnAnoCeAJAATsCewJNAnwC9gF9Aj0C/wF+Ak4CKgI/An8CbAKAAl0CUAJeAl8CbgJgAlECEAIbAssBbwL7ARwCQgKBAlQCHQIgAoICNQKDAlYCVQKDAlcCVgKDAmECVwKEAmECgwJjAmEChAJiAlkCZAJlAoUCZAI3AoYCJgI3AnEChgIoAiYChwIoAocCiAILAokCJwIoAogCSAKKAnQCSAJ0AooCiwJoAngCjAKNAmYCeQKLAo4CdAKMAngCegKPAmgCkAKPAnkCaAJ5ApECjQJ0Ao4CegJ5Ao8CkgJ5ApICkQJaAn0C/wGTAhcCKwJsApMCKwINAmwCKwJcAn8CPwJtAoACUAKUAl0CgAJeAm4ClQKUAm4CXQKVAm4ClgJuApQClgJwAjIClwJvApgCGwKXAjICEQIbApgCMwKZAjQCMwKaAjUCggKbAlUCVAKcAlUCmwJDAp0CIAKdAoICIAKDAlUCngJYAp0CQwJYAp8CnQJiAp8CWAJiAqACnwKgAmICZAKhAoUCZQJyAqECZQImAoYChwInAokCogKNAkkCZgKjAo4CiwKRAqQCjQKOAqMCpQKmAqQCkQKnAnoCjgKOAqUCqAKOAqgCpwKSAqYCkQKSAqkCpgIuAUABqgIqAj0CfgIXAqsCPgJOAn4CrAKtAk8CWwKtAm0CTwJ/AlwCrgKvAoACbQKuAl4ClQJcAl4CrgKvArACgAKUAoACsAIxArECQAKyArECMQKyAjECUQKYArMCMwK0AhECQgIcArUCQgIdAvoBtgKBAh0CtgIeAjUCtwJVApwCngK4AmMChAK5AmMCuAK5AnECYwKiAnICJwK6AkgCiAJzAokCCwJIAroCigKlAqMCuwK8AqQCpgK9ApICjwK9AqkCkgK+AqcCqAKoAqUCuwKpArwCpgKoArsCvwK9ArwCqQI8AngB7gH2AcACuwGTAqsCFwKsAlsCTgKsAq0CWwLBApQCsALBApYClALCApUClgKWAsMCwgJSAkACxAKyAlECYAIzArMCmQL6ATQCmQIeArcCHAI1AsUCtwI1ApoCxQLGAoMCngLGAoQCgwK4AoQCxgJkAscCoALHAmQChQLIAoYCcQKiAskCcgKNAsoCSQJJAsoCcwKMAssCaALLApACaAKkAsoCjQK7AqMCzALNAqQCvALOAs0CvAK7As8C0ALRAs4CvALSAr0CjwLTAqcCvgK7AtACvwK/AtAC1AK9AtIC0QK8Ar0C0QI7AloB1QJtAdUCWgE+AtYCTQLXApMCbALYAm0CrQLYAq8CbQLZArACrwLaAq4ClQKVAsIC2gLBAsMClgLbAkACsQKxArIC3ALbAsQCQALdArICYAJvAlMC3gLfApsCVAKaAuAC4QKCAuACmgKbAuICnAKbAt8C4gLjAuACggLkAp0CnwKgAuQCnwKgAuUC5ALlAqACxwLHAoUC5gKFAqEC5gLIAnECuQJyAucCoQLJAucCcgKHAoYC6AKKAukCiwLpAqMCiwKkAs0CygLMAs8CuwJaAuoCfQLWAnwCTQJsAn8C6wLrAn8C7ALsAn8CrgLYAtkCrwLsAq4C2gLZAsECsAJBAt0CYAKXAu0CcAIRArQClwLuAvoBmQIcAu8CtQK2AvoB7gK3Au8CHALhAsUCmgLwAlQCgQLfAlQC8ALiAp4CnAKdAuMCggLxAsYCngLyAoYCyAKIAocC6AK6AukCigKjAukCzALSAo8C8wLQAs8C1ALSAvMC0QLRAvMCzgL+AS4B9AL1AtUCbQG7AWsCrAHvAaQB9gL3AtYCPgL4AtgCrQL5AsEC2QL6AsICwwLaAsIC+gLBAvkCwwL5AvsCwwLDAvsC+gKxAvwC/QL+AvwCsQL9AtsCsQL+ArEC3AJTAlIC/wJwAu0CQQLiAgADngIBA+QC5QLGAvECAgO4AsYCAgMDA+UCxwIEA7kCuAIFA8cC5gKhAgYD5gLnAgYDoQKGAvIC6ALoAroCiAKnAgcDegIIAz0CfQJ+Aj0CCQPrAtcCbALrAuwCCgMLA+wC2gIKA+wCCwMLA9oC+gL5AgwD+wL9AvwCDQP8Av4CDQMOA9sC/QLdAg8DsgIPA9wCsgLEAtsCEANSAsQCEQP/AlICEQNTAv8C3gISA7MCmAK1AhMDQgKBArYCFAOBAhQD8AIVA8UC4QLhAuACFQPfAgAD4gKeAgADFgPkAuMCnQIWA/ECngIDAwED5QIEA7gCAgMXA7kCBAMFAwMDxwIYA+gC8gLKAokCcwLKAhkDiQLKAs0CGQPpAhoDzALNAs4CGwPNAhsDGQPPAswCGgPTAgcDpwLTAhwDBwPUAs8CHAMdAxsDzgIaAxwDzwLzAh0DzgLAAvYBHgPqAggDfQKrAh8DPgKtAqwC+ALrAiAD1wIhA9gC+AIhA9kC2AIhA/kC2QIMA/kCIQMLA/oCIgMMAyMD+wL6AvsCIgMjAyQD+wIiA/sCJAMkAyUDDQMNAyYDJAMlA/0CDQMNA/4CJgMOA/0CJQNBAicD3QKYAm8CEgO0AkICEwOzAigDmQKZAigD7gIpAyoD3wLfAvACKQMVA+ACKwMsAysD4ALfAioDLQMAA98CLQPjAiwD4ALjAi4DLAMuA+MC5ALxAi8DAgMDAzADAQMvAzEDAgMCAzEDBAMGAwUD5gIyA8gCuQK6AjMD6QLpAjMDGgM0Ax0D8wIfA/cCPgI9AggDCQN+AgkDNQOTAjYDqwLXAjYDkwI3AyED+AIKAzgD6wILAyIDCgMjAwwDIQMjAyUDJAMiAyQDJgP+AtwCDwMQA9sCDgPdAjkDDwMRA8QCEAPtAicDQQJvAt4CEgO0Au0ClwK3AsUCOgMpA/ACFAMVAzsDxQIWAy8D8QIwAwMDBQMyA7kCFwM8A/ICyAI8A8gCMgPJAj0D5wI9A8kCogLoAjMDugKiAokCPgMZAz4DiQJ6AgcDjAIbAz8DGQP3AkAD1gI2Ax8DqwKsAn4CNQNBA/gCrALrAkIDIAM4A0ID6wI3A0MDIQMKA0QDOANEAwoDIgNDAyMDIQNDAyUDIwMiAyYDRANDA0UDJQMmA0YDRANFAw4DJQP+AkYDJgMPA0YD/gJHA7YC7gK3AkgD7wK3AkkDSANHAxQDtgJKAy0DKgMsAy4DSwMAAy0DTANNA0sDLgMAA0wDFgNOA00DLgPkAk4DLgMwA08DAQMEAzEDUANRA08DMAMFA1EDMAPnAlIDBgM8AxgD8gI9A1ID5wIZA1MDPgNUA48CkAJVAxoDMwNWA48CVAPzAo8CVgPzAlYDNAN7AqoCQAFsAWoC7gFrAvUCbQFXA+8B9gJaAu8BVwN8Ah4D9gGsAjUDQQMgAzYD1wI4A0QDWANEA1kDWANaA0UDQwNEA0YDWQNFA1sDDgNbAxADDgMnAzkD3QInA+0CXAP/AhID3gJcA+0CtALvAhMDtQI6A0kDtwI7AzoDxQI7A10DOgMpAxQDXgNfAyoDKQMrAzsDFQNKAyoDXwMsA0sDKwNgAy0DSgNgA0wDLQMWA2EDLwNOA+QCAQMBA2IDTgMBA08DYgMEA2MDFwNQA2MDBANRAwUDZANjAzIDFwMGA2QDBQNSA2UDBgNmAxgDPAPoAhgDZgNmAzMD6AKiAj4DPQNnA8sCjALLAlQDkAJoAxoDVQM/AxsDaQMaA2gDagNqA2sDHANrAwcDHANsA2kDGwMaA2oDHANtAwgD6gJuA0MDNwNuA1oDQwNbA0UDWgNvA0YDDwMRAxADcAM7AysDcQNgA0oDcgMWA0wDcwNhA3QDLwMvA3QDMQNlA3UDZAMGA2UDZAN2A2UDUgM9Az4DdwN4A1UDMwNnA4wCeQMHA3kDjAJWAx0DNAMdA2wDGwNrArsBwAL4AkEDegN6AzcD+AJuAzcDegNCAzgDewNYA3sDOAN7A1gDWQNZA0YDbwMQA1sDfAN8A3ADEAN9Aw8DOQNwA/8CEQP/An4DEgNcA7QCfwN+A7MCEgOzAoADKAOBA+4CKAPvAkgDEwOCAxQDRwODAykDXgM7A4QDXQODA18DKQOEAzsDcQNyA0oDXwMrA4UDcQNLA4UDKwOFA0sDTQNhAxYDcwMxA4YDUAOHA2MDUANkA4gDUQOIA2QDdQMyA4kDPANSA3cDdgN3A1IDPQMzA2YDeAM+A1MDdwM/A1MDGQNoA4oDagNrA2oDigOLAx0DVgM8AvYCpAGMA+oCWgKNA0AD9wIfA40D9wI1AwkDjgOPA24DegNuA5ADWgNZA5EDewOQA1sDWgN8A1sDkAORA1kDbwN9A28DDwM5A5IDfQMnA5IDOQOTA7QCEwOBA0cD7gI6A5QDSQMUA4IDXgNyA0wDYAN0A4YDMQOHA1ADhgOJAzIDYwOJA5UDPAM8A5UDZgN4A5YDVQNVA5cDaAM/A2kDmAOKAwcDawN5AwcDigMdA4sDbAOqAvQCLgFtAwkDCAMgA5kDNgNBAzUDmgNCA5kDIAN6A0EDmgNCA3sDmwNuA48DkAObA3sDkQNwA5wD/wKAA7MCfgOTA38DtAKdA4EDKAMTA0gDngOUA58DSQNdA5QDOgNxA4UDoANfA6EDcgOgA4UDogOjA0wDcgNNA6QDhQOjA3MDTAOlA00DTgOkA00DpQOmA2MDhwN2A6cDZQN2A3cDpwOVA6gDZgOpA6cDdwOoA3gDZgN3A1MDqQOYA1MDPwOWA5cDVQOMA1oCVwN8AqoDHgOZA6sDNgOsA5sDkQOsA5EDbwOtA30DkgOcA34D/wJcA5IDJwNJA58DSAOFA64DogOuA4UDpAOlA04DrwNiA68DTgNRA2IDTwOHA4YDsAOIA7EDUQOmA4cDsAOxA4gDdQNjA6YDsgOyA4kDYwOnA3UDZQN4A6gDlgOYA7MDUwOYA2kDtANUA7UDVgO1A4sDVgNsA7QDaQOLA7QDbAPWAqoDfAIJA20DtgM2A40DHwOaAzUDjgOPA3oDmgObA5kDQgOsA28DrQOtA28DfQNwA3wDtwO3A5wDcAO4A5IDXAMoA4ADnQMTA54DkwO5A5QDXQODA14DugOEA7kDXQO6A18DgwOEA7sDuQO7A4QDcQNxA6ADuwOhA7wDcgNyA7wDvQNyA70DvgO+A6MDcgO/A6IDrgPAA3MDowN0A8EDhgNiA1EDwgOVA4kDwwPEA5cDlgOXA8UDaAPFA4oDaAO1A8YDiwPGA7QDiwO2A44DCQOPA5oDxwOQA48DxwOQA8cDyAO3A8kDnAOcA8oDfgNcA38DywPMA0cDgQPNA0cDzAPNA4IDRwOUA84DnwNeA4IDzwPPA7oDXgOhA18DugOiA9ADoAO+A9EDowPRA8ADowNzA8ADYQN0A2EDwQNiA8IDrwPBA7ADhgNRA7EDwgOyA6YDsAPSA7EDdQN1A9MD0gOVA8MDqAPUA6cDqQPLArUDVAPVA3kDigPWA+oCjAPXA5sDrAPIA3wDkAPIA7cDfAOSA9gDrQOSA7gD2APZA7gDXAPLA9kDXAOTA8sDfwPaA50DgAPbA4EDnQPbA8wDgQPcA58DzgOCA80D3QOCA90DzwPPA6EDugO7A94DuQOgA98DuwPQA98DoAOiA78D0AOuA6QD4AOvA6QDpQNhA8AD4QNhA+EDwQPiA7ED0gOyA7AD4wOyA+MD5AOyA8MDiQOyA+QDwwOnA9MDdQPlA6gDwwPmA9QDqQPlA5YDqANTA+cDqQNTA7MD5wOWA+gDxAOzA5gDtAPFA5cDxAPVA2cDeQPFA9UDigPpA8YDtQPGA+oDtAOqA9YC6wNAA+sD1gLWA20D6gLsA0ADjQOrA40DNgOZA+0DqwObA+0DmQPtA5sD1wPJA8oDnAOAA34DygNIA+4DngOfA+4DSAOhA88D7wPvA7wDoQPwA94DuwO7A98D8AOuA/EDvwPyA9EDvgPxA64D4APzA8AD0QOvA/QDpAOxA/UDwgPSA9MD9gOnA9QD0wPnA+YDqQPoA5YD5QPEA/cDxQP3A9UDxQPpA7UDywLqA8YD6QNAA/gD6wP5A20D1gP6A44DtgOrA/sDjQP6A5oDjgPHA5oD/AP9A8gDxwOtA/4DrAPZA8sD/wPaAwAEnQOeAwEEkwOfA9wD7gPdAwIEzwOUAwMEzgMDBJQDuQO8A+8DBAQEBAUEvAMFBL0DvAPQAwYE3wMHBL0DBQS9AwcEvgO/AwYE0AO+AwcE8gO/AwgEBgTxAwgEvwOkA/QD4APBAwkEsAOxA+ID9QP2A+ID0gPkA+MDCgTkAwoECwT2A9MDDAQLBMMD5APUAwwE0wPnA7MDDQTqAw0EtAOzA7QDDQTXA/4D7QP+A9cDrAO4A9kD2AMOBMoDyQPKAw8EgAMPBNoDgAMABNoDEAQBBBEEkwMABNsDnQMSBMwD2wMSBM0DzAMTBM0DEgQUBNwDzgMCBBUEzwPeAwMEuQMVBO8DzwMWBN4D8APfAxcE8AMXBN8DBgQYBAgE8QP0AxkE4AMaBMAD8wMaBOEDwAPBA+EDGwSvA8IDHAQJBOMDsAMdBPYDDATlA8MDHgQfBPcDxAMgBNUD9wPVAyEEZwMgBCEE1QNnAyEEywIhBOkDywINBOoDIgS2A20D+QNAA+wD+AP7A+wDjQPtAyMEqwPHA/wD/QMOBLcDyAPYA/4DrQMOBMkDtwPKAw4EDwTLA5MDEQQSBNsDAATuAwEEngPcAyQE7gMUBCQE3APdA80DEwTOAwMEFATeAxYEAwTvAyUEBAQFBCYEBwTyAwcEJgQnBBgE8QPxA+ADJwTgAxkEJwQbBCgEwQPiA/YDHQQLBAoEKQQqBB0EDAQLBB4EwwMqBAwE5gPUA+YDDAToA+UDHgToAx8ExAPpAyIE6gMjBPsDqwP6A/wDmgP+AysE7QMsBP0D/AMtBMgD/QMOBMgDLQTZAy4E2APZA/8DLgT/A8sDLwQRBC8EywMwBBAE2gMRBAEEMQQyBAEE7gMzBBMEEgQTBDMENAQyBO4DJAQCBN0DEwQWBPADNQQ2BDUE8AMlBDcEBAQFBAQENwTwAxcENgQ2BBcEOAQmBAUENwQ4BBcEBgQ5BDgEBgQ5BAYECATyAyYEOgQ6BDsE8gMbBOEDGgQcBPQDrwPCA/UDHAT1AzwEHAQoBAkEwQMJBAoE4wPiAx0E9QMqBD0EHQQ+BAsEKQQeBAsEPgQfBCAE9wPpAyEEIgQ/BLYD+QP6A7YDQARBBA4ELQTYA0IE/gMuBEIE2ANBBA8EDgQwBNoDDwQSBAAEQwQyBDEEAQREBCQEFAQ0BAIEEwRFBAIENAQDBEQEFAQVBAIERQQVBEYE7wMlBO8DRgQlBEcENwQmBDcERwRIBCYERwRIBDoEJgRJBDkECAQYBEkECATyAzsE0QPzA9EDOwTzA0oEGgT1Ax0ESwQKBEwEKQQqBE0EPQTmA00EKgTnA00E5gNOBA0ETwQNBE4E5wMiBE8EDQRQBPoDQARRBPoDUARRBPwD+gMrBFIE7QNTBP0DLAT+A0IEKwQtBP0DUwT/Ay8ELgQPBEEEMARDBAAEEARDBDMEEgRUBDEEMgRUBDIEVQRVBDIEJAQ0BDMEVgRWBEUENARXBEQEAwQDBBYEVwQWBDUEVwRYBDUENgRZBFgENgRGBFoEJQRHBCUEWgRbBDYEOARZBDYEWwRbBDgEOQQ5BEkEWwRKBBsEGgQcBFwE9AMJBEwECgRMBD4EKQRMBF0EPgQeBD4EXQTnA14ETQQeBF0E6ANOBF4E5wMhBE8EIgQ8Al8E9gLsA2AE+ANhBGAE7ANiBLYDPwTtA1IEIwQrBEIEYwRBBC0EZARCBC4EZQQvBGUELgRBBGYEMAQvBGcEZQQvBBEEaAQQBDAEaQRpBEMEEAQRBDEEaAQzBGoEVgREBGsEJAQkBGsEVQRXBGsERARsBBUERQRGBBUEbARtBFoERgRuBEcEWgRvBFkEWwRwBEcEbgRIBEcEcARbBEkEcQRIBHIEOgRJBHMEcQRJBBgEdAR0BBgEJwQ7BEoE8wN1BBsESgT0A1wEGQQoBBsEdgQdBD0ESwR3BD0ETQReBHcETQRdBHgE6AN4BB8E6ANABHkEUAQjBHoE+wN7BPwDUQR7BCwE/ANjBEIEfAR9BEIEZQR+BGYEQQRnBC8EaAR/BEMEaQQxBFQEgARDBH8EMwRqBDMEfwRWBIEERQRsBEUEgQSCBDUEWASCBFgEWQRwBHIESAQoBHYECQRMBIMEXQR3BF4EhASDBHgEXQReBE4EhAR4BCAEHwSFBCEEIASFBE8EIQSFBIQETwROBE8EhASGBDwC7gGHBGsCwAL2Al8EiAQeA4cEwAL2AogEVwOIBIwDVwOJBD8E+QNiBEAEtgP7A2EE7ANSBIoEIwRTBIsEjASMBC0EUwRkBC0EjARCBH0EfARkBH4EQQRmBH4EjQRlBGcEjgSNBDAEZgRoBI4EZwSNBGkEMASPBH8EaQRoBDEEgASQBIAEVARqBH8EkQRVBJAEVARrBJIEVQRWBGoEgQRXBJIEawSTBFcENQSUBG0ERgSUBEYEbASUBFoEbQSUBJUEWgSCBFkElgRuBFoElQSWBFkEbwRvBFsEcQQZBJcEJwSXBBkEXASYBFwEHAR2BBsEdQQ8BJgEHAQ8BPUDSwQJBJkETASaBD0EdwQ9BJoESwSbBHgEgwQgBHgEmwRqAoYE7gFfBDwCnASdBPUCawJrAocEnQSeBB4DqgOfBD8EiQT7A6AEYQShBFAEeQQjBIoEegShBFEEUARSBKIEigQrBKMEUgRjBKMEKwQsBIsEUwR8BH0EpASlBH0EZQSOBKUEZQSmBGgEgASSBJAEVQSBBGoEkQSnBGwEgQSTBJIEVwSoBJQEbASCBKkENQRvBKoElgRvBKsEqgRxBKsEbwRuBKwEcARwBKwEcgRzBK0EcQSuBDoEcgSuBDsEOgQnBK8EdASwBEoEOwSxBCcElwSyBHYEdQSzBJgEPARLBLMEPAR2BJkECQSZBIMETASDBLQEmwSbBLUEIAQ8AoYEnAS2BPUCnQSHBB4DngTWA4wDiARiBD8EnwR5BEAEYgS3BFEEoQS4BHsEUQR8BLkEYwR8BKQEuQS6BGQEjAR+BLsEjQSPBGkEjQSmBI4EaASPBJEEfwSmBIAEkASTBJAEkgSBBJEEpwSoBGwEpwSTBDUEqQSsBLwEcgS8BK4EcgSvBK0EcwS9BK8EJwSwBDsErgSxBL0EJwRKBLAEvgS/BEoEvgS/BHUESgSXBJgEwASXBFwEmASZBLQEgwR3BIQEwQTBBJoEdwSFBMEEhATCBKoCewK2BNUC9QLDBF8EnATDBIgEXwSqA8QEngSqA+sDxAT5A9YDxQTGBJ8EiQRgBMcE+AOfBMYEyASgBMkEYARhBKAEYAShBHkEygSKBMsEegR7BMwELARjBM0EowTMBIsELARjBLkEzQR9BM4EpAS6BM8EZATQBM4EfQTPBH4EZASlBNAEfQTPBLsEfgSOBNEEpQSPBI0EuwTSBI8EuwSOBNME0QTTBI4EpgSRBI8E0gTSBNQEkQTTBKYE1QTVBKYEkATWBJEE1ASQBJME1QSRBNYEpwTVBJME1wTYBKcE1gTXBJME2QTZBJMEqQTYBKgEpwSCBNoEqQTbBJQEqATbBJUElASWBNoEggRuBJUE3ATcBN0EbgTdBKwEbgRxBK0EqwSvBN4ErQTfBK4EvAS/BLIEdQTgBJgEswR2BLIE4QR2BOEEmQSaBLMESwTiBLMEmgS1BJsEtAS1BMEEIASFBCAEwQTCBOMEqgJqAv4B5ATlBHsCOwKGBGoC5ATVAuUEOwLFBNYDiATmBIkE+QPGBIkE5gTJBMcEYAT7A+cEoAT7A3oE5wSiBFIEowToBIwEiwSMBOgEugTpBNAEpQTpBKUE0QTSBLsE6gTUBNIE6gTrBNEE0wTVBOsE0wTUBOoE7ATrBNUE7QTsBNYE1ATtBNUE1wTYBNsEqATuBJUE2wSWBO8E2gSqBO8ElgTuBNwElQTdBPAErAS8BKwE8AStBN4EqwTfBLwE8ATeBK8EvQSuBN8E8QTxBLAErgSXBPIEsQSXBMAE8gS/BPMEsgTABJgE4ASZBPQEtATBBPUEmgS1BLQE9AT2BNUCtgT3BLYEnQT4A/gE6wP5BHkEYgT5BMoEeQShBPoEtwShBPsE+gT8BIoEogS3BLgEUQS4BMwEewToBIsE/QS5BKQE/gSkBM4E/gToBM8EugT/BM8E6AQABc4E0AQBBbsEzwQCBdYE7AQDBdYEAgUDBdgE1gQEBdgEAwUFBdkEBgXZBKkEBgXbBNgEBwWpBNoEBgXaBAgFBgXvBAgF2gQJBd4EvQSyBPME4QTgBLMECgWzBOIECgXhBAsFmQQMBZoE9QSaBAwF4gQLBfQEmQQNBfUEtQS1BPUEwQT0Ag4F/gGGBA8FnAS2BPcE9gSHBBAFnQQRBYgEwwSIBBEFxQSeBMQEEgXrAxIFxATrA/gEEgUTBfkDxQQTBeYE+QPHBPgE+APGBOYEFAXIBGIEnwShBMoE+wSKBBUFywQVBYoE/AT9BIsEzAS5BBYFzQTOBBcF/gQABRcFzgTPBP8EGAUBBc8EGAXpBAAF0AQZBbsEAQXpBNEEGgUZBeoEuwQaBdEE6wQZBewE6gQCBewEGQXtBBoF6wQbBe0E1wTZBBsF1wQEBQcF2AQcBdsEBwUcBe4E2wSrBB0FqgTdBB4F8ATeBB8FqwQJBb0EIAW9BLEE8gS+BCEFvwTzBCIF4QQKBeIEDAUiBQsF4QT0BA0FtQSqAuME9ALlBMIEewLkBCMFhgT2BOUE1QKcBA8FJAUQBfcEnQQkBcMEnATHBCUF+ATHBCYFJQUmBccEJwXJBCcFxwSgBCgFyQT5BGIEyAR6BMsE5wTLBBUFKQWjBCoFogS4BLcEKwW4BP0EzAQWBbkELAX9BC0F6AQsBbkE/gQuBRcFAAXtBC8FGgUDBQIFMAUbBS8F7QQEBRwFBwUxBe4EHAXvBDIFCAXcBO4EMQUzBdwEMQUzBd0E3ATvBKoEHQWrBB8FHQUfBd4ECQXwBDQF3wQ0BfEE3wQ1BfEENAUgBb0ENgW9BPIENgW+BLAEIQW/BCEF8wTgBAoFwATjBA4F9AIOBeQE/gEPBYYEIwXDBCQFNwWeBBAFhwQ4BRAFngQRBcMEOQU6BcUEEQX4BDsFEgUTBcUEOgUlBTwF+AQ9BcgExgQ9BcYEFAXnBCgFoAQ+BfsEygSiBD8F/AS3BPoEKwWiBCoFPwUrBf0EuATNBBYFowRABSwF/gT+BBcFQQUuBUEFFwVCBRgF/wTpBEMFAAVDBS4FAAUBBRgFRAVDBekERQVEBRkFAQVFBekEGgUZBUYFAgUFBRsF2QQwBQQFAwUFBQYFRwUIBUcFBgXvBEgFMgXxBDUFSQVJBbAE8QRJBSEFsATyBMAESgVLBfMEIQUKBUoFwAQMBUwFCgUiBU0FCwVNBU4FCwVOBfQECwU5BcMENwUSBTgFngQSBU8FOAVQBeYEEwVRBScFyQRRBckEKAU+BcoE+QTLBCkF5wRSBSsF+gRTBS0F/QToBC0FVAVABf4EQQVUBf8E6AQYBUIFVQVVBUQFGAVWBRkFRAVXBUUFGgVYBUYFGQUwBQIFRgUEBVkFHAVaBe8EHQVaBUgF7wQeBTQF8ARbBTYFXAXyBFwFNgXzBEsFTQXzBE0FIgVOBV0F9ARMBfUEXQX1BEwFDAX0BF0FDQX1BA0FXQUQBV4F9wQ7BU8FEgX4BDwFOwU+BV8F+wQpBRUFYAVhBfoE+wQVBWIFYAX8BGIFFQU/BWIF/AQWBSoFowQrBVMF/QQsBUAFFgVUBUIF/wRVBUIFVAUuBWMFQQVkBUQFVQVFBWUFQwVkBVYFRAVWBVgFGQUwBUYFZgVnBQQFMAVHBWgFBQUcBVkFMQVHBQgFMgVpBQkFIAU0BWoFNQU2BWkFIAVJBTUFagVpBTYFWwUhBUkFawVKBVwF8gQhBWsFSwVMBWwFCgVOBU0FbQVeBfYE9wQPBW4FJAU3BSQFbgVvBREFOQVvBToFEQU6BVAFEwVwBeYEUAUlBXEFPAUUBeYEcAVxBSUFJgVxBSYFcgVzBT0FFAUmBXQFcgUnBXQFJgXIBD0FdQV1BXYFyAT5BMgEdgXnBCkFKAUpBWAFdwVfBWEF+wRhBVIF+gRTBSsFeAUWBXkFKgVABXkFFgV6BS0FUwVBBXsFQAV6BVQFLQV8BVUFVAVDBWMFLgV8BWQFVQVXBWUFRQUaBX0FVwUaBS8FfQUbBX4FLwVmBWcFMAV/BQQFZwUbBQUFaAV/BVkFBAWABTEFWQUxBYAFMwXdBDMFgQXdBIEFHgUfBYIFHQUeBYEFNAUJBWkFHwVJBWoFawVcBYMFWwUKBWwFSgVNBUsFbQVMBYQFbAVtBYUFTgVOBYUFXQWGBeUE9gSHBQ8FIwVeBYYF9gRuBYgFNwUQBTgFXgWIBTkFNwU6BW8FiQVPBTsFigU6BYkFUAWKBTsFPAWLBRQFcAWLBXMFFAV0BScFUQU9BXMFdQViBYwFYAUrBVIFeAV7BY0FQAWOBVQFegWOBY8FVAWPBXwFVAVlBZAFQwVXBZEFZQVYBVYFZAV9BZEFVwVYBWYFRgV9BS8FfgVnBWYFkgV+BRsFkwWTBRsFaAVHBTIFlAUfBWkFggWBBWoFNAVqBZUFawVbBYMFaQWDBVwFSgVMBYUFhAVdBYUFTAXkBIcFIwWHBW4FDwWWBYYFXgWXBYgFbgVQBZgFcAV0BZkFcgV1BXMFmgU+BfkEdgUpBXcFKAWbBT4FdgWbBV8FPgWbBZwFXwWcBZ0FXwWdBWEFXwVhBZ0FngWfBYwFYgWeBVIFYQU/BZ8FYgV4BXoFUwWgBXoFeAV5BUAFjQWhBY8FjgWiBXsFQQWiBUEFYwVDBZAFYwWjBWQFfAWQBWUFkQWRBX0FpAWTBWgFpQVoBUcFlAVIBaYFMgVaBaYFSAUzBYAFpwVaBagFpgWBBTMFqQWqBVoFHQWqBR0FggWBBasFagWsBWkFgwWVBa0FawWuBWsFrQVLBWsFrgVsBYMFSgVLBa8FbQXjBLAFDgWxBcIE5QSGBbEF5QReBTgFsgU4BU8FswWYBbQFcAW0BYsFcAVxBXIFtQWaBXMFiwV3BbYFKAVgBbcFdwWMBbcFYAW4BXkFjQW5BXoFoAW5BY4FegWQBboFYwW7BZAFkQVYBWQFvAWlBX4FkwW9BX8FZwW+BWgFlAUyBaYFlAWpBTMFpwWqBagFWgWCBWkFvwWrBZUFagWDBcAFrAVLBa4FwQVsBcAFgwWvBUsFwQWvBcIFbQVtBcIFhQWFBcIFhAXDBeMEwgSyBZYFXgWzBbIFOAVvBTkFiAWKBbMFTwVxBcQFPAXFBZoFiwWZBcYFcgXHBZkFdAVRBccFdAW2BVEFKAVSBZ4FyAU/BckFnwV4BVIFyAUqBckFPwV5BckFKgW5BaAFygXLBY0FewXLBXsFzAXMBXsFogXNBaIFYwXNBWMFugWQBbsFugWjBXwFzgW8BWQFowV9BX4FzwVYBZIFZgVnBZIF0AXQBb0FZwW9BdEFfwXRBVkFfwXRBdIFWQXSBYAFWQWnBYAF0gWpBdMFgQWqBYIFvwXTBasFgQVpBawFvwWsBcAF1AXVBdQFwAVsBdUFwAXBBcIFrwWEBcIF1QWEBdUFbAWxBcMFwgTWBdcFhwXXBW4FhwWWBdgFhgWIBZcF2QXZBdoFiAXaBW8FiAXaBYkFbwU8BdsFigVQBYkFmAXEBdsFPAW1BcQFcQW0BcUFiwW1BXIFxgXHBcYFmQXcBccFUQXdBZ0FnAW3BYwF3gWdBd0F3wXfBZ4FnQWfBd4FjAXJBeAFnwV4BcgF4QWgBXgF4QW4BY0F4gXjBbkFygWNBcsF4gWOBbkF4wXkBY4F4wWOBeQFoQXOBXwFjwWRBeUFuwV9Bc8FpAWlBeYFfgVoBecFpQXoBdEFvQW+BecFaAXpBakFpwXqBb8FrAWxBYYF6wWyBbMF7AXtBZgFiQW0BZgF7QXuBcUFtAXGBe8FtQWaBcUF8AXwBXUFmgXxBdwFUQW2BfEFUQV2BfIFmwW3BbYFdwXyBZwFmwXyBd0FnAXeBfMFtwXgBd4FnwXhBfQFoAXKBaAF9AXiBfUFuAX2BY8FoQVYBbwF9wVYBfcFkgX3BdAFkgV+BeYFzwW9BdAF+AWUBfkFvgXSBfoFpwX5BZQFpgX5BaYF+wXpBacF+gX7BaYFqAWoBaoF/AWpBekF0wWqBb8F/QX8BaoF/QWrBf4FlQWVBf4FrQX+Bf8FrQXqBdQFAAasBdQF6gX/Ba4FrQXVBQAG1AWuBf8FwQXBBQEGwgXCBQEG1QWHBeQE1gXYBesFhgWXBW4FAgYCBm4F1wXYBZYFsgW1Be8FxAXtBe4FtAXGBccFAwbcBQMGxwUEBnUF8AV1BQQGBQbzBQYGtwXdBQcG3wUIBp4F3wUJBp4FCAYJBsgFngV5BQoGyQW4BQoGeQX0BeMFygX0BQsG4wUMBuIFywX1BeIFDAbkBeMFCwYMBswFDQYMBssFzAXNBcwFogUOBs4FjwUPBroFuwXOBRAGowUQBrwFowURBpEFpAX3BfgF0AXmBecFEgbmBaUF5wX4BegFvQXnBb4FEwb7BagF/AXqBf0FvwUBBgAG1QWwBRQGDgUUBuQEDgUVBtgFsgWyBewFFgaXBRcG2QWzBYoFGAaKBRkGGAYaBokF2gXbBRkGigWJBRsG7QUcBtsFxAUdBsUF7gUeBu8FxgUeBsYFHwbGBQMGHwYgBvAFxQUEBvAFIAZ2BXUFBQbyBXYFBQa3BSEGtgUGBiEGtwUiBgcG3QXdBSMGIgYkBgYG8wUlBggG3wXgBfMF3gXIBQkGJgYnBuAFyQUKBicGyQXhBSgG9AX1BQoGuAUpBuQFCwYqBg0GzAWRBREG5QXPBSsGpAUrBhEGpAXmBSwGzwUtBugF+AXnBRMGEgb5BRMGvgUuBtIF0QX5BfsFLwYvBvsFMAb6BTEG6QX7BfwFMAYxBtMF6QX9BeoFMgb/BQEGwQXDBbAF4wQUBjMG5AQzBtYF5AQWBhUGsgXsBbMFNAYYBjQGswU1BhoG2gUaBhsGiQXEBe8FNgY3Bu4F7QXvBTgGNgY5Bh0G7gXvBR4GOAbFBR0GIAbdBfIFOgY7BiEGBgYjBt0FOgYGBiQGOwY8BiQG8wUHBiUG3wXgBT0G8wUmBuEFyAUNBj4GDAY/BikGCwYqBj4GDQbkBSkGQAbkBfYFoQXkBUAG9gXMBc0FKgYPBs0FugWPBfYFDgYPBrsF5QUSBkEG5gXoBUIG0QXRBUIGLgb6BdIFLgZDBjAG/AVEBtMFMQb8Bf0FQwZDBv0FMgZEBqsF0wWrBUQG/gXqBUUGMgbqBQAGRQZGBv8F/gVGBkcG/wVFBgAGRwb/BUcGAQYBBkcGAAaXBQIGFwY1BtoF2QVIBhoGNQYcBhkG2wU3Bu0FGwY2BhwGxAXuBTcGSQZJBjkG7gUeBkoGOAbcBUsGAwbxBUsG3AXyBQUGTAYhBvEFtgU8Bk0GJAYiBk4GBwZOBiUGBwbzBT0GPAbgBU8GPQYJBggGUAYnBk8G4AVQBiYGCQZRBicGCgZSBgoG9QX0BSgGCwb1BQwGUgYoBj8GCwYMBj4GUgbNBVMGKgblBVQGDwZVBrwFEAYrBs8FLAb3BVYG+AXmBUEGLAZCBugFLQZBBhIGEwb5BVcGEwb5BVgGVwYvBlgG+QVZBjEG+gVZBkQGMQZEBkYG/gVaBrEF6wXXBdYFWwZcBusF2AVbBgIG1wUZBl0GGAZeBhoGSAZeBhsGGgYcBl0GGQY4Bl8GNgZJBmAGOQZKBl8GOAZhBh0GYAZgBh0GOQYeBmIGSgYhBmMG8QVMBmQG8gXyBWQGOgZlBiEGOwY6BmYGIwZkBmYGOgY7BiQGZQYiBiMGZgZlBiQGTQZnBiYGUAYmBmcGaAbhBSYGaAZoBmkG4QUoBuEFaQY+BioGagYPBmsGzQVUBuUFEQZsBlQGEQa8BW0G9wVtBlYG9wVWBi0G+AVCBi0GbgZvBnAGQQZvBkEGEwZXBm8GEwYwBkMGcQYyBnIGQwZEBnMGRgZFBnIGMgZFBkcGdAYzBnUG1gV1BlsG1gVcBtgFdgZ2BtgFFQYWBuwFdwYXBngG2QXsBTQGdwZ4BjUG2QV5BhwGNgY3BmAGSQZhBnoGHQZ7Bh0GegZ8BmIGHgYfBnwGHgZ9BiAGHQZ+BgUGBAbxBWMGSwYhBmUGYwZmBn8GIgY9BoAGPAZRBk8GJwYpBj8GgQaBBkAGKQZTBmoGKgZrBlMGzQWCBs4FDgaCBhAGzgWCBlUGEAYrBmwGEQa8BVUGbQZWBm4GLQZBBnAGLAaDBkIGbgb6BS4GhAb6BYQGhQZYBi8GhgaFBlkG+gUvBjAGhgYwBnEGhgaFBocGWQaHBkQGWQaHBnMGRAZDBnIGcQZzBnQGRgZFBnQGiAZFBogGcgZHBkYGdAaJBhcGAgY0BhgGigYYBl0GigY3BhsGiwYbBl4GiwaLBowGNwaMBmAGNwY2Bl8GjQZgBo4GYQZfBkoGjQZhBo4GegZ7Bn0GHQZ9BgQGIAYfBgMGjwYDBksGjwZ9Bn4GBAZ+BkwGBQZjBpAGSwZMBn4GkQaRBmQGTAZjBmUGkgZmBmQGkwaUBpIGZQZNBpQGZQaUBk0GlQZ/BpYGIgaWBk4GIgaXBpUGTQY8BpcGTQaYBgoGUgZRBgoGmAYoBoEGPwaZBvYFQAaaBlMGawb2BZsGDgabBoIGDgZvBpwGcAadBkIGgwZCBp0GLgZYBp4GVwaEBi4GnQZzBocGnwZyBogGcQZzBqAGdAZ0BqAGiAZcBloG6wV2BhUGoQaiBokGAgYVBhYGoQYWBncGoQY1BngGowajBkgGNQakBkgGowakBl4GSAZ5BjYGpQY2Bo0GpQZgBowGjgZKBmIGjQaNBmIGpgZ8Bh8GjwZ/BmYGpwaABpcGPAYlBlAGCAY9Bk8GqAapBk8GUQZpBqoGKAZTBqsGagarBlMGmgZrBg8GrAZUBq0GDwYPBq0GrAZUBmwGrQYrBiwGrgZtBq8GVgauBiwGsAZWBq8GbgYsBnAGsAaxBpwGVwacBm8GVwZXBp4GsQaGBp4GWAayBoUGhAZxBrMGhgaFBrIGhwayBp8GhwafBrQGcwagBnMGtAaiBgIGWwaJBngGFwa1BjQGigZ5Bl0GHAakBosGXgalBo0GtgZ6Bo4GtwZiBrgGpgZ8BrgGYgaPBksGuQaQBrkGSwaQBmMGugaTBqcGZgaVBrsGlAanBpYGfwa8BoAGPQa9BlAGJQZRBpgGqQYoBqoGgQZSBj4Gvga+Bj4Gaga+BmoGqwaZBkAGgQaZBr8G9gVrBsAGmga/BpsG9gWsBsEGawbCBmwGKwZtBlUGwwZtBsMGxAYrBq4GwgbEBq8GbQavBsUGbgZuBsUGgwacBrAGcAaDBsYGnQZxBscGswbIBp8GsgaIBscGcQa0BscGiAagBrQGiAbJBngGiQbKBqEGdwZ3BjQGygbLBjQGtQamBrYGjQbMBrcGjga4Bs0GpgbMBnoGtwbOBnoGzAbOBnsGegbPBrgGfAbPBnwGjwaQBroGuQZkBpEG0Aa6BmMGkgbQBpMGZAaTBtEGpwbSBpYGpwa7BpUGlwaWBtIG0waABtQGlwaWBtUGTga9BiUGTgaoBrwGPQbWBmcGUAbWBmgGZwapBqgGTwZoBtcGaQbYBmkG1waqBmkG2AZSBr4GmAaqBtkGgQaZBoEG2QbaBqsGmgbZBtsGmQbaBpoGwAbBBsAGawaCBpsG3AbcBlUGggbDBlUG3AZsBsIGrQbdBp0GxgbeBrEGngayBoQGnQayBp0G3QaGBt4GngazBt4GhgafBsgGtAbfBokGogbKBuAGoQZ4BuEGowZ5BooGXQZ5BuIGigaLBqQG4wa2BqYGzQbNBrgG5AblBnsGzgZ9BnsG5gbPBo8GuQbmBn4GfQbnBpIGlAbnBpQGuwboBrsGlwaXBukG6AbUBukGlwbTBtUGlgbVBr0GTga9BtYGUAbqBqgGqQbWBtcGaAbaBsAG6waZBtsG7AaZBuwGvwasBu0GwQatBu4GrAbEBsUGrwawBu8GrgacBu8GsAbFBsYGgwaxBu8GnAbwBu8GsQbxBvAGsQaxBt4G8QbyBrIG3QayBvIGyAbzBt4GswbHBvMGswbIBvQGtAa0BvQGxwb1BqEG4AbfBskGiQajBvYG9wajBvcGpAZ5BvgG4gb4BnkGpQaMBosG4waMBuMG+QaOBvoGzAbMBvoG+wb7Bs4GzAbkBrgG/Aa4Bs8G/AblBuYGewb9Bn4G5gb9BpEGfgbQBpEG/Qa6BpIG/gbSBv8G0wbUBgAHAQeABgAH1Aa8BgAHgAa8BqgG6gaYBr4GAge+BqsGAgfaBgIHqwbbBtkGAwcEB9oG6wYFB+wG2wbtBqwG7gabBgYH3AbCBu4GrQYHB8IGrgauBu8GBwfFBggHxgYJB90GxgbdBgkH8gbzBvEG3gbIBvIGCgfIBgoH9Ab0BvMGxwZ2BgsHXAaiBlsGDAcMB98GogZ2BqEGDQcNB6EG9QbgBsoGDgcPB3gGyQZ4Bg8H4QbhBvYGowaKBhAHtQb3BuMGpAaMBhEHjgYRB/oGjgYSB7kGugaTBtAG0QbRBtIGpwa7BugG5wboBukG1Ab/BhMH0wYTB9UG0wapBhQH6gaYBhQHqQYVBxQHmAaYBgIHFQfYBhYHqgaqBgMH2QYEBwIH2gYFB9sGAwftBsAGwQbcBhcHwwYXB8QGwwYXB8UGxAYYB8UGFwcHB+8G8AbFBhgHCAcIBwkHxgYZB/AG8QYKB/IGCQf0BgoH8wZbBnUGGgcaBwwHWwYNBwsHdgYbBxwH3wYcB8kG3wbJBhwHDwfLBrUGEAcQB4oG4gb5BhEHjAalBrYGHQceB80G5Ab8Bh4H5AbOBvsGHwcfB+UGzgbPBiAH/AYhB+YG5Qa5BiIHzwYiB7kGEgcSB7oG/gbRBiMH0gb/BtIGJAclBxMH/wbWBr0GJgfWBtgG1waqBhYHAwcFBwMHJwcEB+sGKAcoB+sGKQcFByoH7AbABikH6wbtBikHwAabBr8GKwfuBiwH7QYrBwYHmwbcBgYHFwctB+4GwgYHBy0HwgbwBhkHLgcIBwoHCQcZB/EGLwfzBgoHLwfzBi8H8QYzBjAHdQYaB3UGMAcLB1oGXAYMBxsH3wYOB8oGNAYOBzQGywa2Bs0GHQceBx0HzQb7BvoGMQf7BjEHHwciBzIHzwbnBv4GkgYzByMH0QYjByQH0gY0B+gG1AYlB/8GJAc0B9QGAQfVBhMHNQfVBjUHvQY2B9YGJgfYBtYGNgcqBwUHJwe/BuwGKwcHBzcHLQcuBzcH8AbwBjcHBwc4BxgHFwc5BxgHOAcYBzkHCAc5BzoHCAcZBy8HLgcIBzoHCgc6By8HCgc7B7AFwwU8BzAHMwY9B7EFWgYLBz0HWgYNB/UGPgc/B/UG4AY+B/UGPwfgBg4HPwfhBkAH9gZBB/cG9gb4BkIH4gbiBkIHEAdBB+MG9wZCB/gGpQbjBkMH+QZCB6UGRAelBh0HRAceB/wGIAfPBjIHIAfmBiEH/QbQBv0GRQdGB9AGRQfRBtAGMwdHB/4G5wboBkcH5wboBjQHRwc0BwEHSAdJBxMHJQcAB0oHAQe8BksHAAc1B0wHvQbqBksHvAa9BkwHJgdLB+oGTQcUB00H6gZOB00HFAdOBxQHFQfYBjYHFgcVBwIHTwdPBwIHBAcWBycHAwcoB08HBAcqBycHUAdRBygHKQdRBykHUgcqB1MH7AZUB1IHKQfsBlMHKwftBlQHKQftBiwHVAcGBysHVQfuBlYHLAdXBwYHVQctB1YH7gYGB1cHFwctBzcHVgcXB1cHOAcuB1gHNwcvB1gHLgdZBxQGsAVaB1kHsAVZBzwHMwZZBzMGFAZbBzsHwwVbB8MFsQU9B1sHsQUcB1wHDwddBz8HDgfLBhAHXgdAB18H9gZBB0MH4wZDBxEH+QYRB2AH+gYeB2EHHQdgBzEH+gYeByAHYgdjBx8HMQcgBzIHZAdlByEH5QYiB2YHMgdFB/0GIQcSB2cHIgdoBxIH/gYzB9AGRgdHB2gH/gYkB2kHJQc0B0gHagcBB0oHSAcAB0sHawdsBzYHJgcVB08HTgcoB20HTwdtBygHUQdQB1MHKgdTB1AHbgc3B28HVgdXB3AHOAc5BzgHcAdYB3EHNwc6BzkHcAc6B3AHcgdyB3EHWAc6B3IHLwcvB3IHWAc+BwsHDQdzBxsHDAdzBxwHGwc/B3QHPgfhBnUHQAdEBx0HYQdjB3YHHwcfB2UH5QZ2B2UHHwdmByIHZwckByMHaQdJByUHaQdqB0gHSgdqB0oHdwd4BxMHSQcTB3gHNQdrB0oHAAc1B3gHeQc1B3kHTAcmB0wHbAd6BxYHNgdPB3sHTgcWB3oHfAcWB3wHJwd8B1AHJwcrB1MHVQdUBywHfQdWB30HLAdvB30HVgdXB1UHfgdwB1cHfgdxB38HbwdxB28HNwdxB3IHfwdaB7AFOwcLBz4HdAdcBxwHcwddBw4HgAeBB+EGDwcPB1wHgQfLBoAHDgfhBoEHdQdeB4AHywZeBxAHggdfB0EH9gaDBxEHQweDB2AHEQdiB2EHHgdjBzEHhAeFB2IHIAeGB3YHYweFByAHZAcyB2YHZAdlB4cHIQeHB0UHIQcSB4gHZweJB0YHRQdoB4gHEgeJB4oHRgeKBzMHRgcjBzMHigeLB0cHNAdqB4sHNAdJB2kHjAd4B0kHjAdNB2sHSwdNB04HjQdsB44HNgeOB3oHNgd7B40HTgdPB20HewdRB1IHjwePB1IHVAeQB28Hfwd+B5EHcAdwB5EHkgdwB5IHkweTB5AHfwdyB5MHfwdyB3AHkweUBwwHGgcMB5QHcwc/B5UHdAc/B10HlQcQB5YHggdCB5YHEAdCB5cHlgeDB0MHQQeXB0IHRAeYB5cHRAdgB4QHMQeGB2MHhAeHB4kHRQeZB4gHaAeZB2gHRweaByMHigeLB5kHRwcjB5sHaQdKB5wHdwd4B4wHnQeeB5wHSgd4B50HeQdKB2sHngdMB3kHnwdMB58HbAdrB00HoAeNB6AHTQd8B3oHjgd8B24HUAdRB48HbQdTB24HoQdTB6EHogdUB6MHjwekB6MHVAdTB6IHVQdUB6UHpAelB1QHfQdVB6IHpgd+B1UHpgeRB34HpgdvB6UHfQeQB6UHbwcaBzAHlAeVBz0HCwd0B5UHCwdzB5QHpwdcB3MHpwdeB6gHgAdAB6kHXweqB0EHXwdfB6kHqgeqB4MHQQdEB2EHmAdiB4UHYQeGB4QHqwesB4UHZAesB2QHrQeHB2UHrgeaB5sHIwd3B4sHagdpB68HjAeNB7AHoAd7B7AHjQexB3wHjgeyB3sHbQexB24HfAdtB48HsgexB6EHbgeyB48HoweRB7MHkgeTB5IHsweTB7MHkAe0B1wHpwddB7UHlQe2B7UHXQeBB1wHtAeAB7YHXQdAB3UHtwe4B6gHXgdAB7cHqQeCB7gHXgeDB6oHuQe6B2AHgwe5B7oHgwe7B5gHYQdgB7oHhAe6B6sHhAdhB4UHvAerB70HhgeGB74HdgeGB70Hvge/B60HZAd2B74HZQdmB78HZAdmB8AHvwdlB74HwQdlB8EHrgdnB8AHZgeJB4cHwgeJB8IHigfDB4gHmQeKB8IHmgfEB5kHiwdpB5sHxQfEB4sHdwfFB68HaQd3B5wHxAeMB68HxgedB4wHxgd5B50HxwdrB8gHngd5B8cHnwfHB8kHnwdrB8oHyAegB8oHawdsB58HyQdsB8kHjgeyB7AHewexB8sHoQehB8sHogfMB6IHywfMB6MHpAfNB6IHzAfNB8wHpAemB6IHzQelB80HpAezB6YHzQeRB6YHswfNB6UHkAezB80HkAfOBzAHPAfPB1sHPQcwB84HlAeVB88HPQenB5QHzge1B88HlQeBB7QH0AeAB9EHtgd1B4EH0Ae4B9EHgAe3B3UH0AeoB7gHgAe3B9IHqQepB9IHqgeWB9MHggeXB9MHlge7B5cHmAdhB7wHuwe6B70HqwesB7wHhQfUB8AHZweIB9QHZwfCB4cHrgfDB9QHiAfEB8MHmQeaB8UHmwecB54H1QewB8oHoAeOB8kH1gfXB8oHsAeOB9YHsQfYB7EH1gfZB9cHsAeyB9kHsAfaB9kHsgexB9gHywfYB8wHywejB9oHsgfMB9oHowfPBzsHWwfbB6cHzge0B6cH2we2B9wHtQfcB7YH0Qe0B9sH0AeCB90HuAeCB9MH3QfeB9MHlwe7B94HlwffB7oHuQffB70HugfgB6wHrQe+B70H4Qe/B+AHrQeuB8EH4gfjB8IHrgfjB5oHwgfjB+QHmgfEB+UHwwfkB8UHmgfFB8YHrwfVB8QHnAfmB50HxgfnB50H5gfoB9UHngedB+cH6QedB+oHxwedB+kH6gfrB+gHngfIB+sHngfqB8kHxwfIB8oH6wfJB+oH7AfXB+0HygfWB8kH7gfuB8kH7AfvB+0H1wfYB9YH7gfZB+8H1wfwB9kH2gfYB/AHzAfMB/AH2gdaB/EHWQfyB/EHWgfzB/IHWgfzB1oHOwdZB/QHPAfxB/QHWQf1B/MHOwc7B88H9QfOBzwH9Af1B88HtQf2B/UHtQf3B84H9AfcB/YHtQfbB84H9wfcB/gH9gfbB/cH0Af4B9wH0Qf5B7cH0Ae4B/gH0Qe3B/kH0gfTB/oH3QeqB9IH+wfeB/oH0wf8B6oH+we5B6oH/Af8B98HuQe7B7wH3gffB/0HvQe8B6wH4Ae+B+EH/ge+B+IHwQfiB74H/gf/B8AH1AfjB64H4gcACP8H1AfDBwAI1AflBwAIwwfkBwEIxQcCCOUHxAcBCMYHxQfEB9UHAggBCOYHxgfoBwMI1QcECAMI6AfoB+sHBAjKBwUI6wfsB+oHBgjsBwYIBwgICAUIygftBwgIygcHCAkI7AfuB+wHCQjYB+4HCgjYBwoICwjZBwsICgjZBwoI7wfwB9gHCwjwBwsI2QfyBwwI8QfyB/MHDAjxBw0I9AcNCPEHDAjzB/UHDAj3B/QHDQj2BwwI9QcOCPcHDQj3Bw8I0Af5B9AHDwgQCPgHuAfSB/kHEQjdBxAIuAf7B9IHEQjeBxII+gffB/wH/Qe8BxMI3gfgBxMIvAf9B+EHvQfhBxQI/gcVCL8HwAfAB/8HFQgWCOMH4gfjBxYIFwjjBxcI5AflBwIIAAjkBxcIAQjVBwMIAgjpB+cH5gfpBwYI6gcJCAcIGAjtBxgICAjuBwkICggKCAkI7wfvBwkI7Qf2Bw4IDAgOCA0IDAgPCPcHDggPCA4IGQgZCA4I9gcZCPYH+AcQCBkI+Af5Bw8IGggbCBAI3Qf7BxEIHAgdCBsI3QcdCN0H+gf7BxwIHggSCB0I+gf8B/sHHgjeBx8IEgggCPwHHgj8ByAI/QcTCB8I3gf9ByAI4QcgCBQI4QfgByEIEwi/ByEI4AciCCEIvwcWCOIH/gf+ByMIFgi/BxUIIggkCBUI/wcXCBYIJQgmCBcIJQgACCQI/wcnCCQIAAgCCCcIAAgXCCYIKAgpCCcIAggBCBcIKAjmBwEIKAgoCCoI5gcpCAMIKggDCCkIAgjpB+YHKwgrCOYHKggrCCoIBAgECCoIAwgGCOkHKwgGCCsILAjrBysIBAgsCCsI6wcsCOsHBQgGCCwILQgtCCwIBQgHCAYILQgICC0IBQgYCAcILQgYCC0ICAgJCBgI7QcaCA8IGQgaCBkIEAgRCPkHGggRCBoILgguCBoIEAguCBAIGwgRCC4ILwgcCBEILwgeCBwIMAgxCB0IEggxCBIIHwgyCDEIHwggCB4IMAggCDAIMwgTCDIIHwgjCCAIMwgUCCAIIwghCDIIEwj+BxQIIwgjCDQIFgg1CCIIFQgWCDQIJQgkCDUIFQg2CCgIJgg2CCcIKQgoCDYIKggqCDYIKQgvCC4IGwgdCC8IGwg3CBwILwgwCBwINwgdCDcILwg3CB0IMQg4CDcIMQg4CDEIMgg5CDMIMAgzCDkIIwg5CDgIMgghCDkIMggiCDkIIQgiCDoIOQg6CCMIOQg6CDQIIwg6CCIINQglCDQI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`},c9={p:[.24,.7,.16],r:[.3,.94,.3],n:[0,1.6,.22],b:[.3,.96,.44],q:[.3,1.2,.58],k:[.3,1.26,.68]},l9=.8,u9=.7,d9=Math.PI/2-.6,f9=(e,t=4,n=40)=>new cg(function(e,t){let n=e.map(([e,t])=>new U(e,t)),r=[];for(let e=0;e<n.length-1;e++){let[i,a]=[n[e],n[e+1]];if(i.equals(a))continue;let o=e>0&&!n[e-1].equals(i)?n[e-1]:i.clone().multiplyScalar(2).sub(a),s=e+2<n.length&&!n[e+2].equals(a)?n[e+2]:a.clone().multiplyScalar(2).sub(i),c=(e,t)=>.5*(2*i[t]+(a[t]-o[t])*e+(2*o[t]-5*i[t]+4*a[t]-s[t])*e*e+(3*i[t]-o[t]-3*a[t]+s[t])*e**3);for(let e=0;e<t;e++)r.push(new U(Math.max(0,c(e/t,`x`)),c(e/t,`y`)));e+2<n.length&&n[e+2].equals(a)&&r.push(a.clone(),a.clone())}return r.push(n[n.length-1]),r}(e,t),n),p9=(e,t,n)=>new mg(t,n,8,40).rotateX(Math.PI/2).translate(0,e,0),m9=(e,t,n,r,i=14)=>new pg(e,i*2,i).translate(t,n,r);function h9(e){let t=Uint8Array.from(atob(e),e=>e.charCodeAt(0)),[n,r]=new Uint32Array(t.buffer,0,2),i=Float32Array.from(new Int16Array(t.buffer,8,n*3),e=>e/8e3),a=new Uint16Array(t.buffer,8+n*6,r),o=Float32Array.from(new Int8Array(t.buffer,8+n*6+r*2,n*3),e=>e/120),s=new nu;return s.setAttribute(`position`,new ol(i,3)),s.setAttribute(`normal`,new ol(o,3)),s.setAttribute(`uv`,new ol(Float32Array.from({length:n*2},(e,t)=>i[Math.floor(t/2)*3+t%2]),2)),s.setIndex(new ol(Uint16Array.from(a),1)),s}var g9=[[0,0],[.47,0],[.47,0],[.49,.03],[.49,.09],[.47,.125],[.47,.125],[.435,.135],[.42,.175],[.4,.24]];function _9(e,t,n,r,i=1){let a=document.createElement(`canvas`);a.width=e,a.height=e,t(a.getContext(`2d`),e);let o=new ep(a);return o.colorSpace=n,o.wrapS=m,o.wrapT=m,o.repeat.set(i,i),o.anisotropy=Math.min(8,r),o.needsUpdate=!0,o}function eS(e){let t=e;return()=>{t|=0,t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function tS(e,t,n,r,i,a,o=!1){let s=eS(a);e.fillStyle=n,e.fillRect(0,0,t,t);for(let n=0;n<40;n++){let n=s()*t,r=s()*t,a=(.12+s()*.25)*t,o=e.createRadialGradient(n,r,0,n,r,a),c=s()>.5;o.addColorStop(0,c?`rgba(255,255,255,${i*.5})`:`rgba(0,0,0,${i*.5})`),o.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=o,e.fillRect(0,0,t,t)}if(o){e.strokeStyle=r,e.lineWidth=1;for(let n=0;n<220;n++){let n=s()*t,r=s()*t,i=6+s()*18,a=s()*Math.PI*2;e.globalAlpha=.08+s()*.12,e.beginPath(),e.moveTo(n,r),e.lineTo(n+Math.cos(a)*i,r+Math.sin(a)*i),e.stroke()}e.globalAlpha=1}else{e.strokeStyle=r;for(let n=0;n<7;n++){e.globalAlpha=.09+s()*.14,e.lineWidth=.8+s()*2.2,e.beginPath();let n=s()*t,r=s()*t;e.moveTo(n,r);for(let i=0;i<8;i++)n+=(s()-.35)*(t*.22),r+=(s()-.35)*(t*.22),e.lineTo(n,r);e.stroke()}e.globalAlpha=1}e.strokeStyle=`rgba(0,0,0,0.18)`,e.lineWidth=6,e.strokeRect(3,3,t-6,t-6),e.strokeStyle=`rgba(255,255,255,0.08)`,e.lineWidth=2,e.strokeRect(7,7,t-14,t-14)}function nS(e,t){let n=t<0?0:255;return`#${[1,3,5].map(r=>{let i=parseInt(e.slice(r,r+2),16);return Math.round(i+(n-i)*Math.abs(t)).toString(16).padStart(2,`0`)}).join(``)}`}function rS(e,t,n=null){let r=e===`cardboard`,i=e===`gothic`?{lightBase:`#A9BCE6`,lightVein:`#E8EEFF`,darkBase:`#1B3A8A`,darkVein:`#C9973A`,floorBase:`#0A1230`,floorLine:`#16224A`}:e===`ice`?{lightBase:`#C2DBEE`,lightVein:`#7AA8CC`,darkBase:`#1C3557`,darkVein:`#4AA8D8`,floorBase:`#0C1729`,floorLine:`#1A3152`}:{lightBase:`#DFD0B7`,lightVein:`#9B876C`,darkBase:`#7B6854`,darkVein:`#4C3F31`,floorBase:`#26211D`,floorLine:`#38302A`},a=n?{...i,lightBase:nS(n.light,-.12),lightVein:nS(n.light,-.42),darkBase:nS(n.dark,-.3),darkVein:nS(n.dark,.12)}:i,o=_9(256,(e,t)=>tS(e,t,a.lightBase,a.lightVein,.14,101,r),gn,t),s=_9(256,(e,t)=>tS(e,t,a.darkBase,a.darkVein,.16,202,r),gn,t),c=_9(256,(e,t)=>{let n=eS(303);e.fillStyle=`#808080`,e.fillRect(0,0,t,t);for(let r=0;r<650;r++){let r=Math.floor(105+n()*50);e.fillStyle=`rgb(${r},${r},${r})`,e.fillRect(n()*t,n()*t,2+n()*5,2+n()*5)}},``,t),l=_9(512,(e,t)=>{let n=eS(404);e.fillStyle=a.floorBase,e.fillRect(0,0,t,t);let r=t/4;for(let t=0;t<4;t++)for(let i=0;i<4;i++){let a=(n()-.5)*14;e.fillStyle=a>0?`rgba(255,255,255,${a/260})`:`rgba(0,0,0,${-a/180})`,e.fillRect(t*r+2,i*r+2,r-4,r-4)}e.strokeStyle=a.floorLine,e.lineWidth=3;for(let n=0;n<=4;n++)e.beginPath(),e.moveTo(n*r,0),e.lineTo(n*r,t),e.stroke(),e.beginPath(),e.moveTo(0,n*r),e.lineTo(t,n*r),e.stroke()},gn,t,7),u=_9(128,(e,t)=>{let n=t/2,r=e.createRadialGradient(n,n,n*.15,n,n,n*.92);r.addColorStop(0,`rgba(0,0,0,0.65)`),r.addColorStop(.55,`rgba(0,0,0,0.32)`),r.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=r,e.fillRect(0,0,t,t)},gn,t);return{lightTileMap:o,darkTileMap:s,stoneBumpMap:c,floorMap:l,contactShadowMap:u,dispose:()=>{o.dispose(),s.dispose(),c.dispose(),l.dispose(),u.dispose()}}}var iS=`abcdefgh`,aS=new W,oS=new W,$=new W,sS=new W,cS=new W,lS=new W,uS=new W,dS=new W,fS=new W,pS=new W,mS=new K,hS=new K,gS=new K(8037580),_S=new K(0x9bc4e8),eC=new K(0xa7c0dc),tC=new K(1779259),nC=new la,rC=new ai,iC=new W,aC=new to,oC=new dv,sC=new U;function cC(e,t,n=0){let r=e.charCodeAt(0)-97,i=parseInt(e[1],10)-1,a=r-3.5,o=3.5-i;return t.set(a,n,o)}var lC={p:{style:`pawn_step`,duration:.32,arcHeight:.2},n:{style:`knight_hop`,duration:.52,arcHeight:1.25},b:{style:`bishop_glide`,duration:.54,arcHeight:.3},r:{style:`rook_roll`,duration:.95,arcHeight:0},q:{style:`queen_sweep`,duration:.64,arcHeight:.52,trailHex:0xf0c04a,trailWidth:.44},k:{style:`king_march`,duration:.56,arcHeight:.13}},uC=.2,dC=31,fC=250,pC=40,mC=45,hC=26,gC=.5,_C=.28,ew={brilliant:{duration:1.3,height:1.15,turns:2},great:{duration:.95,height:.7,turns:1}},tw=({fen:e,orientation:t,themeId:n,pieceFinish:r=`theme_default`,fogOfWarEnabled:f=!1,fogViewerColor:p=`w`,visibleSquares:m=null,selectedSquare:h,legalTargetSquares:g,captureTargetSquares:_,lastMove:v,threatRadarEnabled:y,threats:b,bestMoveArrow:x,premoveOrigin:S=null,queuedPremove:C=null,touchMoveLockedSquare:w=null,dojoGuide:T=null,tacticalMotif:E=null,highlightFocus:D=null,voiceAmbiguousSquares:O=[],voiceConfirmSquare:k=null,guidedAuraSquare:A=null,boardColor:j=`theme`,isTitleMode:M,resetCameraNonce:ee,onSquareClick:N})=>{let P=d.useRef(null),[te,ne]=d.useState({x:0,y:0,visible:!1}),[re,ie]=d.useState(!1),[ae,oe]=d.useState(!1),se=d.useRef(N);se.current=N;let F=d.useRef({fen:e,orientation:t,themeId:n,boardColor:j,pieceFinish:r,fogOfWarEnabled:f,fogViewerColor:p,visibleSquares:m,selectedSquare:h,legalTargetSquares:g,captureTargetSquares:_,lastMove:v,threatRadarEnabled:y,threats:b,bestMoveArrow:x,premoveOrigin:S,queuedPremove:C,touchMoveLockedSquare:w,dojoGuide:T,tacticalMotif:E,highlightFocus:D,voiceAmbiguousSquares:O,voiceConfirmSquare:k,guidedAuraSquare:A,isTitleMode:M});F.current={fen:e,orientation:t,themeId:n,boardColor:j,pieceFinish:r,fogOfWarEnabled:f,fogViewerColor:p,visibleSquares:m,selectedSquare:h,legalTargetSquares:g,captureTargetSquares:_,lastMove:v,threatRadarEnabled:y,threats:b,bestMoveArrow:x,premoveOrigin:S,queuedPremove:C,touchMoveLockedSquare:w,dojoGuide:T,tacticalMotif:E,highlightFocus:D,voiceAmbiguousSquares:O,voiceConfirmSquare:k,guidedAuraSquare:A,isTitleMode:M};let ce=d.useRef(null);d.useEffect(()=>{let e=P.current;if(!e)return;let t=function(){try{let e=document.createElement(`canvas`),t=e.getContext(`webgl2`)||e.getContext(`webgl`);if(!t)return!0;let n=t.getExtension(`WEBGL_debug_renderer_info`),r=n?n.UNMASKED_RENDERER_WEBGL:t.RENDERER,i=String(t.getParameter(r)||``);return t.getExtension(`WEBGL_lose_context`)?.loseContext(),/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(i)}catch{return!0}}(),n=typeof window<`u`&&typeof window.matchMedia==`function`?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,r=!!n?.matches,i=e=>{if(r=e.matches){J=0,oc=0,sc=0,gc=`idle`,V.length=0,si.active=!1,ri.visible=!1,oi.visible=!1,gi.active=!1,li.visible=!1,fi.visible=!1,hi.visible=!1,na.active=!1,ta.visible=!1,ua.active=!1,sa.visible=!1,ca.visible=!1,eo.active=!1,_a.visible=!1,ro.active=!1,no.visible=!1;for(let e=0;e<gr;e++)ei[e].active=!1,iC.set(0,0,0),nC.compose(oS.set(0,-10,0),rC.identity(),iC),_r.setMatrixAt(e,nC);_r.instanceMatrix.needsUpdate=!0,ic=0,id(),ml(!0),mf()}else F.current.isTitleMode&&!t&&_f()};n?.addEventListener?.(`change`,i);let u;try{u=new c5({antialias:!t,powerPreference:`high-performance`,alpha:!1})}catch{oe(!0);return}u.outputColorSpace=gn,u.toneMapping=4,u.toneMappingExposure=1;let d=t?1:Math.min(window.devicePixelRatio||1,2.5);u.setPixelRatio(d),u.shadowMap.enabled=!t,u.shadowMap.type=2,u.shadowMap.autoUpdate=!1;let f=Math.max(e.clientWidth,300),p=Math.max(e.clientHeight,300);u.setSize(f,p,!1),u.domElement.style.width=`100%`,u.domElement.style.height=`100%`,u.domElement.style.display=`block`,u.domElement.style.touchAction=`none`,e.appendChild(u.domElement);let m=new ds,h=new n2(u),g=h.fromScene(new m7,.04).texture;m.environment=g,m.environmentIntensity=.6,h.dispose();let _=new s0(40,f/p,.1,80),v=new t7(_,u.domElement);v.enableDamping=!t,v.dampingFactor=.07,v.enablePan=!1,v.minDistance=5.4,v.maxDistance=17.5,v.minPolarAngle=.18,v.maxPolarAngle=Math.PI/2.22,v.target.set(0,.25,0);let y=new p1(8099268,2300434,.72);m.add(y);let b=new m0(0xffd29d,2.35);b.position.set(8,9.5,2.5),b.castShadow=!t,b.shadow.mapSize.set(1024,1024),b.shadow.camera.near=2,b.shadow.camera.far=28,b.shadow.camera.left=-6.5,b.shadow.camera.right=6.5,b.shadow.camera.top=6.5,b.shadow.camera.bottom=-6.5,b.shadow.bias=-5e-4,b.shadow.normalBias=.02,m.add(b);let x=new m0(7049942,1.35);x.position.set(-7.5,6.5,-7.5),m.add(x);let S=new l0(0xffe1a6,0,18,Math.PI/6.2,.68,1.35);S.position.set(0,7.2,0),S.castShadow=!1,m.add(S),m.add(S.target);let C={keyColor:new K(0xffd29d),keyIntensity:2.35,rimColor:new K(7049942),rimIntensity:1.35,hemiSky:new K(8099268),hemiGround:new K(2300434),hemiIntensity:.72,torchColor:new K(0xff9436),torchIntensity:3.2,fogColor:new K(724244),fogDensity:.032},w=[[-4.65,-4.65],[4.65,-4.65],[-4.65,4.65],[4.65,4.65]],T=[],E=[],D=new ns;m.add(D);let O=[],k=e=>(O.push(e),e),A=k(new ug(64,64));A.rotateX(-Math.PI/2);let j=k(new o_({color:0xffffff,roughness:.85,metalness:.08})),M=new Z(A,j);M.position.y=-.46,M.receiveShadow=!0,m.add(M);let ee=new ns;m.add(ee);let N=k(new o_({color:1645866,roughness:.55,metalness:.28})),te=k(new o_({color:0xd4af37,roughness:.25,metalness:.85})),re=new Z(k(new ip(9.6,.24,9.6)),N);re.position.y=-.39,re.receiveShadow=!0,ee.add(re);let ie=new Z(k(new ip(8.95,.22,8.95)),N);ie.position.y=-.17,ie.receiveShadow=!0,ee.add(ie);let ae=k(new ip(8.34,.055,.14)),le=k(new ip(.14,.055,8.06)),ue=new Z(ae,te);ue.position.set(0,.015,-4.1);let de=new Z(ae,te);de.position.set(0,.015,4.1);let fe=new Z(le,te);fe.position.set(-4.1,.015,0);let pe=new Z(le,te);pe.position.set(4.1,.015,0),ee.add(ue,de,fe,pe);let me=k(new op(.18,.28,.72,8)),he=k(new op(.28,.16,.18,8)),ge=k(new lg(.13,1)),_e=k(new X({color:0xffb85c}));for(let[e,t]of w){let n=new Z(me,N);n.position.set(e,-.06,t),n.castShadow=!0,n.receiveShadow=!0,D.add(n);let r=new Z(he,te);r.position.set(e,.36,t),D.add(r);let i=new Z(ge,_e);i.position.set(e,.54,t),D.add(i),E.push(i);let a=new d0(0xff9436,3.2,8.5,2);a.position.set(e,.85,t),m.add(a),T.push(a)}let et=k(new ip(.985,.08,.985)),tt=k(new o_({color:0xffffff,roughness:.44,metalness:.06})),nt=k(new o_({color:0xffffff,roughness:.4,metalness:.12})),rt=k(new ug(1,1));rt.rotateX(-Math.PI/2);let it=k(new X({visible:!1})),at=[],ot=new _d(et,tt,32),st=new _d(et,nt,32),ct=new la,lt=new W;for(let e of[ot,st])e.count=0,e.receiveShadow=!0,e.frustumCulled=!1,ee.add(e);for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=iS[t]+String(e+1),r=(e+t)%2==1?ot:st;cC(n,lt,-.04),r.setMatrixAt(r.count++,ct.setPosition(lt));let i=new Z(rt,it);cC(n,i.position,.01),i.userData={square:n},ee.add(i),at.push(i)}let ut=new ns;m.add(ut);let dt=k(new ug(.94,.94));dt.rotateX(-Math.PI/2);let ft=k(new ap(.15,20));ft.rotateX(-Math.PI/2);let pt=k(new dg(.35,.44,28));pt.rotateX(-Math.PI/2);let mt=k(new X({color:0xd4af37,transparent:!0,opacity:.42,depthWrite:!1})),ht=k(new X({color:0xd4af37,transparent:!0,opacity:.24,depthWrite:!1})),gt=k(new X({color:0xd4af37,transparent:!0,opacity:.72,depthWrite:!1})),_t=k(new X({color:0xe58f2a,transparent:!0,opacity:.85,depthWrite:!1})),en=k(new X({color:0xca3431,transparent:!0,opacity:.78,depthWrite:!1})),I=k(new X({color:0xca3431,transparent:!0,opacity:.48,depthWrite:!1})),tn=k(new X({color:0xa6e22e,transparent:!0,opacity:.9,depthWrite:!1})),nn=k(new X({color:0xe11d48,transparent:!0,opacity:.36,depthWrite:!1})),rn=k(new X({color:0xf43f5e,transparent:!0,opacity:.48,depthWrite:!1})),L=k(new X({color:0xfda4af,transparent:!0,opacity:.78,depthWrite:!1})),an=k(new dg(.39,.465,8));an.rotateX(-Math.PI/2),an.rotateY(Math.PI/8);let R=k(new dg(.315,.358,8));R.rotateX(-Math.PI/2);let on=k(new X({color:0xc9a243,transparent:!0,opacity:.24,depthWrite:!1})),sn=k(new X({color:9402953,transparent:!0,opacity:.92,depthWrite:!1})),cn=k(new X({color:0xf4d36e,transparent:!0,opacity:.9,depthWrite:!1})),ln=k(new X({color:0xf59e0b,transparent:!0,opacity:.3,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),un=k(new X({color:0xfbbf24,transparent:!0,opacity:.95,depthWrite:!1})),dn=k(new X({color:0xe8c967,transparent:!0,opacity:.24,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),fn=k(new X({color:0xf7df84,transparent:!0,opacity:.9,depthWrite:!1})),pn=k(new X({color:0xfff3c4,transparent:!0,opacity:.65,depthWrite:!1})),mn=k(new dg(.37,.45,4));mn.rotateX(-Math.PI/2),mn.rotateY(Math.PI/4);let hn=(e,t)=>k(new X({color:e,transparent:!0,opacity:t,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),_n={gold:hn(0xe8c967,.24),cyan:hn(5040857,.22),emerald:hn(5428874,.22),amber:hn(0xe58f2a,.26)},er={gold:hn(0xf4d97c,.72),cyan:hn(8186596,.68),emerald:hn(8318632,.68),amber:hn(0xf5a94c,.78)},tr=hn(1813926,.13),nr=hn(8186596,.92),rr=hn(0xe58f2a,.16),ir=hn(0xffa94d,.94),ar=function(){let e=[],t=t=>(e.push(t),t),n=t(new ap(.42,20));n.rotateX(-Math.PI/2);function r(e,n,r){let i=a9(n);for(let e of n)e.dispose();return function(e,t){let[n,r,i]=c9[t],a=e.attributes.position;for(let e=0;e<a.count;e++){let t=a.getY(e);t>n&&a.setY(e,t>=r?t-i:n+(t-n)*(r-n-i)/(r-n))}}(i,e),t(i.rotateY(r).scale(l9,u9,l9))}let i=new Map;return{geometries:e,buildPieceMesh:function(e,t,a,o,s){let c=new ns;c.userData={pieceType:e,pieceColor:t};let l=new Z(n,s);l.position.y=.008,l.renderOrder=1,c.add(l),c.userData.shadowMesh=l;let{body:u,trim:d}=function(e,t){let n=e===`n`?e+t:e,a=i.get(n);if(!a){let{body:o,trim:s}=function(e){let t=p9(.128,.445,.03);switch(e){case`p`:return{body:[f9([[0,0],[.42,0],[.42,0],[.44,.03],[.44,.085],[.42,.12],[.42,.12],[.385,.13],[.36,.19],[.27,.33],[.19,.5],[.155,.66],[.17,.74]]),m9(.235,0,1,0)],trim:[p9(.128,.4,.03),f9([[.17,.73],[.265,.755],[.265,.785],[.17,.82],[0,.82]])]};case`r`:return{body:[f9([...g9,[.33,.36],[.275,.52],[.255,.8],[.27,.98]]),h9(s9.r)],trim:[t,f9([[.27,.97],[.345,.995],[.345,1.03],[.29,1.06]]),p9(1.125,.362,.018)]};case`n`:return{body:[f9([...g9,[.375,.3],[.36,.35]]),h9(s9.n)],trim:[t,f9([[.36,.34],[.405,.36],[.405,.395],[.35,.42],[0,.42]])]};case`b`:return{body:[f9([...g9,[.31,.38],[.225,.58],[.175,.82],[.185,1]]),h9(s9.b)],trim:[t,f9([[.185,.99],[.3,1.02],[.3,1.055],[.2,1.09],[.2,1.09],[.235,1.115],[.235,1.135],[.17,1.16]]),m9(.066,0,1.755,0,9)]};case`q`:return{body:[f9([...g9,[.33,.36],[.245,.58],[.195,.86],[.185,1.1],[.2,1.24]]),f9([[.17,1.4],[.2,1.5],[.265,1.64],[.345,1.8],[.345,1.8],[.33,1.815],[.27,1.8],[.2,1.74]]),f9([[.22,1.735],[.17,1.83],[.06,1.88],[0,1.885]])],trim:[t,p9(.265,.385,.017),f9([[.2,1.23],[.325,1.26],[.325,1.3],[.21,1.335],[.21,1.335],[.25,1.36],[.25,1.385],[.18,1.41]]),...Array.from({length:9},(e,t)=>{let n=2*Math.PI*(t+.5)/9;return m9(.047,.318*Math.cos(n),1.835,.318*Math.sin(n),6)}),m9(.072,0,1.935,0,9)]};case`k`:return{body:[f9([...g9,[.34,.36],[.265,.58],[.215,.88],[.205,1.14],[.22,1.3]]),f9([[.19,1.46],[.215,1.55],[.275,1.72],[.325,1.86],[.325,1.86],[.315,1.885],[.24,1.93],[.1,1.975],[0,1.985]])],trim:[t,p9(.265,.385,.017),f9([[.22,1.29],[.345,1.32],[.345,1.36],[.23,1.395],[.23,1.395],[.27,1.42],[.27,1.445],[.2,1.47]]),p9(1.865,.318,.022),m9(.055,0,2,0,8),new ip(.085,.32,.07).translate(0,2.17,0),new ip(.245,.085,.07).translate(0,2.195,0)]}}}(e),c=e===`n`?d9+(t===`w`?0:Math.PI):0;a={body:r(e,o,c),trim:r(e,s,c)},i.set(n,a)}return a}(e,t);for(let e of[new Z(u,a),new Z(d,o)])e.castShadow=!0,e.receiveShadow=!0,c.add(e);return c},dispose:()=>{for(let t of e)t.dispose()}}}(),or=k(new o_({color:0xd8ccb5,roughness:.42,metalness:.1}));for(let e of[or,tt,nt])e.envMap=g,e.envMapIntensity=.2;let sr=k(new o_({color:0xd4af37,roughness:.24,metalness:.84})),cr=k(new o_({color:1909296,roughness:.3,metalness:.32})),z=k(new o_({color:0xc99c38,roughness:.26,metalness:.8})),B=k(new X({color:0xffffff,transparent:!0,opacity:.55,depthWrite:!1})),lr=new ns;m.add(lr);let ur=new Map,V=[],dr=new ns;m.add(dr);let fr=function(){let[e,t]=g7(128),n=_7(7741);t.clearRect(0,0,128,128);let r=t.createRadialGradient(64,64,10,64,64,66.56);r.addColorStop(0,`rgba(12, 14, 24, 0.94)`),r.addColorStop(.55,`rgba(18, 21, 38, 0.86)`),r.addColorStop(.85,`rgba(26, 22, 48, 0.55)`),r.addColorStop(1,`rgba(7, 13, 32, 0.0)`),t.fillStyle=r,t.fillRect(0,0,128,128);for(let e=0;e<16;e++){let r=20+n()*88,i=20+n()*88,a=12+n()*24,o=t.createRadialGradient(r,i,2,r,i,a);o.addColorStop(0,e%2==0?`rgba(124, 92, 214, 0.24)`:`rgba(65, 78, 128, 0.2)`),o.addColorStop(1,`rgba(0,0,0,0)`),t.fillStyle=o,t.beginPath(),t.arc(r,i,a,0,Math.PI*2),t.fill()}let i=new ep(e);return i.colorSpace=gn,i.needsUpdate=!0,i}(),pr=k(new ug(1.18,1.18));pr.rotateX(-Math.PI/2);let mr=k(new X({map:fr,transparent:!0,opacity:.88,depthWrite:!1})),hr=k(new X({map:fr,transparent:!0,opacity:.52,depthWrite:!1})),H=new Map;for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=iS[t]+String(e+1),r=new ns;cC(n,r.position,0);let i=new Z(pr,mr);i.position.y=.06,i.renderOrder=4,r.add(i);let a=new Z(pr,hr);a.position.y=.36,a.rotation.y=(e*8+t)%4*(Math.PI*.5),a.scale.setScalar(1.08),a.renderOrder=5,r.add(a),r.visible=!1,dr.add(r),H.set(n,r)}let gr=104,_r=new _d(k(new lg(.082,0)),k(new o_({color:0xffffff,roughness:.28,metalness:.65,emissive:2760458,emissiveIntensity:.45})),104);_r.frustumCulled=!1,m.add(_r);let ei=Array.from({length:104},()=>({active:!1,pos:new W,vel:new W,rot:new W,rotVel:new W,life:0,maxLife:1,scale:0,gravity:9.5}));iC.set(0,0,0),nC.compose(aS.set(0,-10,0),rC.identity(),iC),mS.setHex(0xe2c36b);for(let e=0;e<104;e++)_r.setMatrixAt(e,nC),_r.setColorAt(e,mS);_r.instanceMatrix.needsUpdate=!0,_r.instanceColor&&(_r.instanceColor.needsUpdate=!0);let ti=k(new dg(.32,.46,36));ti.rotateX(-Math.PI/2);let ni=k(new X({color:0xf4cf65,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1})),ri=new Z(ti,ni);ri.visible=!1,ri.renderOrder=6,m.add(ri);let U=k(new dg(.18,.26,32));U.rotateX(-Math.PI/2);let ai=k(new X({color:0xfff0b3,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1})),oi=new Z(U,ai);oi.visible=!1,oi.renderOrder=6,m.add(oi);let si={active:!1,life:0,maxLife:.48,maxScale:2.9},G=k(new op(.28,.42,4.8,20,1,!0)),ci=k(new X({color:3528396,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2})),li=new Z(G,ci);li.visible=!1,li.renderOrder=7,m.add(li);let ui=k(new op(.09,.14,4.9,14,1,!0)),di=k(new X({color:0xfff2c6,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2})),fi=new Z(ui,di);fi.visible=!1,fi.renderOrder=8,m.add(fi);let pi=k(new dg(.22,.48,6));pi.rotateX(-Math.PI/2);let mi=k(new X({color:0xe8c967,transparent:!0,opacity:0,depthWrite:!1,blending:2})),hi=new Z(pi,mi);hi.visible=!1,hi.renderOrder=7,m.add(hi);let gi={active:!1,life:0,maxLife:.42},_i=k(new mg(.26,.045,8,24));_i.rotateX(Math.PI/2);let ea=k(new X({color:0xffd75e,transparent:!0,opacity:0,depthWrite:!1,blending:2})),ta=new Z(_i,ea);ta.visible=!1,ta.renderOrder=9,m.add(ta);let na={active:!1,life:0,maxLife:.92},ra=k(new ap(1.18,32));ra.rotateX(-Math.PI/2);let ia=k(new X({color:0xffd57d,transparent:!0,opacity:0,depthWrite:!1,blending:2})),aa=new Z(ra,ia);aa.visible=!1,aa.renderOrder=3,m.add(aa);let oa=k(new X({color:0xe6c36a,transparent:!0,opacity:0,depthWrite:!1,blending:2})),sa=new Z(pi,oa);sa.visible=!1,sa.renderOrder=7,m.add(sa);let ca=new Z(pi,oa);ca.visible=!1,ca.renderOrder=7,m.add(ca);let ua={active:!1,life:0,maxLife:.58},da=k(new X({color:0xf5d76e,transparent:!0,opacity:0,depthWrite:!1,blending:2})),fa=new Z(pi,da);fa.visible=!1,fa.renderOrder=8,m.add(fa);let pa={active:!1,life:0,maxLife:.62},ma=-1,ha=k(new dg(.32,.82,22,1,-1.05,2.1));ha.rotateX(-Math.PI/2);let ga=k(new X({color:0x9cf7f2,transparent:!0,opacity:0,side:2,depthWrite:!1,blending:2})),_a=new Z(ha,ga);_a.visible=!1,_a.renderOrder=9,m.add(_a);let eo={active:!1,life:0,maxLife:.44,baseAngle:0},to=k(new o_({color:0xfff3d4,emissive:5240554,emissiveIntensity:1.25,roughness:.25,metalness:.35,transparent:!0,opacity:0,depthWrite:!1})),no=ar.buildPieceMesh(`p`,`w`,to,to,B);no.traverse(e=>{e.material===B&&(e.visible=!1),e.castShadow=!1,e.receiveShadow=!1}),no.visible=!1,m.add(no);let ro={active:!1,life:0,maxLife:.44,x:0,z:0},io=new Float32Array(33),ao=new Float32Array(33),oo=k(new nu);oo.setAttribute(`position`,new ol(io,3));let so=k(new nu);so.setAttribute(`position`,new ol(ao,3));let co=k(new sf({color:6092526,transparent:!0,opacity:0,depthWrite:!1,blending:2})),lo=k(new sf({color:0xffd966,transparent:!0,opacity:0,depthWrite:!1,blending:2})),uo=new hf(oo,co),fo=new hf(so,co),po=new hf(oo,lo),mo=new hf(so,lo);po.position.y=.04,mo.position.y=.04,[uo,fo,po,mo].forEach(e=>{e.visible=!1,e.renderOrder=9,e.frustumCulled=!1,m.add(e)});let ho=k(new dg(.32,.46,28));ho.rotateX(-Math.PI/2);let go=k(new X({color:7272430,transparent:!0,opacity:0,depthWrite:!1,blending:2})),_o=new Z(ho,go),es=new Z(ho,go);_o.visible=!1,es.visible=!1,_o.renderOrder=8,es.renderOrder=8,m.add(_o),m.add(es);let ts=k(new ug(1,.068));ts.rotateX(-Math.PI/2);let rs=k(new ug(1,.24));rs.rotateX(-Math.PI/2);let is=k(new X({color:0xff9aa2,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2})),as=k(new X({color:0xe62938,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2})),os=new Z(ts,is),ss=new Z(rs,as);os.visible=!1,ss.visible=!1,os.renderOrder=9,ss.renderOrder=8,m.add(ss),m.add(os);let cs=k(new X({color:0xff3b47,transparent:!0,opacity:0,depthWrite:!1,blending:2})),ls=new Z(ho,cs),fs=new Z(ho,cs);ls.visible=!1,fs.visible=!1,ls.renderOrder=8,fs.renderOrder=8,m.add(ls),m.add(fs);let ps=k(new X({color:0xfff4cf,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2})),ms=k(new X({color:0xf4c84d,transparent:!0,opacity:0,depthWrite:!1,blending:2,side:2})),hs=new Z(ts,ps),gs=new Z(rs,ms);hs.visible=!1,gs.visible=!1,hs.renderOrder=9,gs.renderOrder=8,m.add(gs),m.add(hs);let _s=k(new X({color:8186596,transparent:!0,opacity:0,depthWrite:!1,blending:2})),ec=new Z(ho,_s);ec.visible=!1,ec.renderOrder=8,m.add(ec);let q={active:!1,kind:``,life:0,maxLife:1.4,jitterTimer:0,origin:new W,targetA:new W,targetB:new W,rayDist:1};function tc(e,t,n,r){let i=e.getAttribute(`position`),a=n.x-t.x,o=n.z-t.z,s=Math.hypot(a,o)||1,c=-o/s,l=a/s;for(let e=0;e<11;e++){let n=e/10,u=.62+Math.sin(n*Math.PI)*(.42+s*.05),d=Math.sin(n*Math.PI),f=e===0||e===10?0:(Math.random()*2-1)*r*d,p=e===0||e===10?0:(Math.random()*2-1)*r*.5*d;i.setXYZ(e,t.x+a*n+c*f,u+p,t.z+o*n+l*f)}i.needsUpdate=!0}function nc(){q.active=!1,q.kind=``,uo.visible=!1,fo.visible=!1,po.visible=!1,mo.visible=!1,_o.visible=!1,es.visible=!1,os.visible=!1,ss.visible=!1,ls.visible=!1,fs.visible=!1,hs.visible=!1,gs.visible=!1,ec.visible=!1}let rc=-1,ic=0,ac=0,J=0,oc=0,sc=0,cc=[],lc=0,uc=!1,dc=!1,fc=0,pc=0,mc=0,hc=0,gc=`idle`,_c=0,el=0,tl=7.2,nl=0,rl=5.4,il=null,al=null,sl=null,cl=null,ul=-1,dl=``,fl=``;function Y(e,t,n,i,a,o,s,c=0,l=0,u=0,d=.72,f=9.5,p=.56){if(r)return;mS.setHex(i);let m=0;for(let r=0;r<104&&m<a;r++){let i=(ac+r)%104,a=ei[i];a.active=!0,a.pos.set(e+(Math.random()-.5)*.24,t+Math.random()*.16,n+(Math.random()-.5)*.24);let h=Math.random()*Math.PI*2,g=s*(.45+Math.random()*.85);a.vel.set(Math.cos(h)*g+c*u*(.7+Math.random()*.6),o*(.55+Math.random()*.75),Math.sin(h)*g+l*u*(.7+Math.random()*.6)),a.rot.set(Math.random()*6.28,Math.random()*6.28,Math.random()*6.28),a.rotVel.set((Math.random()-.5)*12,(Math.random()-.5)*12,(Math.random()-.5)*12),a.life=0,a.maxLife=p+Math.random()*.34,a.scale=d*(.75+Math.random()*.65),a.gravity=f,_r.setColorAt(i,mS),m++}ac=(ac+m)%104,_r.instanceColor&&(_r.instanceColor.needsUpdate=!0),ic=Math.min(104,ic+m),_f()}function pl(){let e=pc,t=hc,n=F.current.themeId===`cardboard`,r=1-e*.78,i=1-t*.34,a=1-t*.45;mS.copy(C.keyColor).lerp(eC,t*.72),b.color.copy(mS),b.intensity=C.keyIntensity*r*i,x.color.copy(C.rimColor),x.intensity=C.rimIntensity*(1-e*.72)*(1+t*.12),y.color.copy(C.hemiSky),y.groundColor.copy(C.hemiGround),y.intensity=C.hemiIntensity*(1-e*.72)*(1-t*.14),mS.copy(C.torchColor).lerp(gS,t*.88),hS.copy(C.torchColor).lerp(_S,t*.88),_e.color.copy(hS);let o=n?C.torchIntensity*.35:C.torchIntensity;for(let e=0;e<T.length;e++)T[e].color.copy(mS),T[e].intensity=o*r*a;m.fog instanceof us&&(mS.copy(C.fogColor).lerp(tC,t*.78),m.fog.color.copy(mS),m.fog.density=C.fogDensity+t*.017+e*.012),S.intensity=e*14.5,aa.visible=e>.02,ia.opacity=e*.28}function ml(e=!1){let{lastMove:t,isTitleMode:n}=F.current,i=!n&&t?.isCheckmate?1:0,a=!n&&!t?.isCheckmate&&t?.isDraw?1:0;fc=i,mc=a,i>0&&t&&(cC(t.to,$,0),S.position.set($.x,7.4,$.z),S.target.position.set($.x,.1,$.z),S.target.updateMatrixWorld(),aa.position.set($.x,.019,$.z)),e||r?(pc=fc,hc=mc,pl(),mf()):(Math.abs(pc-fc)>.005||Math.abs(hc-mc)>.005)&&_f()}let hl=k(new ug(1,1));hl.rotateX(-Math.PI/2);let gl=[];for(let e=0;e<hl.attributes.position.count;e++){let t=+(hl.attributes.position.getZ(e)>0);gl.push(1,1,1,t)}hl.setAttribute(`color`,new ll(gl,4));let _l=k(new X({vertexColors:!0,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1})),eu=new Z(hl,_l);eu.visible=!1,eu.renderOrder=3,m.add(eu);let tu={from:new W,angle:0,width:.3,fading:!1};function ru(e){let t=Math.max(.01,Math.hypot(e.x-tu.from.x,e.z-tu.from.z));eu.position.set((e.x+tu.from.x)/2,.04,(e.z+tu.from.z)/2),eu.scale.set(tu.width,1,t)}let iu=[],au=new Set,ou=new W;function su(e,t,n,r,i,a,o=0){au.delete(e),iu.push({group:e,baseX:e.position.x,baseZ:e.position.z,dirX:t,dirZ:n,life:-o,duration:r,slide:i,vanish:a,heavy:!a&&o===0,landed:!1}),_f()}function cu(e){let{x:t,z:n}=e.to;switch(e.style){case`pawn_step`:Y(t,.06,n,0xa89c86,5,.9,.6,0,0,0,.36,4,.3);break;case`knight_hop`:fu(e.targetSquare,0xc9b27a,1.35,.36),Y(t,.08,n,0xb8a88c,14,1.9,1.3,0,0,0,.5,7,.42),J=Math.max(J,.28);break;case`bishop_glide`:fu(e.targetSquare,3528396,1.25,.42,0xd8fffa),Y(t,.3,n,8386028,12,1,1.5,0,0,0,.42,-.8,.6);break;case`rook_roll`:fu(e.targetSquare,0xb98a55,1.5,.34,0xe0c9a0),Y(t,.08,n,0xa58f74,18,1.4,1.2,e.dirX,e.dirZ,1.8,.62,7.5,.46),J=Math.max(J,.36);break;case`queen_sweep`:fu(e.targetSquare,0xf0c04a,2,.5,0xb58cff),Y(t,.4,n,0xf6d365,14,2.3,1.7,0,0,0,.5,3.2,.62),Y(t,.4,n,0xb58cff,10,1.8,2,0,0,0,.46,2.6,.66),J=Math.max(J,.2);break;case`king_march`:fu(e.targetSquare,0xd4af37,1.1,.4)}}let lu=null,uu=null;function du(e){if(!e.classification||e.isCheckmate)return;if(V.length>0){lu=e;return}lu=null;let{x:t,z:n}=cC(e.to,aS,0),i=ur.get(e.to),a=ew[e.classification];switch(i&&a&&!r&&(uu={group:i,life:0,...a},_f()),e.classification){case`brilliant`:pu(e.to,1813926,0xe6fffc,0xf6d365,.95),fu(e.to,3729626,3.6,.85,0xf6d365),Y(t,.45,n,3729626,34,4.6,3.2,0,0,0,.8,5.2,1),Y(t,.6,n,0xf6d365,22,2.2,3.8,0,0,0,.66,2.2,1.2),J=Math.max(J,.35);break;case`great`:fu(e.to,8369376,2.5,.65,0xffffff),Y(t,.35,n,9225458,22,2.4,2.8,0,0,0,.6,3.4,.85);break;case`best`:fu(e.to,0x9cc63c,1.6,.55,0xe4f7b8);break;case`excellent`:fu(e.to,4171892,1.6,.55,0xc9f2dc);break;case`good`:fu(e.to,9875339,1.1,.42,0xc8d6c0);break;case`book`:Y(t,.4,n,0xc8a679,8,.7,1.2,0,0,0,.4,-.7,.8);break;case`inaccuracy`:fu(e.to,0xf0c15c,1.3,.5,7033632);break;case`mistake`:fu(e.to,0xe58f2a,1.8,.5,5910280),Y(t,.5,n,0xe58f2a,12,1.8,.8,0,0,0,.5,9,.5),J=Math.max(J,.34);break;case`blunder`:fu(e.to,0xe0322e,2.9,.6,4851720),Y(t,.6,n,0xca3431,28,3.2,1.6,0,0,0,.72,10,.7),J=Math.max(J,.72)}}function fu(e,t=0xf4cf65,n=2.85,i=.48,a=0xfff0b3){r||(cC(e,$,.032),ri.position.copy($),ri.scale.set(.35,1,.35),ni.color.setHex(t),ni.opacity=.95,ri.visible=!0,oi.position.set($.x,.036,$.z),oi.scale.set(.2,1,.2),ai.color.setHex(a),ai.opacity=.9,oi.visible=!0,si.active=!0,si.life=0,si.maxLife=i,si.maxScale=n,_f())}function pu(e,t,n,i,a=.42){r||(cC(e,$,.03),li.position.set($.x,2.4,$.z),ci.color.setHex(t),ci.opacity=.72,li.scale.set(1,1,1),li.visible=!0,fi.position.set($.x,2.45,$.z),di.color.setHex(n),di.opacity=.95,fi.scale.set(1,1,1),fi.visible=!0,hi.position.set($.x,.035,$.z),mi.color.setHex(i),mi.opacity=.95,hi.scale.set(.75,1,.75),hi.rotation.z=0,hi.visible=!0,gi.active=!0,gi.life=0,gi.maxLife=a,_f())}function mu(e,t){r||(cC(e,$,.034),sa.position.copy($),sa.scale.set(.7,1,.7),sa.rotation.z=0,sa.visible=!0,Y($.x,.14,$.z,0xd8c38a,10,1.9,1.8,0,0,0,.56,8.8,.48),t?(cC(t,sS,.034),ca.position.copy(sS),ca.scale.set(.7,1,.7),ca.rotation.z=Math.PI/6,ca.visible=!0,Y(sS.x,.14,sS.z,0xa8bfd6,10,1.9,1.8,0,0,0,.56,8.8,.48)):ca.visible=!1,oa.opacity=.95,ua.active=!0,ua.life=0,ua.maxLife=.58,J=Math.max(J,.24),_f())}function hu(e,t,n){r||(cC(e,$,.52),_a.position.copy($),eo.baseAngle=Math.atan2(t,n)-.9,_a.rotation.set(.28,eo.baseAngle,.34),_a.scale.set(.45,.45,.45),ga.opacity=.95,_a.visible=!0,eo.active=!0,eo.life=0,eo.maxLife=.44,Y($.x,.38,$.z,0xa7f3f0,18,1.55,1.45,t,n,.8,.74,-1.35,.78),Y($.x,.24,$.z,0xd9e8f5,12,1.15,1.1,0,0,0,.62,-.95,.72),J=Math.max(J,.28),_f())}function gu(e,t,n){if(fl===n||(fl=n,ml(r),r))return;uc=!1,sc=1.5,oc=0,fu(e,0xffc84a,4.4,.95,0xd93636),function(e){r||(cC(e,$,1.05),ta.position.copy($),ta.scale.set(.6,.6,.6),ea.opacity=1,ta.visible=!0,na.active=!0,na.life=0,na.maxLife=.95,Y($.x,1.08,$.z,0xffd75e,30,2.35,2.25,0,0,0,.92,.72,1.45),Y($.x,.85,$.z,0xe84848,16,1.95,1.95,0,0,0,.72,.85,1.35))}(t);let i=ur.get(t);if(i){let n=cC(e,aS,0),r=cC(t,oS,0),a=Math.hypot(r.x-n.x,r.z-n.z)||1;su(i,(r.x-n.x)/a,(r.z-n.z)/a,.85,.12,!1)}let{x:a,z:o}=cC(t,aS,0),s=i?.userData.pieceColor;ur.forEach((e,n)=>{if(n===t||e.userData.pieceColor!==s||!e.visible)return;let r=e.position.x-a,i=e.position.z-o,c=Math.hypot(r,i)||1;su(e,r/c,i/c,.62,.1,!1,.55+c*.13)}),cc=[{at:.55,sq:t},{at:1.15,sq:e},{at:1.7,sq:t}],lc=0,J=.95,F.current.isTitleMode||(_u(),cC(t,sS,.45),fS.copy(uS).lerp(sS,.88),pS.copy(lS).sub(fS),tl=Math.min(8,Math.max(5.4,Math.hypot(pS.x,pS.z)*.6)),nl=Math.atan2(pS.x,pS.z),rl=Math.min(5.4,Math.max(3.6,lS.y*.5)),el=0,il=null,al=null,gc=`checkmate_orbit`),_f()}function _u(){gc===`idle`&&(lS.copy(il??_.position),uS.copy(al??v.target))}function ed(e){if(r)return;e.victim&&=(su(e.victim,e.dirX,e.dirZ,.42,.55,!0),void 0);let t=s[F.current.themeId];if(cC(e.targetSquare,aS,.42),e.style===`knight_leap`)fu(e.targetSquare,0xf4cf65,2.95,.5),Y(aS.x,.35,aS.z,0xf4cf65,16,4.4,3.2,0,0,0,.82,10.5,.58),Y(aS.x,.25,aS.z,t.particleHex,14,3.1,2.7,0,0,0,.72,11.2,.5),J=Math.max(J,.54);else if(e.style===`rook_charge`)Y(aS.x,.32,aS.z,0xff9436,16,2.6,2.1,e.dirX,e.dirZ,3.4,.78,9.2,.62),Y(aS.x,.22,aS.z,t.particleHex,14,1.9,2.3,e.dirX,e.dirZ,2.2,.88,10.8,.54),J=Math.max(J,.46);else if(e.style===`beam_strike`){let t=F.current.lastMove?.piece===`q`;pu(e.targetSquare,t?0xd4af37:3528396,t?0xfff5cf:0xd8fffa,t?0xf6d365:5696996,.42),Y(aS.x,.48,aS.z,t?0xf4cf65:3528396,22,4.8,2.6,0,0,0,.74,7.8,.64),J=Math.max(J,t?.5:.36)}else e.style===`heavy_strike`&&(Y(aS.x,.38,aS.z,t.particleHex,22,3,1.4,e.dirX,e.dirZ,4.2,.76,10.5,.55),J=Math.max(J,.34));if(e.isCheckmate){let t=e.defeatedKingSquare??e.targetSquare,n=`${F.current.fen}|${e.targetSquare}`;gu(e.targetSquare,t,n)}else e.capturedPiece===`q`&&(fu(e.targetSquare,0xe8c967,3.2,.58),function(e,t){F.current.isTitleMode||r||(gc===`idle`&&(lS.copy(_.position),uS.copy(v.target)),cC(e,sS,.45),fS.copy(uS).lerp(sS,.42),dS.copy(lS).lerp(sS,.22),dS.y=Math.max(4.4,dS.y),il=null,al=null,gc=`zoom_in`,_c=.62,oc=.28,_f())}(e.targetSquare,!1),J=Math.max(J,.72))}function td(e){let t=s[e],n=o(F.current.boardColor);m.background=new K(t.bg3dHex),m.fog=new us(t.fogHex,.032),sl&&sl.dispose(),sl=rS(e,u.capabilities.getMaxAnisotropy(),n),tt.map=sl.lightTileMap,tt.bumpMap=sl.stoneBumpMap,tt.bumpScale=e===`cardboard`?.018:.01,tt.needsUpdate=!0,nt.map=sl.darkTileMap,nt.bumpMap=sl.stoneBumpMap,nt.bumpScale=e===`cardboard`?.018:.01,nt.needsUpdate=!0,j.map=sl.floorMap,j.bumpMap=sl.stoneBumpMap,j.bumpScale=.015,j.needsUpdate=!0,B.map=sl.contactShadowMap,B.needsUpdate=!0,N.color.set(n?n.frame:t.frameHex),te.color.setHex(t.trimHex),te.roughness=e===`cardboard`?.72:.25,te.metalness=e===`cardboard`?.08:.84,or.color.setHex(t.whitePieceHex),or.roughness=t.whiteRoughness,or.metalness=t.whiteMetalness,or.bumpMap=sl.stoneBumpMap,or.bumpScale=e===`cardboard`?.012:.004,or.needsUpdate=!0,sr.color.setHex(t.whitePieceTrimHex),sr.roughness=e===`cardboard`?.7:.22,sr.metalness=e===`cardboard`?.1:.85,cr.color.setHex(t.blackPieceHex),cr.roughness=t.blackRoughness,cr.metalness=t.blackMetalness,cr.bumpMap=sl.stoneBumpMap,cr.bumpScale=e===`cardboard`?.012:.004,cr.needsUpdate=!0,z.color.setHex(t.blackPieceTrimHex),z.roughness=e===`cardboard`?.7:.24,z.metalness=e===`cardboard`?.1:.82,C.keyColor.setHex(t.keyLightHex),C.keyIntensity=t.keyLightIntensity,C.rimColor.setHex(t.rimLightHex),C.rimIntensity=t.rimLightIntensity,C.hemiSky.setHex(t.hemiSkyHex),C.hemiGround.setHex(t.hemiGroundHex),C.hemiIntensity=t.hemiIntensity,C.torchColor.setHex(t.torchHex),C.torchIntensity=t.torchIntensity,C.fogColor.setHex(t.fogHex),D.visible=e!==`cardboard`,pl(),nd(F.current.pieceFinish),mf()}function nd(e){cl&&=(cl.dispose(),null);let n=F.current.themeId,i=s[n];if(e===`theme_default`){or.map=null,or.emissiveMap=null,or.emissive.setHex(0),or.emissiveIntensity=0,or.color.setHex(i.whitePieceHex),or.roughness=i.whiteRoughness,or.metalness=i.whiteMetalness,or.bumpMap=sl?.stoneBumpMap??null,or.bumpScale=n===`cardboard`?.012:.004,or.needsUpdate=!0,sr.color.setHex(i.whitePieceTrimHex),sr.roughness=n===`cardboard`?.7:.22,sr.metalness=n===`cardboard`?.1:.85,sr.needsUpdate=!0,cr.map=null,cr.emissiveMap=null,cr.emissive.setHex(0),cr.emissiveIntensity=0,cr.color.setHex(i.blackPieceHex),cr.roughness=i.blackRoughness,cr.metalness=i.blackMetalness,cr.bumpMap=sl?.stoneBumpMap??null,cr.bumpScale=n===`cardboard`?.012:.004,cr.needsUpdate=!0,z.color.setHex(i.blackPieceTrimHex),z.roughness=n===`cardboard`?.7:.24,z.metalness=n===`cardboard`?.1:.82,z.needsUpdate=!0,mf();return}let a=function(e,t){if(e===`theme_default`)return null;let n=[],r=e=>(n.push(e),e),i=()=>{for(let e of n)e.dispose()};if(e===`weathered_marble`){let n=t9(`#F0EAE0`,`#DDD3C2`,`#8B8175`,`#B9AE9E`,`#575046`,101),a=t9(`#282A33`,`#191B22`,`#757B8C`,`#494E5C`,`#0A0B0F`,202),o=t9(`#888888`,`#787878`,`#525252`,`#a8a8a8`,`#303030`,303);return{id:e,whiteMap:r(e9(n,!0,t,2)),blackMap:r(e9(a,!0,t,2)),whiteEmissiveMap:null,blackEmissiveMap:null,bumpMap:r(e9(o,!1,t,2)),bumpScale:.012,whiteColorHex:0xffffff,blackColorHex:0xffffff,whiteRoughness:.34,blackRoughness:.28,whiteMetalness:.06,blackMetalness:.12,whiteEmissiveHex:0,blackEmissiveHex:0,whiteEmissiveIntensity:0,blackEmissiveIntensity:0,whiteTrimHex:0xc9a86a,blackTrimHex:0xb69558,trimRoughness:.3,trimMetalness:.78,pulseSpeed:0,pulseAmplitude:0,dispose:i}}if(e===`molten_obsidian`){let n=n9(`#CFC4B6`,`#AEA090`,`#FFE499`,`#FF9924`,404),a=n9(`#1A1419`,`#0F0B10`,`#FFD27A`,`#FF4D14`,505);return{id:e,whiteMap:r(e9(n.albedo,!0,t,2)),blackMap:r(e9(a.albedo,!0,t,2)),whiteEmissiveMap:r(e9(n.emissive,!0,t,2)),blackEmissiveMap:r(e9(a.emissive,!0,t,2)),bumpMap:r(e9(a.bump,!1,t,2)),bumpScale:.018,whiteColorHex:0xffffff,blackColorHex:0xffffff,whiteRoughness:.38,blackRoughness:.22,whiteMetalness:.18,blackMetalness:.36,whiteEmissiveHex:0xffa63b,blackEmissiveHex:0xff5a18,whiteEmissiveIntensity:.85,blackEmissiveIntensity:1.45,whiteTrimHex:0xf4b942,blackTrimHex:0xe86b24,trimRoughness:.22,trimMetalness:.88,pulseSpeed:2.3,pulseAmplitude:.28,dispose:i}}if(e===`celestial_jade`){let n=i9(`#D9F6EA`,`#9CD9C1`,`#F0FFF9`,`#5CA88E`,606),a=i9(`#1B6855`,`#0D352B`,`#3CC7A1`,`#071E18`,707);return{id:e,whiteMap:r(e9(n,!0,t,2)),blackMap:r(e9(a,!0,t,2)),whiteEmissiveMap:null,blackEmissiveMap:null,bumpMap:null,bumpScale:.004,whiteColorHex:0xffffff,blackColorHex:0xffffff,whiteRoughness:.16,blackRoughness:.14,whiteMetalness:.12,blackMetalness:.18,whiteEmissiveHex:1460796,blackEmissiveHex:735276,whiteEmissiveIntensity:.16,blackEmissiveIntensity:.22,whiteTrimHex:0xe6c35c,blackTrimHex:0xd4af37,trimRoughness:.18,trimMetalness:.92,pulseSpeed:0,pulseAmplitude:0,dispose:i}}if(e===`astral_silver`){let n=r9(`#EEF4FF`,`#C5D4EA`,`#FFFFFF`,`#7D93B3`,808),a=r9(`#324461`,`#1D293D`,`#7693BD`,`#0E1522`,909);return{id:e,whiteMap:r(e9(n.albedo,!0,t,2)),blackMap:r(e9(a.albedo,!0,t,2)),whiteEmissiveMap:null,blackEmissiveMap:null,bumpMap:r(e9(n.bump,!1,t,2)),bumpScale:.008,whiteColorHex:0xffffff,blackColorHex:0xffffff,whiteRoughness:.18,blackRoughness:.22,whiteMetalness:.9,blackMetalness:.84,whiteEmissiveHex:1582653,blackEmissiveHex:792880,whiteEmissiveIntensity:.12,blackEmissiveIntensity:.14,whiteTrimHex:0xf4f8ff,blackTrimHex:9287403,trimRoughness:.14,trimMetalness:.96,pulseSpeed:0,pulseAmplitude:0,dispose:i}}if(e===`eclipse_onyx`){let n=n9(`#DFD7F0`,`#BFB3DB`,`#F2E7FF`,`#A855F7`,1010),a=n9(`#19142B`,`#0E0B1A`,`#E9D5FF`,`#8B5CF6`,1111);return{id:e,whiteMap:r(e9(n.albedo,!0,t,2)),blackMap:r(e9(a.albedo,!0,t,2)),whiteEmissiveMap:r(e9(n.emissive,!0,t,2)),blackEmissiveMap:r(e9(a.emissive,!0,t,2)),bumpMap:r(e9(a.bump,!1,t,2)),bumpScale:.014,whiteColorHex:0xffffff,blackColorHex:0xffffff,whiteRoughness:.26,blackRoughness:.2,whiteMetalness:.24,blackMetalness:.34,whiteEmissiveHex:0xa78bfa,blackEmissiveHex:9133302,whiteEmissiveIntensity:.65,blackEmissiveIntensity:1.25,whiteTrimHex:0xe4d4ff,blackTrimHex:0xc084fc,trimRoughness:.2,trimMetalness:.88,pulseSpeed:1.8,pulseAmplitude:.24,dispose:i}}let a=r9(`#FFF2B8`,`#E5BC4B`,`#FFF9DC`,`#B3851D`,1212),o=r9(`#4C3815`,`#291D0A`,`#B58A2B`,`#140E05`,1313);return{id:e,whiteMap:r(e9(a.albedo,!0,t,2)),blackMap:r(e9(o.albedo,!0,t,2)),whiteEmissiveMap:null,blackEmissiveMap:null,bumpMap:r(e9(a.bump,!1,t,2)),bumpScale:.007,whiteColorHex:0xffffff,blackColorHex:0xffffff,whiteRoughness:.15,blackRoughness:.2,whiteMetalness:.94,blackMetalness:.86,whiteEmissiveHex:3877382,blackEmissiveHex:2365188,whiteEmissiveIntensity:.16,blackEmissiveIntensity:.12,whiteTrimHex:0xfff0a8,blackTrimHex:0xf4c842,trimRoughness:.12,trimMetalness:.98,pulseSpeed:0,pulseAmplitude:0,dispose:i}}(e,u.capabilities.getMaxAnisotropy());cl=a,a?(or.map=a.whiteMap,or.emissiveMap=a.whiteEmissiveMap,or.emissive.setHex(a.whiteEmissiveHex),or.emissiveIntensity=a.whiteEmissiveIntensity,or.color.setHex(a.whiteColorHex),or.roughness=a.whiteRoughness,or.metalness=a.whiteMetalness,or.bumpMap=a.bumpMap,or.bumpScale=a.bumpScale,or.needsUpdate=!0,sr.color.setHex(a.whiteTrimHex),sr.roughness=a.trimRoughness,sr.metalness=a.trimMetalness,sr.needsUpdate=!0,cr.map=a.blackMap,cr.emissiveMap=a.blackEmissiveMap,cr.emissive.setHex(a.blackEmissiveHex),cr.emissiveIntensity=a.blackEmissiveIntensity,cr.color.setHex(a.blackColorHex),cr.roughness=a.blackRoughness,cr.metalness=a.blackMetalness,cr.bumpMap=a.bumpMap,cr.bumpScale=a.bumpScale,cr.needsUpdate=!0,z.color.setHex(a.blackTrimHex),z.roughness=a.trimRoughness,z.metalness=a.trimMetalness,z.needsUpdate=!0,a.pulseSpeed>0&&!r&&!t?_f():mf()):mf()}function rd(){let{fogOfWarEnabled:e,fogViewerColor:t,visibleSquares:n,isTitleMode:r}=F.current,i=!!(e&&n&&!r);H.forEach((e,t)=>{e.visible=i&&!n.has(t)}),ur.forEach((e,r)=>{let a=e.userData.pieceColor;e.visible=!(i&&a&&a!==t&&!n.has(r))}),mf()}function id(){let{fen:e,lastMove:t}=F.current,n=new c(e),i=n.board();ur.forEach(e=>lr.remove(e)),ur.clear(),V.length=0,function(){for(let e of iu)e.vanish&&lr.remove(e.group);iu.length=0,au.forEach(e=>lr.remove(e)),au.clear()}(),eu.visible=!1,uc=!1,lu=null,uu=null,cc=[],n.moveNumber()===1&&n.turn()===`w`&&(fl=``);for(let e=0;e<8;e++)for(let t=0;t<8;t++){let n=i[e][t];if(!n)continue;let r=iS[t]+String(8-e),a=n.color===`w`?or:cr,o=n.color===`w`?sr:z,s=ar.buildPieceMesh(n.type,n.color,a,o,B);s.userData.pieceColor=n.color,cC(r,s.position,0),lr.add(s),ur.set(r,s)}if(rd(),ml(r),ro.active=!1,no.visible=!1,t&&ur.has(t.to)&&!r){let i=ur.get(t.to),o=cC(t.from,new W,0),s=cC(t.to,new W,0),c=s.x-o.x,u=s.z-o.z,d=Math.hypot(c,u)||1,f=c/d,p=u/d;if(t.isCastle||t.piece===`k`&&Math.abs(t.to.charCodeAt(0)-t.from.charCodeAt(0))===2){let e=t.castleRookFrom&&t.castleRookTo?{rookFrom:t.castleRookFrom,rookTo:t.castleRookTo}:a(t.from,t.to,t.color);if(i.position.copy(o),V.push({group:i,from:o,to:s,progress:0,duration:.42,arcHeight:.04,style:`castle_king`,dirX:f,dirZ:p,targetSquare:t.to,isCapture:!1,impactFired:!1,dustTimer:0,isCheckmate:t.isCheckmate,defeatedKingSquare:t.defeatedKingSquare}),e&&ur.has(e.rookTo)){let n=ur.get(e.rookTo),r=cC(e.rookFrom,new W,0),i=cC(e.rookTo,new W,0),a=i.x-r.x,o=i.z-r.z,s=Math.hypot(a,o)||1;n.position.copy(r),V.push({group:n,from:r,to:i,progress:0,duration:.48,arcHeight:1.15,style:`castle_rook`,dirX:a/s,dirZ:o/s,targetSquare:e.rookTo,secondarySquare:t.to,isCapture:!1,impactFired:!1,dustTimer:0})}_f()}else if(t.promotion)i.position.set(s.x,1.38,s.z),i.scale.setScalar(.01),function(e){r||(cC(e,$,0),pu(e,0xf4cf65,5699051,9369070,.82),ro.active=!0,ro.life=0,ro.maxLife=.46,ro.x=$.x,ro.z=$.z,no.position.set($.x,.04,$.z),no.scale.set(1,1,1),no.rotation.set(0,0,0),to.opacity=.95,no.visible=!0,Y($.x,.35,$.z,0xf6d465,16,2.8,1.15,0,0,0,.68,-2.1,.74),Y($.x,.45,$.z,5240554,16,3.2,1.35,0,0,0,.64,-2.4,.76),_f())}(t.to),V.push({group:i,from:s.clone().setY(1.38),to:s,progress:0,duration:.72,arcHeight:0,style:`promotion_ascend`,dirX:f,dirZ:p,targetSquare:t.to,isCapture:!!t.captured,impactFired:!1,dustTimer:0,capturedPiece:t.capturedPiece,isCheckmate:t.isCheckmate,defeatedKingSquare:t.defeatedKingSquare}),_f();else if(t.isEnPassant){let e=t.enPassantCapturedSquare??l(t.from,t.to);i.position.copy(o),V.push({group:i,from:o,to:s,progress:0,duration:.34,arcHeight:.12,style:`en_passant_strike`,dirX:f,dirZ:p,targetSquare:t.to,secondarySquare:e,isCapture:!0,impactFired:!1,dustTimer:0,capturedPiece:`p`,isCheckmate:t.isCheckmate,defeatedKingSquare:t.defeatedKingSquare}),_f()}else{let r=lC[t.piece??`p`],{style:a,duration:c,arcHeight:l}=r;a!==`knight_hop`&&(c*=.82+Math.min(7,d)*.055),t.captured&&(t.piece===`n`?(a=`knight_leap`,c=.38,l=1.68):t.piece===`r`?(a=`rook_charge`,c=.7+Math.min(7,d)*.05,l=.02):t.piece===`b`||t.piece===`q`?(a=`beam_strike`,c=.3,l=.16):(a=`heavy_strike`,c=.29,l=.22));let u=t.defeatedKingSquare??t.to,m;if(t.isCheckmate&&fl!==`${e}|${t.to}`&&!F.current.isTitleMode&&(c=gC,function(e){uc=!0,F.current.isTitleMode||(_u(),cC(e,sS,.4),fS.copy(uS).lerp(sS,.6),dS.copy(lS).lerp(fS,.36),dS.y*=.82,il=null,al=null,gc=`mate_approach`)}(u)),t.captured&&t.capturedPiece){let e=n.turn();m=ar.buildPieceMesh(t.capturedPiece,e,e===`w`?or:cr,e===`w`?sr:z,B),m.position.copy(s),lr.add(m),au.add(m)}r.trailHex&&r.trailWidth&&function(e,t,n,r,i){tu.from.copy(e),tu.angle=Math.atan2(t,n),tu.width=i,tu.fading=!1,_l.color.setHex(r),_l.opacity=.95,eu.rotation.y=tu.angle,eu.visible=!0}(o,f,p,r.trailHex,r.trailWidth),i.position.copy(o),V.push({group:i,victim:m,from:o,to:s,progress:0,duration:c,arcHeight:l,style:a,dirX:f,dirZ:p,targetSquare:t.to,isCapture:!!t.captured,impactFired:!1,dustTimer:0,capturedPiece:t.capturedPiece,isCheckmate:t.isCheckmate,defeatedKingSquare:t.defeatedKingSquare}),_f()}}mf()}function ad(){for(;ut.children.length>0;){let e=ut.children[0];ut.remove(e),e.userData.disposeGeo&&e.geometry&&e.geometry.dispose()}let{selectedSquare:e,legalTargetSquares:t,captureTargetSquares:n,lastMove:r,threatRadarEnabled:i,threats:a,bestMoveArrow:o,premoveOrigin:s,queuedPremove:c,touchMoveLockedSquare:l,dojoGuide:u,voiceAmbiguousSquares:d,guidedAuraSquare:f}=F.current,p=(e,t,n,r)=>{let i=new Z(t,n);cC(e,i.position,r),i.renderOrder=2,ut.add(i)},{fogOfWarEnabled:m,visibleSquares:h,isTitleMode:g}=F.current,_=!!(m&&h&&!g);if(u&&!g){if(u.ruleOfSquare){let e=u.ruleOfSquare,t=e.minFile-4,n=e.maxFile-3,r=3-e.maxRank,i=4-e.minRank,a=Math.max(.5,n-t),o=Math.max(.5,i-r),s=(t+n)*.5,c=(r+i)*.5,l=e.kingInside?rr:tr,d=e.kingInside?ir:nr,f=new ug(a,o);f.rotateX(-Math.PI/2);let p=new Z(f,l);p.position.set(s,.013,c),p.renderOrder=1,p.userData.disposeGeo=!0,ut.add(p);let m=(e,t,n,r)=>{let i=new ug(e,t);i.rotateX(-Math.PI/2);let a=new Z(i,d);a.position.set(n,.031,r),a.renderOrder=3,a.userData.disposeGeo=!0,ut.add(a)};m(a+.09,.09,s,r),m(a+.09,.09,s,i),m(.09,o+.09,t,c),m(.09,o+.09,n,c)}for(let e of u.squares)p(e.square,dt,_n[e.tone],.016),p(e.square,mn,er[e.tone],.019)}if(r&&(ht.color.set(r.classification?ii[r.classification].color:`#D4AF37`),ht.opacity=r.classification?.4:.24,(!_||h.has(r.from))&&p(r.from,dt,ht,.014),!_||h.has(r.to))&&p(r.to,dt,ht,.014),e&&p(e,dt,mt,.018),l&&!g&&(p(l,dt,on,.019),p(l,an,sn,.026),p(l,R,cn,.028)),!g&&d&&d.length>0)for(let e of d)p(e,dt,ln,.022),p(e,an,un,.029),p(e,pt,un,.031);!g&&f&&(!_||h.has(f))&&(p(f,dt,dn,.017),p(f,pt,fn,.025),p(f,R,pn,.027)),g||(c?(p(c.from,dt,nn,.021),p(c.to,dt,rn,.021),p(c.to,pt,L,.026)):s&&(p(s,dt,nn,.021),p(s,pt,L,.026)));for(let e of t)n.includes(e)?p(e,pt,_t,.022):p(e,ft,gt,.022);if(a.checkedKingSquare&&p(a.checkedKingSquare,dt,I,.02),i&&new Set([...a.hangingSquares,...a.attackedValuableSquares]).forEach(e=>{p(e,pt,en,.025)}),o){let e=cC(o.from,new W,.045),t=cC(o.to,new W,.045),n=t.clone().sub(e),r=n.length();if(r>.2){let i=Math.atan2(n.x,n.z),a=Math.max(.1,r-.38),o=new ug(.16,a);o.rotateX(-Math.PI/2);let s=new Z(o,tn);s.userData.disposeGeo=!0;let c=e.clone().addScaledVector(n.clone().normalize(),a*.5);s.position.copy(c),s.rotation.y=i,s.renderOrder=3,ut.add(s);let l=new pm;l.moveTo(0,.26),l.lineTo(-.22,-.14),l.lineTo(.22,-.14),l.closePath();let u=new fg(l);u.rotateX(-Math.PI/2);let d=new Z(u,tn);d.userData.disposeGeo=!0;let f=t.clone().addScaledVector(n.clone().normalize(),-.16);d.position.copy(f),d.rotation.y=i,d.renderOrder=3,ut.add(d)}}mf()}function od(t){let n=Math.max(e.clientWidth,240)/Math.max(e.clientHeight,240)<.85,r=n?12.2:10.4,i=n?8.2:7.4,a=n?-2.35:.15;_.position.set(Math.sin(t)*r,i,Math.cos(t)*r),v.target.set(0,a,0),v.update()}let sd=new s0;function cd(t,n=!1){if(dc=!1,gc=`idle`,oc=0,sc=0,F.current.isTitleMode){od(ef),il=null,al=null,mf();return}let i=t===`w`?1:-1,a=Math.max(e.clientWidth,240)/Math.max(e.clientHeight,240),o=a<1.05?73*Math.PI/180:54*Math.PI/180,s=function(e,t){sd.fov=_.fov,sd.aspect=t,sd.updateProjectionMatrix();let n=t<1.05?4.12:4.3,r=t<1.05?.995:.98,i=8,a=40;for(let t=0;t<18;t++){let t=(i+a)/2;sd.position.set(0,Math.sin(e)*t,Math.cos(e)*t),sd.lookAt(0,.15,0),sd.updateMatrixWorld();let o=!0;for(let e of[-n,n])for(let t of[-n,n])for(let n of[0,1])cS.set(e,n,t).project(sd),(Math.abs(cS.x)>r||Math.abs(cS.y)>.96)&&(o=!1);o?a=t:i=t}return a}(o,a),c=Math.cos(o)*s,l=Math.sin(o)*s;v.maxDistance=Math.max(17.5,s*1.25),C.fogDensity=.032*Math.min(1,11/s),pl(),n||r?(_.position.set(0,l,i*c),v.target.set(0,.15,0),v.update(),il=null,al=null,mf()):(il=new W(0,l,i*c),al=new W(0,.15,0),_f())}let ld=()=>{dc=!0,il=null,al=null,gc=`idle`},ud=()=>{mf(!1)};v.addEventListener(`start`,ld),v.addEventListener(`change`,ud);let dd=!1,fd=0,pd=!1,md=!1,hd=!1,gd=performance.now(),ef=.42,tf=!1,nf=!0,rf=!1,af=0,of=0,cf=0,lf=0;function uf(e){let t=u.getContext();if(!t||typeof t.fenceSync!=`function`){fd=window.setTimeout(e,80);return}let n=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);t.flush();let r=()=>{dd?n&&t.deleteSync(n):(n&&t.getSyncParameter(n,t.SYNC_STATUS))===t.UNSIGNALED?fd=window.setTimeout(r,5):(n&&t.deleteSync(n),fd=window.setTimeout(e,80))};fd=window.setTimeout(r,5)}function df(e,t,n,r,i){if(e.dustTimer+=t,e.dustTimer<n)return;e.dustTimer=0;let{x:a,y:o,z:s}=e.group.position;Y(a-e.dirX*.2,o+.12,s-e.dirZ*.2,r,2,.5,.6,-e.dirX,-e.dirZ,.5,.42,i,.42)}function ff(n){let i=!1,a=!1,o=n;uc&&V.length>0?(o=n*_C,i=!0):sc>0?(sc=Math.max(0,sc-n),o=n*.35,i=!0):oc>0&&(oc=Math.max(0,oc-n),o=n*.14,i=!0);let s=!1;if(Math.abs(pc-fc)>.004){let e=fc>pc?4.2:3;pc+=(fc-pc)*(1-Math.exp(-e*n)),Math.abs(pc-fc)<=.004&&(pc=fc),i=s=!0}if(Math.abs(hc-mc)>.004){let e=mc>hc?2.2:3.2;hc+=(mc-hc)*(1-Math.exp(-e*n)),Math.abs(hc-mc)<=.004&&(hc=mc),i=s=!0}if(s&&pl(),!r){let e=performance.now()*.001,n=1-hc*.18;for(let t=0;t<E.length;t++){let r=n+Math.sin(e*6.5+t*1.7)*.14*(1-hc*.5);E[t].scale.set(r,1.15*r,r)}if(cl&&cl.pulseSpeed>0&&!t){let t=Math.sin(e*cl.pulseSpeed)*cl.pulseAmplitude;or.emissiveIntensity=Math.max(.15,cl.whiteEmissiveIntensity+t*.6),cr.emissiveIntensity=Math.max(.25,cl.blackEmissiveIntensity+t),a=!0}}F.current.isTitleMode&&!t&&!r&&(ef+=n*.085,od(ef),a=!0);for(let e=V.length-1;e>=0;e--){let t=V[e];if(t.progress+=o/t.duration,t.progress>=1){t.group.position.copy(t.to),t.group.rotation.set(0,0,0),t.group.scale.set(1,1,1),t.style===`castle_rook`&&!t.impactFired?(t.impactFired=!0,mu(t.targetSquare,t.secondarySquare??null)):t.style===`en_passant_strike`&&!t.impactFired?(t.impactFired=!0,t.secondarySquare&&hu(t.secondarySquare,t.dirX,t.dirZ),t.isCheckmate&&gu(t.targetSquare,t.defeatedKingSquare??t.targetSquare,`${F.current.fen}|${t.targetSquare}`)):t.style===`promotion_ascend`&&!t.impactFired?(t.impactFired=!0,fu(t.targetSquare,5240554,2.55,.52,0xf4cf65),t.isCheckmate&&gu(t.targetSquare,t.defeatedKingSquare??t.targetSquare,`${F.current.fen}|${t.targetSquare}`)):t.isCapture&&!t.impactFired?(t.impactFired=!0,ed(t)):!t.isCapture&&!t.impactFired&&(t.impactFired=!0,cu(t)),t.isCheckmate&&gu(t.targetSquare,t.defeatedKingSquare??t.targetSquare,`${F.current.fen}|${t.targetSquare}`),tu.fading=!0,V.splice(e,1),V.length===0&&(uc=!1,lu&&du(lu));continue}i=!0;let n=t.progress;if(t.style===`castle_king`){let e=n<.5?2*n*n:1-(-2*n+2)**2/2;t.group.position.lerpVectors(t.from,t.to,e),t.group.position.y+=Math.sin(n*Math.PI)*t.arcHeight}else if(t.style===`castle_rook`){let e=1-(1-n)**2.35;t.group.position.lerpVectors(t.from,t.to,e);let r=Math.sin(n**.88*Math.PI)*t.arcHeight;t.group.position.y+=r;let i=Math.sin(n*Math.PI*2)*.14;t.group.rotation.z=-t.dirX*i,n>=.9&&!t.impactFired&&(t.impactFired=!0,mu(t.targetSquare,t.secondarySquare??null))}else if(t.style===`promotion_ascend`){if(n<.24)t.group.scale.setScalar(.01),t.group.position.set(t.to.x,1.38,t.to.z);else{let e=(n-.24)/.76,r=.25+(1-(1-Math.min(1,e/.32))**3)*.75;t.group.scale.setScalar(r);let i=1-(1-e)**3,a=e>.78?Math.sin((e-.78)/.22*Math.PI)*.08:0;t.group.position.set(t.to.x,(1-i)*1.38+a,t.to.z),t.group.rotation.y=(1-i)*Math.PI*.55,e>=.84&&!t.impactFired&&(t.impactFired=!0,fu(t.targetSquare,5240554,2.55,.52,0xf4cf65),t.isCheckmate&&gu(t.targetSquare,t.defeatedKingSquare??t.targetSquare,`${F.current.fen}|${t.targetSquare}`))}}else if(t.style===`en_passant_strike`){let e=1-(1-n)**2.6;t.group.position.lerpVectors(t.from,t.to,e),t.group.position.y+=Math.sin(n*Math.PI)*t.arcHeight;let r=Math.sin(n*Math.PI)*.16;t.group.rotation.x=t.dirZ*r,t.group.rotation.z=-t.dirX*r,n>=.48&&!t.impactFired&&(t.impactFired=!0,t.secondarySquare&&hu(t.secondarySquare,t.dirX,t.dirZ),t.isCheckmate&&gu(t.targetSquare,t.defeatedKingSquare??t.targetSquare,`${F.current.fen}|${t.targetSquare}`))}else if(t.style===`knight_leap`){let e=1-(1-(n<.72?n/.72:1))**2.2;t.group.position.lerpVectors(t.from,t.to,Math.min(1,e));let r=Math.sin(n**.85*Math.PI)*t.arcHeight;t.group.position.y+=r;let i=Math.sin(n*Math.PI*2)*.22;t.group.rotation.x=t.dirZ*i,t.group.rotation.z=-t.dirX*i,n>=.88&&!t.impactFired&&(t.impactFired=!0,ed(t))}else if(t.style===`rook_charge`){t.group.position.lerpVectors(t.from,t.to,n**1.9),t.group.position.y+=Math.sin(n*Math.PI)*t.arcHeight;let e=Math.sin(n*Math.PI)*.16;t.group.rotation.x=t.dirZ*e,t.group.rotation.z=-t.dirX*e,t.dustTimer+=o,t.dustTimer>=.045&&n>.18&&n<.92&&(t.dustTimer=0,Y(t.group.position.x-t.dirX*.25,.08,t.group.position.z-t.dirZ*.25,Math.random()>.45?0xd99652:9143933,3,.85,.65,-t.dirX,-t.dirZ,.9,.46,4.2,.38)),n>=.92&&!t.impactFired&&(t.impactFired=!0,ed(t))}else if(t.style===`beam_strike`){let e=1-(1-n)**3;t.group.position.lerpVectors(t.from,t.to,e),t.group.position.y+=Math.sin(n*Math.PI)*t.arcHeight,n>=.72&&!t.impactFired&&(t.impactFired=!0,ed(t))}else if(t.style===`heavy_strike`){let e=n<.22?-(n/.22)*.08:-.08+((n-.22)/.78)**1.8*1.08;t.group.position.lerpVectors(t.from,t.to,Math.max(-.08,Math.min(1,e))),t.group.position.y+=Math.sin(n*Math.PI)*t.arcHeight;let r=Math.sin(n*Math.PI)*.22;t.group.rotation.x=t.dirZ*r,t.group.rotation.z=-t.dirX*r,n>=.85&&!t.impactFired&&(t.impactFired=!0,ed(t))}else if(t.style===`knight_hop`){if(n<.18){let e=n/.18;t.group.position.copy(t.from),t.group.scale.set(1+e*.08,1-e*.16,1+e*.08)}else{let e=(n-.18)/.8200000000000001;t.group.position.lerpVectors(t.from,t.to,e),t.group.position.y+=Math.sin(e*Math.PI)*t.arcHeight;let r=Math.sin(e*Math.PI)*.1;t.group.scale.set(1-r*.5,1+r,1-r*.5);let i=-Math.cos(e*Math.PI)*.34*Math.sin(e*Math.PI);t.group.rotation.set(t.dirZ*i,0,-t.dirX*i)}}else if(t.style===`bishop_glide`){let e=n<.5?4*n*n*n:1-(-2*n+2)**3/2;t.group.position.lerpVectors(t.from,t.to,e),t.group.position.y+=Math.sin(n*Math.PI)*t.arcHeight;let r=Math.sin(n*Math.PI)*.24;t.group.rotation.set(t.dirZ*r,0,-t.dirX*r)}else if(t.style===`rook_roll`){let e=n<.5?2*n*n:1-(-2*n+2)**2/2;t.group.position.lerpVectors(t.from,t.to,e)}else if(t.style===`queen_sweep`){let e=n<.5?2*n*n:1-(-2*n+2)**2/2;t.group.position.lerpVectors(t.from,t.to,e),t.group.position.y+=Math.sin(n*Math.PI)*t.arcHeight,t.group.rotation.y=e*Math.PI*2,df(t,o,.022,0xf6d365,.6)}else if(t.style===`king_march`){let e=n<.5?2*n*n:1-(-2*n+2)**2/2;t.group.position.lerpVectors(t.from,t.to,e),t.group.position.y+=Math.abs(Math.sin(n*Math.PI*2))*t.arcHeight,t.group.rotation.z=Math.sin(n*Math.PI*2)*.09}else{let e=1-(1-n)**2;t.group.position.lerpVectors(t.from,t.to,e),t.group.position.y+=Math.sin(n*Math.PI)*t.arcHeight;let r=Math.sin(n*Math.PI)*.12;t.group.rotation.set(t.dirZ*r,0,-t.dirX*r)}eu.visible&&!tu.fading&&ru(t.group.position)}if(function(e){for(let t=iu.length-1;t>=0;t--){let n=iu[t];if(n.life+=e,n.life<0)continue;let r=Math.min(1,n.life/n.duration),i=(r<.78?(r/.78)**2.4:1-Math.sin((r-.78)/.22*Math.PI)*.07)*(Math.PI/2-.08);ou.set(n.dirZ,0,-n.dirX),n.group.quaternion.setFromAxisAngle(ou,i),n.group.position.set(n.baseX+n.dirX*n.slide*r,Math.sin(i)*.28,n.baseZ+n.dirZ*n.slide*r),!n.landed&&r>=.78&&(n.landed=!0,Y(n.group.position.x+n.dirX*.7,.08,n.group.position.z+n.dirZ*.7,0xb8a88c,n.vanish?6:16,1.5,1,0,0,0,.5,5,.5),n.vanish||(J=Math.max(J,n.heavy?.45:.16))),n.vanish&&r>.7&&n.group.scale.setScalar(Math.max(.01,1-(r-.7)/.3)),r>=1&&(n.vanish&&lr.remove(n.group),iu.splice(t,1))}return iu.length>0}(o)&&(i=!0),cc.length>0&&(lc+=o,i=!0,lc>=cc[0].at)){let{sq:e}=cc.shift(),{x:t,z:n}=cC(e,aS,0),r=cc.length===1;fu(e,r?0xffd75e:0xe0432e,r?5.2:6.4,1.1,0xffe9a8),Y(t,.3,n,r?0xffd75e:0xff7a3c,26,3.4,4.2,0,0,0,.7,2.4,1.6),r&&pu(e,0xd4af37,0xfff5cf,0xf6d365,1.1),J=Math.max(J,.5)}if(uu){uu.life+=o;let e=Math.min(1,uu.life/uu.duration),{group:t,height:n,turns:r}=uu;t.position.y=Math.sin(e*Math.PI)*n,t.rotation.y=(1-(1-e)**3)*Math.PI*2*r,e>=1?(t.position.y=0,t.rotation.y=0,uu=null):i=!0}if(eu.visible&&tu.fading&&(_l.opacity-=o*2.6,_l.opacity<=0?eu.visible=!1:i=!0),si.active){si.life+=o;let e=Math.min(1,si.life/si.maxLife);if(e>=1)si.active=!1,ri.visible=!1,oi.visible=!1;else{let t=1-(1-e)**3,n=.35+t*si.maxScale,r=.2+t*(si.maxScale*.74);ri.scale.set(n,1,n),oi.scale.set(r,1,r),ni.opacity=(1-e)*.92,ai.opacity=Math.max(0,(1-e*1.15)*.88),i=!0}}if(gi.active){gi.life+=o;let e=Math.min(1,gi.life/gi.maxLife);if(e>=1)gi.active=!1,li.visible=!1,fi.visible=!1,hi.visible=!1;else{let t=e<.2?e/.2:1-(e-.2)/.8,n=.45+(1-e)*.9;li.scale.set(n,1,n),fi.scale.set(n*.85,1,n*.85),ci.opacity=t*.65,di.opacity=t*.95;let r=.75+e*1.35;hi.scale.set(r,1,r),hi.rotation.z=e*Math.PI*.65,mi.opacity=(1-e)*.95,i=!0}}if(ua.active){ua.life+=o;let e=Math.min(1,ua.life/ua.maxLife);if(e>=1)ua.active=!1,sa.visible=!1,ca.visible=!1;else{let t=.72+(1-(1-e)**2.4)*1.25;sa.scale.set(t,1,t),sa.rotation.z=e*Math.PI*.5,ca.scale.set(t,1,t),ca.rotation.z=Math.PI/6-e*Math.PI*.5,oa.opacity=(1-e)*.92,i=!0}}if(pa.active){pa.life+=o;let e=Math.min(1,pa.life/pa.maxLife);if(e>=1)pa.active=!1,fa.visible=!1;else{let t=.65+(1-(1-e)**2.6)*1.35;fa.scale.set(t,1,t),fa.rotation.z=e*Math.PI*.55,da.opacity=(1-e)*.95,i=!0}}if(eo.active){eo.life+=o;let e=Math.min(1,eo.life/eo.maxLife);if(e>=1)eo.active=!1,_a.visible=!1;else{let t=1-(1-e)**2.2,n=.55+t*1.25;_a.scale.set(n,n,n),_a.rotation.y=eo.baseAngle+t*2.45,ga.opacity=(e<.25?e/.25:1-(e-.25)/.75)*.92,i=!0}}if(ro.active){ro.life+=o;let e=Math.min(1,ro.life/ro.maxLife);if(e>=1)ro.active=!1,no.visible=!1;else{let t=1-(1-e)**2;no.position.set(ro.x,.04+t*2.1,ro.z);let n=Math.max(.05,1-e*.82);no.scale.set(n,n*(1+e*.55),n),no.rotation.y=e*Math.PI*1.6,to.opacity=(1-e)*.95,i=!0}}if(na.active){na.life+=o;let e=Math.min(1,na.life/na.maxLife);if(e>=1)na.active=!1,ta.visible=!1;else{let t=1-(1-e)**2.5,n=.65+t*4.2;ta.scale.set(n,n,n),ta.position.y=1.05+t*.85,ea.opacity=(1-e)*.95,i=!0}}if(q.active){q.life+=o;let e=Math.min(1,q.life/q.maxLife);if(e>=1)nc();else{if(q.kind===`fork`){if(!r&&(q.jitterTimer+=o,q.jitterTimer>=.048)){q.jitterTimer=0;let t=.16*(1-e*.5);tc(oo,q.origin,q.targetA,t),tc(so,q.origin,q.targetB,t)}let t=e<.12?e/.12:1-(e-.12)/.88,n=r?1:.78+.22*Math.sin(q.life*48);co.opacity=t*n*.96,lo.opacity=t*n*.82;let i=.78+(1-(1-e)**2)*.68;_o.scale.set(i,i,1),es.scale.set(i,i,1),go.opacity=t*.85}else if(q.kind===`pin`){let t=e<.1?e/.1:e>.76?(1-e)/.24:1,n=r?1:.86+.14*Math.sin(q.life*16);is.opacity=t*.92*n,as.opacity=t*.46*n,ss.scale.set(q.rayDist,1,.85+.3*n);let i=.88+(r?0:Math.sin(q.life*10)*.12);ls.scale.set(i,i,1),fs.scale.set(i,i,1),cs.opacity=t*.86}else if(q.kind===`discovered`){let t=e<.14?e/.14:(1-(e-.14)/.86)**1.5,n=1.6-e*.95;ps.opacity=t*.96,ms.opacity=t*.62,gs.scale.set(q.rayDist,1,Math.max(.5,n));let r=.65+e*1.35;ec.scale.set(r,r,1),_s.opacity=t*.9}i=!0}}if(ic>0){let e=0;for(let t=0;t<104;t++){let n=ei[t];if(!n.active)continue;if(n.life+=o,n.life>=n.maxLife){n.active=!1,iC.set(0,0,0),nC.compose(oS.set(0,-10,0),rC.identity(),iC),_r.setMatrixAt(t,nC);continue}e++,n.vel.y-=n.gravity*o,n.pos.addScaledVector(n.vel,o),n.pos.y<.05&&(n.pos.y=.05,n.vel.y*=-.32,n.vel.x*=.72,n.vel.z*=.72),n.rot.addScaledVector(n.rotVel,o);let r=1-n.life/n.maxLife,i=n.scale*r;aC.set(n.rot.x,n.rot.y,n.rot.z),rC.setFromEuler(aC),iC.set(i,i,i),nC.compose(n.pos,rC,iC),_r.setMatrixAt(t,nC)}_r.instanceMatrix.needsUpdate=!0,ic=e,e>0&&(i=!0)}if(gc!==`idle`){if(gc===`checkmate_orbit`){el+=n;let e=Math.min(1,Math.max(0,(el-1.1)/1.6)),t=nl+el*.24;dS.set(fS.x+Math.sin(t)*tl*(1+e*.55),rl*(1+e*.75),fS.z+Math.cos(t)*tl*(1+e*.55));let r=1-Math.exp(-3.4*n);_.position.lerp(dS,r),v.target.lerp(fS,r),el>=4.4&&(gc=`return`),i=!0}else if(gc===`mate_approach`){let e=1-Math.exp(-1.9*n);_.position.lerp(dS,e),v.target.lerp(fS,e),i=!0}else if(gc===`zoom_in`){let e=1-Math.exp(-5.8*n);_.position.lerp(dS,e),v.target.lerp(fS,e),_.position.distanceTo(dS)<.08&&(gc=`hold`),i=!0}else if(gc===`hold`)(_c-=n)<=0&&(gc=`return`),i=!0;else if(gc===`return`){let e=1-Math.exp(-3.8*n);_.position.lerp(lS,e),v.target.lerp(uS,e),_.position.distanceTo(lS)<.05?(_.position.copy(lS),v.target.copy(uS),gc=`idle`):i=!0}}else if(il&&al){let e=1-Math.exp(-7.5*n);_.position.lerp(il,e),v.target.lerp(al,e),_.position.distanceTo(il)<.04?(_.position.copy(il),v.target.copy(al),il=null,al=null):i=!0}let c=0,l=0;if(J>.01&&!r){J=Math.max(0,J-n*2.1);let e=J*J*.22;c=(Math.random()-.5)*e,l=(Math.random()-.5)*e,i=!0}else r&&(J=0);return v.update(),(i||rf||nf)&&(u.shadowMap.needsUpdate=!0),rf=i,nf=!1,c!==0||l!==0?(_.position.x+=c,_.position.y+=l,u.render(m,_),_.position.x-=c,_.position.y-=l):u.render(m,_),function(){let t=F.current.lastMove,n=performance.now();if(n-lf<45)return;lf=n;let{fogOfWarEnabled:r,visibleSquares:i}=F.current,a=!!(r&&i&&t&&!i.has(t.to));if(!t||!t.classification||uc||F.current.isTitleMode||a||(cC(t.to,cS,1.45),cS.project(_),cS.z<-1||cS.z>1)){ne(e=>e.visible?{x:0,y:0,visible:!1}:e);return}let o=e.clientWidth,s=e.clientHeight,c=(cS.x+1)*.5*o,l=(-cS.y+1)*.5*s;ne(e=>e.visible&&Math.abs(e.x-c)<1.5&&Math.abs(e.y-l)<1.5?e:{x:c,y:l,visible:!0})}(),tf=a&&!i,i||a}let pf=Math.min(1.5,window.devicePixelRatio||1);function mf(e=!0){dd||(e&&(nf=!0),hd?F.current.isTitleMode||(af=performance.now()+fC):pd?md=!0:(pd=!0,fd=requestAnimationFrame(()=>{if(dd)return;md=!1;let e=performance.now(),n=Math.min((e-gd)/1e3,uC);gd=e;let r=ff(n),i=()=>{pd=!1,dd||(r?_f():md&&mf())};t?uf(i):i()})))}function gf(){if(dd)return;let e=performance.now(),n=tf&&e>=af;if(n&&e-gd<dC){fd=requestAnimationFrame(gf);return}{let r=e-gd,i=n?mC:hC;t||d<=pf||r>1e3||(of++,r>i&&cf++,of<pC||(cf>pC/2&&(d=Math.max(pf,d*.8),u.setPixelRatio(d)),of=0,cf=0))}let r=Math.min((e-gd)/1e3,uC);gd=e,ff(r)?t?uf(gf):fd=requestAnimationFrame(gf):hd=!1}function _f(){dd||hd||(hd=!0,gd=performance.now(),t?uf(gf):fd=requestAnimationFrame(gf))}let tp=0,np=0,rp=0,sp=e=>{(e.button===0||e.pointerType!==`mouse`)&&(tp=e.clientX,np=e.clientY,rp=performance.now())},cp=e=>{if(F.current.isTitleMode)return;let t=Math.hypot(e.clientX-tp,e.clientY-np),n=performance.now()-rp;if(t>12||n>550)return;let r=u.domElement.getBoundingClientRect();sC.x=(e.clientX-r.left)/r.width*2-1,sC.y=-((e.clientY-r.top)/r.height)*2+1,oC.setFromCamera(sC,_);let i=oC.intersectObjects(at,!1);if(i.length>0){let e=i[0].object.userData.square;e&&se.current(e)}};u.domElement.addEventListener(`pointerdown`,sp),u.domElement.addEventListener(`pointerup`,cp);let lp=f<p,up=new ResizeObserver(()=>{if(dd||!e)return;let t=Math.max(e.clientWidth,240),n=Math.max(e.clientHeight,240);_.aspect=t/n,_.updateProjectionMatrix(),u.setSize(t,n,!1);let r=t<n;r!==lp||F.current.isTitleMode||!dc?(lp=r,cd(F.current.orientation,!0)):mf()});up.observe(e);let dp=e=>{e.preventDefault(),hd=!1};return u.domElement.addEventListener(`webglcontextlost`,dp),ce.current={syncBoard:id,syncHighlights:ad,syncFog:rd,applyTheme:td,applyPieceFinish:nd,resetCamera:cd,triggerMoveEffects:function(e){if(e.nonce===ul||(ul=e.nonce,ml(r),r))return;du(e);let t=F.current.highlightFocus?`${F.current.fen}|${e.from}-${e.to}|reel-${e.nonce}`:`${F.current.fen}|${e.from}-${e.to}`;t!==dl&&(dl=t,e.isDraw?(Y(0,.25,0,9418201,22,.75,2.4,0,0,0,.65,-.35,1.35),_f()):e.isCheck&&!e.captured&&(J=Math.max(J,.5),_f()))},triggerTacticalMotif:function(e){if(!e||F.current.isTitleMode){nc(),mf();return}let t=e.nonce??0;if(t!==rc){if(rc=t,nc(),cC(e.attackerSquare,q.origin,.56),(e.type===`royal_fork`||e.type===`fork`)&&e.targetSquares.length>=2){cC(e.targetSquares[0],q.targetA,.56),cC(e.targetSquares[1],q.targetB,.56),q.active=!0,q.kind=`fork`,q.life=0,q.maxLife=1.25,q.jitterTimer=0;let t=r?0:.14;tc(oo,q.origin,q.targetA,t),tc(so,q.origin,q.targetB,t),uo.visible=!0,fo.visible=!0,po.visible=!0,mo.visible=!0,_o.position.set(q.targetA.x,.04,q.targetA.z),es.position.set(q.targetB.x,.04,q.targetB.z),_o.visible=!0,es.visible=!0,Y(q.origin.x,.72,q.origin.z,6092526,8,1.8,1.5,0,0,0,.52,6.2,.42),Y(q.targetA.x,.65,q.targetA.z,0xffd966,7,1.5,1.3,0,0,0,.48,6.4,.42),Y(q.targetB.x,.65,q.targetB.z,6092526,7,1.5,1.3,0,0,0,.48,6.4,.42),_f()}else if((e.type===`absolute_pin`||e.type===`skewer`)&&e.targetSquares.length>=2){cC(e.targetSquares[0],q.targetA,.54),cC(e.targetSquares[1],q.targetB,.54);let t=q.targetB.x-q.origin.x,n=q.targetB.z-q.origin.z,r=Math.hypot(t,n),i=-Math.atan2(n,t),a=(q.origin.x+q.targetB.x)*.5,o=(q.origin.z+q.targetB.z)*.5;q.active=!0,q.kind=`pin`,q.life=0,q.maxLife=1.4,q.rayDist=Math.max(.4,r),os.position.set(a,.54,o),os.rotation.y=i,os.scale.set(q.rayDist,1,1),os.visible=!0,ss.position.set(a,.52,o),ss.rotation.y=i,ss.scale.set(q.rayDist,1,1),ss.visible=!0,ls.position.set(q.targetA.x,.042,q.targetA.z),fs.position.set(q.targetB.x,.042,q.targetB.z),ls.visible=!0,fs.visible=!0,_f()}else if(e.type===`discovered_check`&&e.targetSquares.length>=1){cC(e.targetSquares[0],q.targetA,.58);let t=q.targetA.x-q.origin.x,n=q.targetA.z-q.origin.z,r=Math.hypot(t,n),i=-Math.atan2(n,t),a=(q.origin.x+q.targetA.x)*.5,o=(q.origin.z+q.targetA.z)*.5;q.active=!0,q.kind=`discovered`,q.life=0,q.maxLife=1,q.rayDist=Math.max(.4,r),hs.position.set(a,.58,o),hs.rotation.y=i,hs.scale.set(q.rayDist,1,1),hs.visible=!0,gs.position.set(a,.56,o),gs.rotation.y=i,gs.scale.set(q.rayDist,1,1),gs.visible=!0,e.movedFromSquare&&(cC(e.movedFromSquare,q.targetB,.045),ec.position.copy(q.targetB),ec.visible=!0),Y(q.targetA.x,.7,q.targetA.z,0xf4c84d,10,2,1.5,0,0,0,.55,6,.45),_f()}}},focusHighlightSquare:function(e){if(!e)fl=``,dl=``,gc!==`idle`&&!r&&(gc=`return`,_f());else if(fl=``,dl=``,!(F.current.isTitleMode||r)){if(e.isCheckmate){let t=F.current.lastMove,n=V.some(e=>e.isCheckmate);t&&!n&&gc!==`checkmate_orbit`&&gu(t.to,t.defeatedKingSquare??e.square,`reel-mate-${e.nonce}`)}else gc===`idle`&&(lS.copy(_.position),uS.copy(v.target)),cC(e.square,sS,.45),fS.copy(uS).lerp(sS,.52),dS.copy(lS).lerp(sS,.32),dS.y=Math.max(4.1,dS.y),il=null,al=null,gc=`zoom_in`,_c=1.25,_f()}},triggerVoiceConfirm:function(e){e&&!F.current.isTitleMode&&e.nonce!==ma&&(ma=e.nonce,cC(e.square,fa.position,.045),fa.visible=!0,r?(fa.scale.set(1.05,1,1.05),fa.rotation.z=0,da.opacity=.85,pa.active=!0,pa.life=.35,mf()):(fa.scale.set(.65,1,.65),fa.rotation.z=0,da.opacity=.95,pa.active=!0,pa.life=0,_f()))},syncMoodTargets:ml,syncTitleMode:function(e){ml(r),e?(gc=`idle`,oc=0,sc=0,il=null,al=null,od(ef),!t&&!r?_f():mf()):cd(F.current.orientation,r)},requestRender:mf},td(F.current.themeId),cd(F.current.orientation,!0),id(),ad(),t||(u.compile(m,_),F.current.isTitleMode&&!r&&_f()),()=>{dd=!0,n?.removeEventListener?.(`change`,i),cancelAnimationFrame(fd),clearTimeout(fd),up.disconnect(),v.removeEventListener(`start`,ld),v.removeEventListener(`change`,ud),v.dispose(),u.domElement.removeEventListener(`pointerdown`,sp),u.domElement.removeEventListener(`pointerup`,cp),u.domElement.removeEventListener(`webglcontextlost`,dp),sl&&sl.dispose(),cl&&cl.dispose(),fr.dispose(),ot.dispose(),st.dispose(),ar.dispose(),g.dispose();for(let e of O)e.dispose();u.dispose(),u.domElement.parentElement===e&&e.removeChild(u.domElement),ce.current=null}},[]),d.useEffect(()=>{ce.current?.applyTheme(n)},[n,j]),d.useEffect(()=>{ce.current?.applyPieceFinish(r)},[r]),d.useEffect(()=>{ce.current?.syncBoard()},[e]),d.useEffect(()=>{ce.current?.syncFog(),ce.current?.syncHighlights()},[f,p,m,M]),d.useEffect(()=>{ce.current?.syncHighlights()},[h,g,_,v,y,b,x,S,C,w,T,O,A]),d.useEffect(()=>{v?ce.current?.triggerMoveEffects(v):ce.current?.syncMoodTargets()},[v?.nonce,!!v]),d.useEffect(()=>{ce.current?.triggerTacticalMotif(E??null)},[E?.nonce,!!E]),d.useEffect(()=>{ce.current?.focusHighlightSquare(D??null)},[D?.nonce,!!D]),d.useEffect(()=>{ce.current?.triggerVoiceConfirm(k??null)},[k?.nonce,!!k]),d.useEffect(()=>{ce.current?.syncTitleMode(M)},[M]),d.useEffect(()=>{M||ce.current?.resetCamera(t,!1)},[t,ee]);let le=v?.classification&&!M?ii[v.classification]:null;return d.useEffect(()=>{if(!le||!te.visible){ie(!1);return}ie(!1);let e=0,t=requestAnimationFrame(()=>{e=requestAnimationFrame(()=>ie(!0))});return()=>{cancelAnimationFrame(t),cancelAnimationFrame(e)}},[v?.nonce,!!le,te.visible]),ae?ca(`div`,{className:`w-full h-full flex items-center justify-center bg-edge text-soft p-6 text-center`,children:i(`div`,{children:[ca(`p`,{className:`font-display text-lg text-[#D4AF37]`,children:`3D Hardware Unavailable`}),ca(`p`,{className:`text-sm mt-1`,children:`Switch to 2D Tournament View in the bottom dock to continue playing.`})]})}):i(`div`,{className:`relative w-full h-full overflow-hidden select-none`,"data-testid":`chess-3d-viewport`,children:[ca(`div`,{ref:P,className:`w-full h-full`}),le&&te.visible&&ca(`div`,{className:`pointer-events-none absolute left-0 top-0 z-10 will-change-transform`,style:{transform:`translate3d(${te.x}px, ${te.y}px, 0) translate(-50%, -50%)`},children:i(`div`,{"data-state":re?`open`:`closed`,className:`ui-badge-enter relative`,children:[le.id===`brilliant`&&ca(`div`,{"aria-hidden":`true`,className:`ui-particle-burst pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-2 transition-[transform,opacity] duration-[380ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]`,style:{borderColor:le.color,transform:re?`scale(1.65)`:`scale(0.95)`,opacity:re?0:.9}}),ca(u,{of:le.id,className:`w-8 h-8 shadow-lg`})]})},v?.nonce)]})};export{tw as ChessScene3D};