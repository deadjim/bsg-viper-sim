import{c as Wr,N as Ct,S as Xr,C as ze,F as pr,M as Jt,V as ye,R as Yr,a as ut,w as Bn,W as ai,b as Mt,d as it,L as qt,H as Pt,U as Ot,D as At,B as gt,e as jt,f as En,p as Kr,E as qr,g as Ze,P as dn,A as $r,h as bn,i as Rt,j as _n,k as Zn,l as en,m as tn,n as hr,o as Zr,q as Ht,r as vn,s as Qr,t as Jr,u as Yt,O as jr,v as ea,x as ta,y as na,z as ia,G as ra,I as aa,J as oa,K as sa,Q as la,T as ca,X as fa,Y as ua,Z as da,_ as pa,$ as ha,a0 as ma,a1 as _a,a2 as Cn,a3 as Vt,a4 as ln,a5 as va,a6 as Zt,a7 as ga,a8 as Sa,a9 as Ea,aa as Ma,ab as mr,ac as Ta,ad as xa,ae as Aa,af as Ra,ag as Be,ah as ba,ai as Ca,aj as Pa,ak as ht,al as Mn,am as Qt,an as bt,ao as _r,ap as Ut,aq as xt,ar as gn,as as vr,at as gr,au as Sr,av as Er,aw as Ua,ax as Da,ay as La,az as wa,aA as Mr,aB as Ft,aC as Ia,aD as ya,aE as Na,aF as Tr,aG as Fa,aH as xr,aI as Ar,aJ as Pn,aK as Un,aL as Dn,aM as Ln,aN as Ke,aO as oi,aP as si,aQ as li,aR as ci,aS as fi,aT as ui,aU as di,aV as pi,aW as hi,aX as mi,aY as _i,aZ as vi,a_ as gi,a$ as Si,b0 as Ei,b1 as Mi,b2 as Ti,b3 as xi,b4 as Ai,b5 as Ri,b6 as bi,b7 as Ci,b8 as Pi,b9 as Ui,ba as Di,bb as Li,bc as wi,bd as Ii,be as Gn,bf as Hn,bg as Vn,bh as zn,bi as kn,bj as Wn,bk as Xn,bl as Oa,bm as yi,bn as Ba,bo as pn,bp as Ga,bq as Ni,br as Fi,bs as Yn,bt as Kn,bu as qn,bv as Ha,bw as Rr,bx as Sn,by as Tn,bz as Va,bA as za,bB as br,bC as Qn,bD as Oi,bE as Cr,bF as Bi,bG as Pr,bH as nn,bI as kt,bJ as Ur,bK as Dr,bL as ka,bM as Wa,bN as Xa,bO as Gi,bP as ft,bQ as Ya,bR as Ka,bS as qa,bT as $a,bU as Za,bV as Qa,bW as Ja,bX as ja,bY as eo,bZ as to,b_ as no,b$ as io,c0 as ro,c1 as ao,c2 as oo,c3 as so,c4 as lo,c5 as co,c6 as Hi,c7 as fo}from"./math-geometry-3-M4YEN_.js";function Lr(){let e=null,n=!1,t=null,i=null;function s(r,u){t(r,u),i=e.requestAnimationFrame(s)}return{start:function(){n!==!0&&t!==null&&(i=e.requestAnimationFrame(s),n=!0)},stop:function(){e.cancelAnimationFrame(i),n=!1},setAnimationLoop:function(r){t=r},setContext:function(r){e=r}}}function uo(e){const n=new WeakMap;function t(f,x){const _=f.array,S=f.usage,v=_.byteLength,E=e.createBuffer();e.bindBuffer(x,E),e.bufferData(x,_,S),f.onUploadCallback();let g;if(_ instanceof Float32Array)g=e.FLOAT;else if(typeof Float16Array<"u"&&_ instanceof Float16Array)g=e.HALF_FLOAT;else if(_ instanceof Uint16Array)f.isFloat16BufferAttribute?g=e.HALF_FLOAT:g=e.UNSIGNED_SHORT;else if(_ instanceof Int16Array)g=e.SHORT;else if(_ instanceof Uint32Array)g=e.UNSIGNED_INT;else if(_ instanceof Int32Array)g=e.INT;else if(_ instanceof Int8Array)g=e.BYTE;else if(_ instanceof Uint8Array)g=e.UNSIGNED_BYTE;else if(_ instanceof Uint8ClampedArray)g=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+_);return{buffer:E,type:g,bytesPerElement:_.BYTES_PER_ELEMENT,version:f.version,size:v}}function i(f,x,_){const S=x.array,v=x.updateRanges;if(e.bindBuffer(_,f),v.length===0)e.bufferSubData(_,0,S);else{v.sort((g,y)=>g.start-y.start);let E=0;for(let g=1;g<v.length;g++){const y=v[E],b=v[g];b.start<=y.start+y.count+1?y.count=Math.max(y.count,b.start+b.count-y.start):(++E,v[E]=b)}v.length=E+1;for(let g=0,y=v.length;g<y;g++){const b=v[g];e.bufferSubData(_,b.start*S.BYTES_PER_ELEMENT,S,b.start,b.count)}x.clearUpdateRanges()}x.onUploadCallback()}function s(f){return f.isInterleavedBufferAttribute&&(f=f.data),n.get(f)}function r(f){f.isInterleavedBufferAttribute&&(f=f.data);const x=n.get(f);x&&(e.deleteBuffer(x.buffer),n.delete(f))}function u(f,x){if(f.isInterleavedBufferAttribute&&(f=f.data),f.isGLBufferAttribute){const S=n.get(f);(!S||S.version<f.version)&&n.set(f,{buffer:f.buffer,type:f.type,bytesPerElement:f.elementSize,version:f.version});return}const _=n.get(f);if(_===void 0)n.set(f,t(f,x));else if(_.version<f.version){if(_.size!==f.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(_.buffer,f,x),_.version=f.version}}return{get:s,remove:r,update:u}}var po=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ho=`#ifdef USE_ALPHAHASH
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
#endif`,mo=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_o=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,vo=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,go=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,So=`#ifdef USE_AOMAP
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
#endif`,Eo=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Mo=`#ifdef USE_BATCHING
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
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,To=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,xo=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ao=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ro=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,bo=`#ifdef USE_IRIDESCENCE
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
#endif`,Co=`#ifdef USE_BUMPMAP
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
#endif`,Po=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Uo=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Do=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Lo=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,wo=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Io=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,yo=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,No=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Fo=`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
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
} // validated`,Oo=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Bo=`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Go=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ho=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Vo=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,zo=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ko="gl_FragColor = linearToOutputTexel( gl_FragColor );",Wo=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xo=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Yo=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Ko=`#ifdef USE_ENVMAP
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
#endif`,qo=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,$o=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Zo=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Qo=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jo=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,jo=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,es=`#ifdef USE_GRADIENTMAP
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
}`,ts=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ns=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,is=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,rs=`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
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
#endif`,as=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,os=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ss=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ls=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,cs=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,fs=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,us=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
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
		vec3 iridescenceF0;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
		float roughness = material.clearcoatRoughness;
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
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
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
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,ds=`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ps=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,hs=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ms=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_s=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,vs=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gs=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ss=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Es=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ms=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ts=`#if defined( USE_POINTS_UV )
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
#endif`,xs=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,As=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Rs=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,bs=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Cs=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ps=`#ifdef USE_MORPHTARGETS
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
#endif`,Us=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ds=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Ls=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ws=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Is=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ys=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ns=`#ifdef USE_NORMALMAP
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
#endif`,Fs=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Os=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Bs=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Gs=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Hs=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Vs=`vec3 packNormalToRGB( const in vec3 normal ) {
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
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,zs=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ks=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ws=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Xs=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ys=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ks=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,qs=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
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
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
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
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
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
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,$s=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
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
#endif`,Zs=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,Qs=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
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
	#if NUM_POINT_LIGHT_SHADOWS > 0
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
}`,Js=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,js=`#ifdef USE_SKINNING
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
#endif`,el=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,tl=`#ifdef USE_SKINNING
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
#endif`,nl=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,il=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,rl=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,al=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,ol=`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,sl=`#ifdef USE_TRANSMISSION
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
#endif`,ll=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,cl=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,fl=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ul=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const dl=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pl=`uniform sampler2D t2D;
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
}`,hl=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ml=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_l=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,vl=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gl=`#include <common>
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
}`,Sl=`#if DEPTH_PACKING == 3200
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
}`,El=`#define DISTANCE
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
}`,Ml=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Tl=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,xl=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Al=`uniform float scale;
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
}`,Rl=`uniform vec3 diffuse;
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
}`,bl=`#include <common>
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
}`,Cl=`uniform vec3 diffuse;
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
}`,Pl=`#define LAMBERT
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
}`,Ul=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,Dl=`#define MATCAP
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
}`,Ll=`#define MATCAP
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
}`,wl=`#define NORMAL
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
}`,Il=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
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
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,yl=`#define PHONG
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
}`,Nl=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
}`,Fl=`#define STANDARD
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
}`,Ol=`#define STANDARD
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
#ifdef USE_DISPERSION
	uniform float dispersion;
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
#include <packing>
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
#include <cube_uv_reflection_fragment>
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,Bl=`#define TOON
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
}`,Gl=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
}`,Hl=`uniform float size;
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
}`,Vl=`uniform vec3 diffuse;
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
}`,zl=`#include <common>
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
}`,kl=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,Wl=`uniform float rotation;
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
}`,Xl=`uniform vec3 diffuse;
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
}`,Ie={alphahash_fragment:po,alphahash_pars_fragment:ho,alphamap_fragment:mo,alphamap_pars_fragment:_o,alphatest_fragment:vo,alphatest_pars_fragment:go,aomap_fragment:So,aomap_pars_fragment:Eo,batching_pars_vertex:Mo,batching_vertex:To,begin_vertex:xo,beginnormal_vertex:Ao,bsdfs:Ro,iridescence_fragment:bo,bumpmap_pars_fragment:Co,clipping_planes_fragment:Po,clipping_planes_pars_fragment:Uo,clipping_planes_pars_vertex:Do,clipping_planes_vertex:Lo,color_fragment:wo,color_pars_fragment:Io,color_pars_vertex:yo,color_vertex:No,common:Fo,cube_uv_reflection_fragment:Oo,defaultnormal_vertex:Bo,displacementmap_pars_vertex:Go,displacementmap_vertex:Ho,emissivemap_fragment:Vo,emissivemap_pars_fragment:zo,colorspace_fragment:ko,colorspace_pars_fragment:Wo,envmap_fragment:Xo,envmap_common_pars_fragment:Yo,envmap_pars_fragment:Ko,envmap_pars_vertex:qo,envmap_physical_pars_fragment:as,envmap_vertex:$o,fog_vertex:Zo,fog_pars_vertex:Qo,fog_fragment:Jo,fog_pars_fragment:jo,gradientmap_pars_fragment:es,lightmap_pars_fragment:ts,lights_lambert_fragment:ns,lights_lambert_pars_fragment:is,lights_pars_begin:rs,lights_toon_fragment:os,lights_toon_pars_fragment:ss,lights_phong_fragment:ls,lights_phong_pars_fragment:cs,lights_physical_fragment:fs,lights_physical_pars_fragment:us,lights_fragment_begin:ds,lights_fragment_maps:ps,lights_fragment_end:hs,logdepthbuf_fragment:ms,logdepthbuf_pars_fragment:_s,logdepthbuf_pars_vertex:vs,logdepthbuf_vertex:gs,map_fragment:Ss,map_pars_fragment:Es,map_particle_fragment:Ms,map_particle_pars_fragment:Ts,metalnessmap_fragment:xs,metalnessmap_pars_fragment:As,morphinstance_vertex:Rs,morphcolor_vertex:bs,morphnormal_vertex:Cs,morphtarget_pars_vertex:Ps,morphtarget_vertex:Us,normal_fragment_begin:Ds,normal_fragment_maps:Ls,normal_pars_fragment:ws,normal_pars_vertex:Is,normal_vertex:ys,normalmap_pars_fragment:Ns,clearcoat_normal_fragment_begin:Fs,clearcoat_normal_fragment_maps:Os,clearcoat_pars_fragment:Bs,iridescence_pars_fragment:Gs,opaque_fragment:Hs,packing:Vs,premultiplied_alpha_fragment:zs,project_vertex:ks,dithering_fragment:Ws,dithering_pars_fragment:Xs,roughnessmap_fragment:Ys,roughnessmap_pars_fragment:Ks,shadowmap_pars_fragment:qs,shadowmap_pars_vertex:$s,shadowmap_vertex:Zs,shadowmask_pars_fragment:Qs,skinbase_vertex:Js,skinning_pars_vertex:js,skinning_vertex:el,skinnormal_vertex:tl,specularmap_fragment:nl,specularmap_pars_fragment:il,tonemapping_fragment:rl,tonemapping_pars_fragment:al,transmission_fragment:ol,transmission_pars_fragment:sl,uv_pars_fragment:ll,uv_pars_vertex:cl,uv_vertex:fl,worldpos_vertex:ul,background_vert:dl,background_frag:pl,backgroundCube_vert:hl,backgroundCube_frag:ml,cube_vert:_l,cube_frag:vl,depth_vert:gl,depth_frag:Sl,distanceRGBA_vert:El,distanceRGBA_frag:Ml,equirect_vert:Tl,equirect_frag:xl,linedashed_vert:Al,linedashed_frag:Rl,meshbasic_vert:bl,meshbasic_frag:Cl,meshlambert_vert:Pl,meshlambert_frag:Ul,meshmatcap_vert:Dl,meshmatcap_frag:Ll,meshnormal_vert:wl,meshnormal_frag:Il,meshphong_vert:yl,meshphong_frag:Nl,meshphysical_vert:Fl,meshphysical_frag:Ol,meshtoon_vert:Bl,meshtoon_frag:Gl,points_vert:Hl,points_frag:Vl,shadow_vert:zl,shadow_frag:kl,sprite_vert:Wl,sprite_frag:Xl},ie={common:{diffuse:{value:new ze(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Be}},envmap:{envMap:{value:null},envMapRotation:{value:new Be},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Be}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Be}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Be},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Be},normalScale:{value:new Ze(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Be},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Be}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Be}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Be}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ze(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ze(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0},uvTransform:{value:new Be}},sprite:{diffuse:{value:new ze(16777215)},opacity:{value:1},center:{value:new Ze(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Be},alphaMap:{value:null},alphaMapTransform:{value:new Be},alphaTest:{value:0}}},Et={basic:{uniforms:ft([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.fog]),vertexShader:Ie.meshbasic_vert,fragmentShader:Ie.meshbasic_frag},lambert:{uniforms:ft([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,ie.lights,{emissive:{value:new ze(0)}}]),vertexShader:Ie.meshlambert_vert,fragmentShader:Ie.meshlambert_frag},phong:{uniforms:ft([ie.common,ie.specularmap,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,ie.lights,{emissive:{value:new ze(0)},specular:{value:new ze(1118481)},shininess:{value:30}}]),vertexShader:Ie.meshphong_vert,fragmentShader:Ie.meshphong_frag},standard:{uniforms:ft([ie.common,ie.envmap,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.roughnessmap,ie.metalnessmap,ie.fog,ie.lights,{emissive:{value:new ze(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ie.meshphysical_vert,fragmentShader:Ie.meshphysical_frag},toon:{uniforms:ft([ie.common,ie.aomap,ie.lightmap,ie.emissivemap,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.gradientmap,ie.fog,ie.lights,{emissive:{value:new ze(0)}}]),vertexShader:Ie.meshtoon_vert,fragmentShader:Ie.meshtoon_frag},matcap:{uniforms:ft([ie.common,ie.bumpmap,ie.normalmap,ie.displacementmap,ie.fog,{matcap:{value:null}}]),vertexShader:Ie.meshmatcap_vert,fragmentShader:Ie.meshmatcap_frag},points:{uniforms:ft([ie.points,ie.fog]),vertexShader:Ie.points_vert,fragmentShader:Ie.points_frag},dashed:{uniforms:ft([ie.common,ie.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ie.linedashed_vert,fragmentShader:Ie.linedashed_frag},depth:{uniforms:ft([ie.common,ie.displacementmap]),vertexShader:Ie.depth_vert,fragmentShader:Ie.depth_frag},normal:{uniforms:ft([ie.common,ie.bumpmap,ie.normalmap,ie.displacementmap,{opacity:{value:1}}]),vertexShader:Ie.meshnormal_vert,fragmentShader:Ie.meshnormal_frag},sprite:{uniforms:ft([ie.sprite,ie.fog]),vertexShader:Ie.sprite_vert,fragmentShader:Ie.sprite_frag},background:{uniforms:{uvTransform:{value:new Be},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ie.background_vert,fragmentShader:Ie.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Be}},vertexShader:Ie.backgroundCube_vert,fragmentShader:Ie.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ie.cube_vert,fragmentShader:Ie.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ie.equirect_vert,fragmentShader:Ie.equirect_frag},distanceRGBA:{uniforms:ft([ie.common,ie.displacementmap,{referencePosition:{value:new ye},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ie.distanceRGBA_vert,fragmentShader:Ie.distanceRGBA_frag},shadow:{uniforms:ft([ie.lights,ie.fog,{color:{value:new ze(0)},opacity:{value:1}}]),vertexShader:Ie.shadow_vert,fragmentShader:Ie.shadow_frag}};Et.physical={uniforms:ft([Et.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Be},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Be},clearcoatNormalScale:{value:new Ze(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Be},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Be},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Be},sheen:{value:0},sheenColor:{value:new ze(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Be},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Be},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Be},transmissionSamplerSize:{value:new Ze},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Be},attenuationDistance:{value:0},attenuationColor:{value:new ze(0)},specularColor:{value:new ze(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Be},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Be},anisotropyVector:{value:new Ze},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Be}}]),vertexShader:Ie.meshphysical_vert,fragmentShader:Ie.meshphysical_frag};const cn={r:0,b:0,g:0},wt=new Cr,Yl=new Jt;function Kl(e,n,t,i,s,r,u){const f=new ze(0);let x=r===!0?0:1,_,S,v=null,E=0,g=null;function y(C){let M=C.isScene===!0?C.background:null;return M&&M.isTexture&&(M=(C.backgroundBlurriness>0?t:n).get(M)),M}function b(C){let M=!1;const F=y(C);F===null?a(f,x):F&&F.isColor&&(a(F,1),M=!0);const D=e.xr.getEnvironmentBlendMode();D==="additive"?i.buffers.color.setClear(0,0,0,1,u):D==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,u),(e.autoClear||M)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function c(C,M){const F=y(M);F&&(F.isCubeTexture||F.mapping===Tn)?(S===void 0&&(S=new bt(new Qn(1,1,1),new ht({name:"BackgroundCubeMaterial",uniforms:Oi(Et.backgroundCube.uniforms),vertexShader:Et.backgroundCube.vertexShader,fragmentShader:Et.backgroundCube.fragmentShader,side:gt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),S.geometry.deleteAttribute("normal"),S.geometry.deleteAttribute("uv"),S.onBeforeRender=function(D,N,k){this.matrixWorld.copyPosition(k.matrixWorld)},Object.defineProperty(S.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(S)),wt.copy(M.backgroundRotation),wt.x*=-1,wt.y*=-1,wt.z*=-1,F.isCubeTexture&&F.isRenderTargetTexture===!1&&(wt.y*=-1,wt.z*=-1),S.material.uniforms.envMap.value=F,S.material.uniforms.flipEnvMap.value=F.isCubeTexture&&F.isRenderTargetTexture===!1?-1:1,S.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,S.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,S.material.uniforms.backgroundRotation.value.setFromMatrix4(Yl.makeRotationFromEuler(wt)),S.material.toneMapped=it.getTransfer(F.colorSpace)!==Ke,(v!==F||E!==F.version||g!==e.toneMapping)&&(S.material.needsUpdate=!0,v=F,E=F.version,g=e.toneMapping),S.layers.enableAll(),C.unshift(S,S.geometry,S.material,0,0,null)):F&&F.isTexture&&(_===void 0&&(_=new bt(new Er(2,2),new ht({name:"BackgroundMaterial",uniforms:Oi(Et.background.uniforms),vertexShader:Et.background.vertexShader,fragmentShader:Et.background.fragmentShader,side:jt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),_.geometry.deleteAttribute("normal"),Object.defineProperty(_.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(_)),_.material.uniforms.t2D.value=F,_.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,_.material.toneMapped=it.getTransfer(F.colorSpace)!==Ke,F.matrixAutoUpdate===!0&&F.updateMatrix(),_.material.uniforms.uvTransform.value.copy(F.matrix),(v!==F||E!==F.version||g!==e.toneMapping)&&(_.material.needsUpdate=!0,v=F,E=F.version,g=e.toneMapping),_.layers.enableAll(),C.unshift(_,_.geometry,_.material,0,0,null))}function a(C,M){C.getRGB(cn,br(e)),i.buffers.color.setClear(cn.r,cn.g,cn.b,M,u)}function U(){S!==void 0&&(S.geometry.dispose(),S.material.dispose(),S=void 0),_!==void 0&&(_.geometry.dispose(),_.material.dispose(),_=void 0)}return{getClearColor:function(){return f},setClearColor:function(C,M=1){f.set(C),x=M,a(f,x)},getClearAlpha:function(){return x},setClearAlpha:function(C){x=C,a(f,x)},render:b,addToRenderList:c,dispose:U}}function ql(e,n){const t=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},s=E(null);let r=s,u=!1;function f(d,P,B,X,Y){let $=!1;const W=v(X,B,P);r!==W&&(r=W,_(r.object)),$=g(d,X,B,Y),$&&y(d,X,B,Y),Y!==null&&n.update(Y,e.ELEMENT_ARRAY_BUFFER),($||u)&&(u=!1,M(d,P,B,X),Y!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(Y).buffer))}function x(){return e.createVertexArray()}function _(d){return e.bindVertexArray(d)}function S(d){return e.deleteVertexArray(d)}function v(d,P,B){const X=B.wireframe===!0;let Y=i[d.id];Y===void 0&&(Y={},i[d.id]=Y);let $=Y[P.id];$===void 0&&($={},Y[P.id]=$);let W=$[X];return W===void 0&&(W=E(x()),$[X]=W),W}function E(d){const P=[],B=[],X=[];for(let Y=0;Y<t;Y++)P[Y]=0,B[Y]=0,X[Y]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:B,attributeDivisors:X,object:d,attributes:{},index:null}}function g(d,P,B,X){const Y=r.attributes,$=P.attributes;let W=0;const ne=B.getAttributes();for(const H in ne)if(ne[H].location>=0){const Te=Y[H];let Le=$[H];if(Le===void 0&&(H==="instanceMatrix"&&d.instanceMatrix&&(Le=d.instanceMatrix),H==="instanceColor"&&d.instanceColor&&(Le=d.instanceColor)),Te===void 0||Te.attribute!==Le||Le&&Te.data!==Le.data)return!0;W++}return r.attributesNum!==W||r.index!==X}function y(d,P,B,X){const Y={},$=P.attributes;let W=0;const ne=B.getAttributes();for(const H in ne)if(ne[H].location>=0){let Te=$[H];Te===void 0&&(H==="instanceMatrix"&&d.instanceMatrix&&(Te=d.instanceMatrix),H==="instanceColor"&&d.instanceColor&&(Te=d.instanceColor));const Le={};Le.attribute=Te,Te&&Te.data&&(Le.data=Te.data),Y[H]=Le,W++}r.attributes=Y,r.attributesNum=W,r.index=X}function b(){const d=r.newAttributes;for(let P=0,B=d.length;P<B;P++)d[P]=0}function c(d){a(d,0)}function a(d,P){const B=r.newAttributes,X=r.enabledAttributes,Y=r.attributeDivisors;B[d]=1,X[d]===0&&(e.enableVertexAttribArray(d),X[d]=1),Y[d]!==P&&(e.vertexAttribDivisor(d,P),Y[d]=P)}function U(){const d=r.newAttributes,P=r.enabledAttributes;for(let B=0,X=P.length;B<X;B++)P[B]!==d[B]&&(e.disableVertexAttribArray(B),P[B]=0)}function C(d,P,B,X,Y,$,W){W===!0?e.vertexAttribIPointer(d,P,B,Y,$):e.vertexAttribPointer(d,P,B,X,Y,$)}function M(d,P,B,X){b();const Y=X.attributes,$=B.getAttributes(),W=P.defaultAttributeValues;for(const ne in $){const H=$[ne];if(H.location>=0){let ve=Y[ne];if(ve===void 0&&(ne==="instanceMatrix"&&d.instanceMatrix&&(ve=d.instanceMatrix),ne==="instanceColor"&&d.instanceColor&&(ve=d.instanceColor)),ve!==void 0){const Te=ve.normalized,Le=ve.itemSize,Ge=n.get(ve);if(Ge===void 0)continue;const tt=Ge.buffer,je=Ge.type,ke=Ge.bytesPerElement,V=je===e.INT||je===e.UNSIGNED_INT||ve.gpuType===Mr;if(ve.isInterleavedBufferAttribute){const q=ve.data,ce=q.stride,Ce=ve.offset;if(q.isInstancedInterleavedBuffer){for(let Se=0;Se<H.locationSize;Se++)a(H.location+Se,q.meshPerAttribute);d.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let Se=0;Se<H.locationSize;Se++)c(H.location+Se);e.bindBuffer(e.ARRAY_BUFFER,tt);for(let Se=0;Se<H.locationSize;Se++)C(H.location+Se,Le/H.locationSize,je,Te,ce*ke,(Ce+Le/H.locationSize*Se)*ke,V)}else{if(ve.isInstancedBufferAttribute){for(let q=0;q<H.locationSize;q++)a(H.location+q,ve.meshPerAttribute);d.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=ve.meshPerAttribute*ve.count)}else for(let q=0;q<H.locationSize;q++)c(H.location+q);e.bindBuffer(e.ARRAY_BUFFER,tt);for(let q=0;q<H.locationSize;q++)C(H.location+q,Le/H.locationSize,je,Te,Le*ke,Le/H.locationSize*q*ke,V)}}else if(W!==void 0){const Te=W[ne];if(Te!==void 0)switch(Te.length){case 2:e.vertexAttrib2fv(H.location,Te);break;case 3:e.vertexAttrib3fv(H.location,Te);break;case 4:e.vertexAttrib4fv(H.location,Te);break;default:e.vertexAttrib1fv(H.location,Te)}}}}U()}function F(){k();for(const d in i){const P=i[d];for(const B in P){const X=P[B];for(const Y in X)S(X[Y].object),delete X[Y];delete P[B]}delete i[d]}}function D(d){if(i[d.id]===void 0)return;const P=i[d.id];for(const B in P){const X=P[B];for(const Y in X)S(X[Y].object),delete X[Y];delete P[B]}delete i[d.id]}function N(d){for(const P in i){const B=i[P];if(B[d.id]===void 0)continue;const X=B[d.id];for(const Y in X)S(X[Y].object),delete X[Y];delete B[d.id]}}function k(){h(),u=!0,r!==s&&(r=s,_(r.object))}function h(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:f,reset:k,resetDefaultState:h,dispose:F,releaseStatesOfGeometry:D,releaseStatesOfProgram:N,initAttributes:b,enableAttribute:c,disableUnusedAttributes:U}}function $l(e,n,t){let i;function s(_){i=_}function r(_,S){e.drawArrays(i,_,S),t.update(S,i,1)}function u(_,S,v){v!==0&&(e.drawArraysInstanced(i,_,S,v),t.update(S,i,v))}function f(_,S,v){if(v===0)return;n.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,_,0,S,0,v);let g=0;for(let y=0;y<v;y++)g+=S[y];t.update(g,i,1)}function x(_,S,v,E){if(v===0)return;const g=n.get("WEBGL_multi_draw");if(g===null)for(let y=0;y<_.length;y++)u(_[y],S[y],E[y]);else{g.multiDrawArraysInstancedWEBGL(i,_,0,S,0,E,0,v);let y=0;for(let b=0;b<v;b++)y+=S[b]*E[b];t.update(y,i,1)}}this.setMode=s,this.render=r,this.renderInstances=u,this.renderMultiDraw=f,this.renderMultiDrawInstances=x}function Zl(e,n,t,i){let s;function r(){if(s!==void 0)return s;if(n.has("EXT_texture_filter_anisotropic")===!0){const N=n.get("EXT_texture_filter_anisotropic");s=e.getParameter(N.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function u(N){return!(N!==Rt&&i.convert(N)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function f(N){const k=N===Pt&&(n.has("EXT_color_buffer_half_float")||n.has("EXT_color_buffer_float"));return!(N!==Ot&&i.convert(N)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&N!==Ft&&!k)}function x(N){if(N==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";N="mediump"}return N==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let _=t.precision!==void 0?t.precision:"highp";const S=x(_);S!==_&&(console.warn("THREE.WebGLRenderer:",_,"not supported, using",S,"instead."),_=S);const v=t.logarithmicDepthBuffer===!0,E=t.reversedDepthBuffer===!0&&n.has("EXT_clip_control"),g=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),y=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),b=e.getParameter(e.MAX_TEXTURE_SIZE),c=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),a=e.getParameter(e.MAX_VERTEX_ATTRIBS),U=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),C=e.getParameter(e.MAX_VARYING_VECTORS),M=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),F=y>0,D=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:x,textureFormatReadable:u,textureTypeReadable:f,precision:_,logarithmicDepthBuffer:v,reversedDepthBuffer:E,maxTextures:g,maxVertexTextures:y,maxTextureSize:b,maxCubemapSize:c,maxAttributes:a,maxVertexUniforms:U,maxVaryings:C,maxFragmentUniforms:M,vertexTextures:F,maxSamples:D}}function Ql(e){const n=this;let t=null,i=0,s=!1,r=!1;const u=new Ra,f=new Be,x={value:null,needsUpdate:!1};this.uniform=x,this.numPlanes=0,this.numIntersection=0,this.init=function(v,E){const g=v.length!==0||E||i!==0||s;return s=E,i=v.length,g},this.beginShadows=function(){r=!0,S(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(v,E){t=S(v,E,0)},this.setState=function(v,E,g){const y=v.clippingPlanes,b=v.clipIntersection,c=v.clipShadows,a=e.get(v);if(!s||y===null||y.length===0||r&&!c)r?S(null):_();else{const U=r?0:i,C=U*4;let M=a.clippingState||null;x.value=M,M=S(y,E,C,g);for(let F=0;F!==C;++F)M[F]=t[F];a.clippingState=M,this.numIntersection=b?this.numPlanes:0,this.numPlanes+=U}};function _(){x.value!==t&&(x.value=t,x.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function S(v,E,g,y){const b=v!==null?v.length:0;let c=null;if(b!==0){if(c=x.value,y!==!0||c===null){const a=g+b*4,U=E.matrixWorldInverse;f.getNormalMatrix(U),(c===null||c.length<a)&&(c=new Float32Array(a));for(let C=0,M=g;C!==b;++C,M+=4)u.copy(v[C]).applyMatrix4(U,f),u.normal.toArray(c,M),c[M+3]=u.constant}x.value=c,x.needsUpdate=!0}return n.numPlanes=b,n.numIntersection=0,c}}function Jl(e){let n=new WeakMap;function t(u,f){return f===Kn?u.mapping=nn:f===qn&&(u.mapping=kt),u}function i(u){if(u&&u.isTexture){const f=u.mapping;if(f===Kn||f===qn)if(n.has(u)){const x=n.get(u).texture;return t(x,u.mapping)}else{const x=u.image;if(x&&x.height>0){const _=new Ha(x.height);return _.fromEquirectangularTexture(e,u),n.set(u,_),u.addEventListener("dispose",s),t(_.texture,u.mapping)}else return null}}return u}function s(u){const f=u.target;f.removeEventListener("dispose",s);const x=n.get(f);x!==void 0&&(n.delete(f),x.dispose())}function r(){n=new WeakMap}return{get:i,dispose:r}}const zt=4,Vi=[.125,.215,.35,.446,.526,.582],Nt=20,wn=new Ur,zi=new ze;let In=null,yn=0,Nn=0,Fn=!1;const yt=(1+Math.sqrt(5))/2,Gt=1/yt,ki=[new ye(-yt,Gt,0),new ye(yt,Gt,0),new ye(-Gt,0,yt),new ye(Gt,0,yt),new ye(0,yt,-Gt),new ye(0,yt,Gt),new ye(-1,1,-1),new ye(1,1,-1),new ye(-1,1,1),new ye(1,1,1)],jl=new ye;class Wi{constructor(n){this._renderer=n,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(n,t=0,i=.1,s=100,r={}){const{size:u=256,position:f=jl}=r;In=this._renderer.getRenderTarget(),yn=this._renderer.getActiveCubeFace(),Nn=this._renderer.getActiveMipmapLevel(),Fn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(u);const x=this._allocateTargets();return x.depthBuffer=!0,this._sceneToCubeUV(n,i,s,x,f),t>0&&this._blur(x,0,0,t),this._applyPMREM(x),this._cleanup(x),x}fromEquirectangular(n,t=null){return this._fromTexture(n,t)}fromCubemap(n,t=null){return this._fromTexture(n,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ki(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Yi(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(n){this._lodMax=Math.floor(Math.log2(n)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let n=0;n<this._lodPlanes.length;n++)this._lodPlanes[n].dispose()}_cleanup(n){this._renderer.setRenderTarget(In,yn,Nn),this._renderer.xr.enabled=Fn,n.scissorTest=!1,fn(n,0,0,n.width,n.height)}_fromTexture(n,t){n.mapping===nn||n.mapping===kt?this._setSize(n.image.length===0?16:n.image[0].width||n.image[0].image.width):this._setSize(n.image.width/4),In=this._renderer.getRenderTarget(),yn=this._renderer.getActiveCubeFace(),Nn=this._renderer.getActiveMipmapLevel(),Fn=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=t||this._allocateTargets();return this._textureToCubeUV(n,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const n=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Vt,minFilter:Vt,generateMipmaps:!1,type:Pt,format:Rt,colorSpace:En,depthBuffer:!1},s=Xi(n,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==n||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Xi(n,t,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ec(r)),this._blurMaterial=tc(r,n,t)}return s}_compileMaterial(n){const t=new bt(this._lodPlanes[0],n);this._renderer.compile(t,wn)}_sceneToCubeUV(n,t,i,s,r){const x=new dn(90,1,t,i),_=[1,-1,1,1,1,1],S=[1,1,1,-1,-1,-1],v=this._renderer,E=v.autoClear,g=v.toneMapping;v.getClearColor(zi),v.toneMapping=Ct,v.autoClear=!1,v.state.buffers.depth.getReversed()&&(v.setRenderTarget(s),v.clearDepth(),v.setRenderTarget(null));const b=new Dr({name:"PMREM.Background",side:gt,depthWrite:!1,depthTest:!1}),c=new bt(new Qn,b);let a=!1;const U=n.background;U?U.isColor&&(b.color.copy(U),n.background=null,a=!0):(b.color.copy(zi),a=!0);for(let C=0;C<6;C++){const M=C%3;M===0?(x.up.set(0,_[C],0),x.position.set(r.x,r.y,r.z),x.lookAt(r.x+S[C],r.y,r.z)):M===1?(x.up.set(0,0,_[C]),x.position.set(r.x,r.y,r.z),x.lookAt(r.x,r.y+S[C],r.z)):(x.up.set(0,_[C],0),x.position.set(r.x,r.y,r.z),x.lookAt(r.x,r.y,r.z+S[C]));const F=this._cubeSize;fn(s,M*F,C>2?F:0,F,F),v.setRenderTarget(s),a&&v.render(c,x),v.render(n,x)}c.geometry.dispose(),c.material.dispose(),v.toneMapping=g,v.autoClear=E,n.background=U}_textureToCubeUV(n,t){const i=this._renderer,s=n.mapping===nn||n.mapping===kt;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ki()),this._cubemapMaterial.uniforms.flipEnvMap.value=n.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Yi());const r=s?this._cubemapMaterial:this._equirectMaterial,u=new bt(this._lodPlanes[0],r),f=r.uniforms;f.envMap.value=n;const x=this._cubeSize;fn(t,0,0,3*x,2*x),i.setRenderTarget(t),i.render(u,wn)}_applyPMREM(n){const t=this._renderer,i=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const u=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),f=ki[(s-r-1)%ki.length];this._blur(n,r-1,r,u,f)}t.autoClear=i}_blur(n,t,i,s,r){const u=this._pingPongRenderTarget;this._halfBlur(n,u,t,i,s,"latitudinal",r),this._halfBlur(u,n,i,i,s,"longitudinal",r)}_halfBlur(n,t,i,s,r,u,f){const x=this._renderer,_=this._blurMaterial;u!=="latitudinal"&&u!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const S=3,v=new bt(this._lodPlanes[s],_),E=_.uniforms,g=this._sizeLods[i]-1,y=isFinite(r)?Math.PI/(2*g):2*Math.PI/(2*Nt-1),b=r/y,c=isFinite(r)?1+Math.floor(S*b):Nt;c>Nt&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${c} samples when the maximum is set to ${Nt}`);const a=[];let U=0;for(let N=0;N<Nt;++N){const k=N/b,h=Math.exp(-k*k/2);a.push(h),N===0?U+=h:N<c&&(U+=2*h)}for(let N=0;N<a.length;N++)a[N]=a[N]/U;E.envMap.value=n.texture,E.samples.value=c,E.weights.value=a,E.latitudinal.value=u==="latitudinal",f&&(E.poleAxis.value=f);const{_lodMax:C}=this;E.dTheta.value=y,E.mipInt.value=C-i;const M=this._sizeLods[s],F=3*M*(s>C-zt?s-C+zt:0),D=4*(this._cubeSize-M);fn(t,F,D,3*M,2*M),x.setRenderTarget(t),x.render(v,wn)}}function ec(e){const n=[],t=[],i=[];let s=e;const r=e-zt+1+Vi.length;for(let u=0;u<r;u++){const f=Math.pow(2,s);t.push(f);let x=1/f;u>e-zt?x=Vi[u-e+zt-1]:u===0&&(x=0),i.push(x);const _=1/(f-2),S=-_,v=1+_,E=[S,S,v,S,v,v,S,S,v,v,S,v],g=6,y=6,b=3,c=2,a=1,U=new Float32Array(b*y*g),C=new Float32Array(c*y*g),M=new Float32Array(a*y*g);for(let D=0;D<g;D++){const N=D%3*2/3-1,k=D>2?0:-1,h=[N,k,0,N+2/3,k,0,N+2/3,k+1,0,N,k,0,N+2/3,k+1,0,N,k+1,0];U.set(h,b*y*D),C.set(E,c*y*D);const d=[D,D,D,D,D,D];M.set(d,a*y*D)}const F=new Mn;F.setAttribute("position",new Qt(U,b)),F.setAttribute("uv",new Qt(C,c)),F.setAttribute("faceIndex",new Qt(M,a)),n.push(F),s>zt&&s--}return{lodPlanes:n,sizeLods:t,sigmas:i}}function Xi(e,n,t){const i=new Mt(e,n,t);return i.texture.mapping=Tn,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function fn(e,n,t,i,s){e.viewport.set(n,t,i,s),e.scissor.set(n,t,i,s)}function tc(e,n,t){const i=new Float32Array(Nt),s=new ye(0,1,0);return new ht({name:"SphericalGaussianBlur",defines:{n:Nt,CUBEUV_TEXEL_WIDTH:1/n,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Jn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ut,depthTest:!1,depthWrite:!1})}function Yi(){return new ht({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Jn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ut,depthTest:!1,depthWrite:!1})}function Ki(){return new ht({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Jn(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ut,depthTest:!1,depthWrite:!1})}function Jn(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function nc(e){let n=new WeakMap,t=null;function i(f){if(f&&f.isTexture){const x=f.mapping,_=x===Kn||x===qn,S=x===nn||x===kt;if(_||S){let v=n.get(f);const E=v!==void 0?v.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==E)return t===null&&(t=new Wi(e)),v=_?t.fromEquirectangular(f,v):t.fromCubemap(f,v),v.texture.pmremVersion=f.pmremVersion,n.set(f,v),v.texture;if(v!==void 0)return v.texture;{const g=f.image;return _&&g&&g.height>0||S&&g&&s(g)?(t===null&&(t=new Wi(e)),v=_?t.fromEquirectangular(f):t.fromCubemap(f),v.texture.pmremVersion=f.pmremVersion,n.set(f,v),f.addEventListener("dispose",r),v.texture):null}}}return f}function s(f){let x=0;const _=6;for(let S=0;S<_;S++)f[S]!==void 0&&x++;return x===_}function r(f){const x=f.target;x.removeEventListener("dispose",r);const _=n.get(x);_!==void 0&&(n.delete(x),_.dispose())}function u(){n=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:u}}function ic(e){const n={};function t(i){if(n[i]!==void 0)return n[i];let s;switch(i){case"WEBGL_depth_texture":s=e.getExtension("WEBGL_depth_texture")||e.getExtension("MOZ_WEBGL_depth_texture")||e.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=e.getExtension("EXT_texture_filter_anisotropic")||e.getExtension("MOZ_EXT_texture_filter_anisotropic")||e.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=e.getExtension("WEBGL_compressed_texture_s3tc")||e.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=e.getExtension("WEBGL_compressed_texture_pvrtc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=e.getExtension(i)}return n[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){const s=t(i);return s===null&&Bn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function rc(e,n,t,i){const s={},r=new WeakMap;function u(v){const E=v.target;E.index!==null&&n.remove(E.index);for(const y in E.attributes)n.remove(E.attributes[y]);E.removeEventListener("dispose",u),delete s[E.id];const g=r.get(E);g&&(n.remove(g),r.delete(E)),i.releaseStatesOfGeometry(E),E.isInstancedBufferGeometry===!0&&delete E._maxInstanceCount,t.memory.geometries--}function f(v,E){return s[E.id]===!0||(E.addEventListener("dispose",u),s[E.id]=!0,t.memory.geometries++),E}function x(v){const E=v.attributes;for(const g in E)n.update(E[g],e.ARRAY_BUFFER)}function _(v){const E=[],g=v.index,y=v.attributes.position;let b=0;if(g!==null){const U=g.array;b=g.version;for(let C=0,M=U.length;C<M;C+=3){const F=U[C+0],D=U[C+1],N=U[C+2];E.push(F,D,D,N,N,F)}}else if(y!==void 0){const U=y.array;b=y.version;for(let C=0,M=U.length/3-1;C<M;C+=3){const F=C+0,D=C+1,N=C+2;E.push(F,D,D,N,N,F)}}else return;const c=new(Xa(E)?ka:Wa)(E,1);c.version=b;const a=r.get(v);a&&n.remove(a),r.set(v,c)}function S(v){const E=r.get(v);if(E){const g=v.index;g!==null&&E.version<g.version&&_(v)}else _(v);return r.get(v)}return{get:f,update:x,getWireframeAttribute:S}}function ac(e,n,t){let i;function s(E){i=E}let r,u;function f(E){r=E.type,u=E.bytesPerElement}function x(E,g){e.drawElements(i,g,r,E*u),t.update(g,i,1)}function _(E,g,y){y!==0&&(e.drawElementsInstanced(i,g,r,E*u,y),t.update(g,i,y))}function S(E,g,y){if(y===0)return;n.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,g,0,r,E,0,y);let c=0;for(let a=0;a<y;a++)c+=g[a];t.update(c,i,1)}function v(E,g,y,b){if(y===0)return;const c=n.get("WEBGL_multi_draw");if(c===null)for(let a=0;a<E.length;a++)_(E[a]/u,g[a],b[a]);else{c.multiDrawElementsInstancedWEBGL(i,g,0,r,E,0,b,0,y);let a=0;for(let U=0;U<y;U++)a+=g[U]*b[U];t.update(a,i,1)}}this.setMode=s,this.setIndex=f,this.render=x,this.renderInstances=_,this.renderMultiDraw=S,this.renderMultiDrawInstances=v}function oc(e){const n={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,u,f){switch(t.calls++,u){case e.TRIANGLES:t.triangles+=f*(r/3);break;case e.LINES:t.lines+=f*(r/2);break;case e.LINE_STRIP:t.lines+=f*(r-1);break;case e.LINE_LOOP:t.lines+=f*r;break;case e.POINTS:t.points+=f*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",u);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:n,render:t,programs:null,autoReset:!0,reset:s,update:i}}function sc(e,n,t){const i=new WeakMap,s=new ut;function r(u,f,x){const _=u.morphTargetInfluences,S=f.morphAttributes.position||f.morphAttributes.normal||f.morphAttributes.color,v=S!==void 0?S.length:0;let E=i.get(f);if(E===void 0||E.count!==v){let h=function(){N.dispose(),i.delete(f),f.removeEventListener("dispose",h)};E!==void 0&&E.texture.dispose();const g=f.morphAttributes.position!==void 0,y=f.morphAttributes.normal!==void 0,b=f.morphAttributes.color!==void 0,c=f.morphAttributes.position||[],a=f.morphAttributes.normal||[],U=f.morphAttributes.color||[];let C=0;g===!0&&(C=1),y===!0&&(C=2),b===!0&&(C=3);let M=f.attributes.position.count*C,F=1;M>n.maxTextureSize&&(F=Math.ceil(M/n.maxTextureSize),M=n.maxTextureSize);const D=new Float32Array(M*F*4*v),N=new Rr(D,M,F,v);N.type=Ft,N.needsUpdate=!0;const k=C*4;for(let d=0;d<v;d++){const P=c[d],B=a[d],X=U[d],Y=M*F*4*d;for(let $=0;$<P.count;$++){const W=$*k;g===!0&&(s.fromBufferAttribute(P,$),D[Y+W+0]=s.x,D[Y+W+1]=s.y,D[Y+W+2]=s.z,D[Y+W+3]=0),y===!0&&(s.fromBufferAttribute(B,$),D[Y+W+4]=s.x,D[Y+W+5]=s.y,D[Y+W+6]=s.z,D[Y+W+7]=0),b===!0&&(s.fromBufferAttribute(X,$),D[Y+W+8]=s.x,D[Y+W+9]=s.y,D[Y+W+10]=s.z,D[Y+W+11]=X.itemSize===4?s.w:1)}}E={count:v,texture:N,size:new Ze(M,F)},i.set(f,E),f.addEventListener("dispose",h)}if(u.isInstancedMesh===!0&&u.morphTexture!==null)x.getUniforms().setValue(e,"morphTexture",u.morphTexture,t);else{let g=0;for(let b=0;b<_.length;b++)g+=_[b];const y=f.morphTargetsRelative?1:1-g;x.getUniforms().setValue(e,"morphTargetBaseInfluence",y),x.getUniforms().setValue(e,"morphTargetInfluences",_)}x.getUniforms().setValue(e,"morphTargetsTexture",E.texture,t),x.getUniforms().setValue(e,"morphTargetsTextureSize",E.size)}return{update:r}}function lc(e,n,t,i){let s=new WeakMap;function r(x){const _=i.render.frame,S=x.geometry,v=n.get(x,S);if(s.get(v)!==_&&(n.update(v),s.set(v,_)),x.isInstancedMesh&&(x.hasEventListener("dispose",f)===!1&&x.addEventListener("dispose",f),s.get(x)!==_&&(t.update(x.instanceMatrix,e.ARRAY_BUFFER),x.instanceColor!==null&&t.update(x.instanceColor,e.ARRAY_BUFFER),s.set(x,_))),x.isSkinnedMesh){const E=x.skeleton;s.get(E)!==_&&(E.update(),s.set(E,_))}return v}function u(){s=new WeakMap}function f(x){const _=x.target;_.removeEventListener("dispose",f),t.remove(_.instanceMatrix),_.instanceColor!==null&&t.remove(_.instanceColor)}return{update:r,dispose:u}}const wr=new io,qi=new hr(1,1),Ir=new Rr,yr=new no,Nr=new to,$i=[],Zi=[],Qi=new Float32Array(16),Ji=new Float32Array(9),ji=new Float32Array(4);function Wt(e,n,t){const i=e[0];if(i<=0||i>0)return e;const s=n*t;let r=$i[s];if(r===void 0&&(r=new Float32Array(s),$i[s]=r),n!==0){i.toArray(r,0);for(let u=1,f=0;u!==n;++u)f+=t,e[u].toArray(r,f)}return r}function rt(e,n){if(e.length!==n.length)return!1;for(let t=0,i=e.length;t<i;t++)if(e[t]!==n[t])return!1;return!0}function at(e,n){for(let t=0,i=n.length;t<i;t++)e[t]=n[t]}function xn(e,n){let t=Zi[n];t===void 0&&(t=new Int32Array(n),Zi[n]=t);for(let i=0;i!==n;++i)t[i]=e.allocateTextureUnit();return t}function cc(e,n){const t=this.cache;t[0]!==n&&(e.uniform1f(this.addr,n),t[0]=n)}function fc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2f(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(rt(t,n))return;e.uniform2fv(this.addr,n),at(t,n)}}function uc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3f(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else if(n.r!==void 0)(t[0]!==n.r||t[1]!==n.g||t[2]!==n.b)&&(e.uniform3f(this.addr,n.r,n.g,n.b),t[0]=n.r,t[1]=n.g,t[2]=n.b);else{if(rt(t,n))return;e.uniform3fv(this.addr,n),at(t,n)}}function dc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4f(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(rt(t,n))return;e.uniform4fv(this.addr,n),at(t,n)}}function pc(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(rt(t,n))return;e.uniformMatrix2fv(this.addr,!1,n),at(t,n)}else{if(rt(t,i))return;ji.set(i),e.uniformMatrix2fv(this.addr,!1,ji),at(t,i)}}function hc(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(rt(t,n))return;e.uniformMatrix3fv(this.addr,!1,n),at(t,n)}else{if(rt(t,i))return;Ji.set(i),e.uniformMatrix3fv(this.addr,!1,Ji),at(t,i)}}function mc(e,n){const t=this.cache,i=n.elements;if(i===void 0){if(rt(t,n))return;e.uniformMatrix4fv(this.addr,!1,n),at(t,n)}else{if(rt(t,i))return;Qi.set(i),e.uniformMatrix4fv(this.addr,!1,Qi),at(t,i)}}function _c(e,n){const t=this.cache;t[0]!==n&&(e.uniform1i(this.addr,n),t[0]=n)}function vc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2i(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(rt(t,n))return;e.uniform2iv(this.addr,n),at(t,n)}}function gc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3i(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(rt(t,n))return;e.uniform3iv(this.addr,n),at(t,n)}}function Sc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4i(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(rt(t,n))return;e.uniform4iv(this.addr,n),at(t,n)}}function Ec(e,n){const t=this.cache;t[0]!==n&&(e.uniform1ui(this.addr,n),t[0]=n)}function Mc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y)&&(e.uniform2ui(this.addr,n.x,n.y),t[0]=n.x,t[1]=n.y);else{if(rt(t,n))return;e.uniform2uiv(this.addr,n),at(t,n)}}function Tc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z)&&(e.uniform3ui(this.addr,n.x,n.y,n.z),t[0]=n.x,t[1]=n.y,t[2]=n.z);else{if(rt(t,n))return;e.uniform3uiv(this.addr,n),at(t,n)}}function xc(e,n){const t=this.cache;if(n.x!==void 0)(t[0]!==n.x||t[1]!==n.y||t[2]!==n.z||t[3]!==n.w)&&(e.uniform4ui(this.addr,n.x,n.y,n.z,n.w),t[0]=n.x,t[1]=n.y,t[2]=n.z,t[3]=n.w);else{if(rt(t,n))return;e.uniform4uiv(this.addr,n),at(t,n)}}function Ac(e,n,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(e.uniform1i(this.addr,s),i[0]=s);let r;this.type===e.SAMPLER_2D_SHADOW?(qi.compareFunction=mr,r=qi):r=wr,t.setTexture2D(n||r,s)}function Rc(e,n,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(e.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(n||yr,s)}function bc(e,n,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(e.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(n||Nr,s)}function Cc(e,n,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(e.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(n||Ir,s)}function Pc(e){switch(e){case 5126:return cc;case 35664:return fc;case 35665:return uc;case 35666:return dc;case 35674:return pc;case 35675:return hc;case 35676:return mc;case 5124:case 35670:return _c;case 35667:case 35671:return vc;case 35668:case 35672:return gc;case 35669:case 35673:return Sc;case 5125:return Ec;case 36294:return Mc;case 36295:return Tc;case 36296:return xc;case 35678:case 36198:case 36298:case 36306:case 35682:return Ac;case 35679:case 36299:case 36307:return Rc;case 35680:case 36300:case 36308:case 36293:return bc;case 36289:case 36303:case 36311:case 36292:return Cc}}function Uc(e,n){e.uniform1fv(this.addr,n)}function Dc(e,n){const t=Wt(n,this.size,2);e.uniform2fv(this.addr,t)}function Lc(e,n){const t=Wt(n,this.size,3);e.uniform3fv(this.addr,t)}function wc(e,n){const t=Wt(n,this.size,4);e.uniform4fv(this.addr,t)}function Ic(e,n){const t=Wt(n,this.size,4);e.uniformMatrix2fv(this.addr,!1,t)}function yc(e,n){const t=Wt(n,this.size,9);e.uniformMatrix3fv(this.addr,!1,t)}function Nc(e,n){const t=Wt(n,this.size,16);e.uniformMatrix4fv(this.addr,!1,t)}function Fc(e,n){e.uniform1iv(this.addr,n)}function Oc(e,n){e.uniform2iv(this.addr,n)}function Bc(e,n){e.uniform3iv(this.addr,n)}function Gc(e,n){e.uniform4iv(this.addr,n)}function Hc(e,n){e.uniform1uiv(this.addr,n)}function Vc(e,n){e.uniform2uiv(this.addr,n)}function zc(e,n){e.uniform3uiv(this.addr,n)}function kc(e,n){e.uniform4uiv(this.addr,n)}function Wc(e,n,t){const i=this.cache,s=n.length,r=xn(t,s);rt(i,r)||(e.uniform1iv(this.addr,r),at(i,r));for(let u=0;u!==s;++u)t.setTexture2D(n[u]||wr,r[u])}function Xc(e,n,t){const i=this.cache,s=n.length,r=xn(t,s);rt(i,r)||(e.uniform1iv(this.addr,r),at(i,r));for(let u=0;u!==s;++u)t.setTexture3D(n[u]||yr,r[u])}function Yc(e,n,t){const i=this.cache,s=n.length,r=xn(t,s);rt(i,r)||(e.uniform1iv(this.addr,r),at(i,r));for(let u=0;u!==s;++u)t.setTextureCube(n[u]||Nr,r[u])}function Kc(e,n,t){const i=this.cache,s=n.length,r=xn(t,s);rt(i,r)||(e.uniform1iv(this.addr,r),at(i,r));for(let u=0;u!==s;++u)t.setTexture2DArray(n[u]||Ir,r[u])}function qc(e){switch(e){case 5126:return Uc;case 35664:return Dc;case 35665:return Lc;case 35666:return wc;case 35674:return Ic;case 35675:return yc;case 35676:return Nc;case 5124:case 35670:return Fc;case 35667:case 35671:return Oc;case 35668:case 35672:return Bc;case 35669:case 35673:return Gc;case 5125:return Hc;case 36294:return Vc;case 36295:return zc;case 36296:return kc;case 35678:case 36198:case 36298:case 36306:case 35682:return Wc;case 35679:case 36299:case 36307:return Xc;case 35680:case 36300:case 36308:case 36293:return Yc;case 36289:case 36303:case 36311:case 36292:return Kc}}class $c{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.setValue=Pc(t.type)}}class Zc{constructor(n,t,i){this.id=n,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=qc(t.type)}}class Qc{constructor(n){this.id=n,this.seq=[],this.map={}}setValue(n,t,i){const s=this.seq;for(let r=0,u=s.length;r!==u;++r){const f=s[r];f.setValue(n,t[f.id],i)}}}const On=/(\w+)(\])?(\[|\.)?/g;function er(e,n){e.seq.push(n),e.map[n.id]=n}function Jc(e,n,t){const i=e.name,s=i.length;for(On.lastIndex=0;;){const r=On.exec(i),u=On.lastIndex;let f=r[1];const x=r[2]==="]",_=r[3];if(x&&(f=f|0),_===void 0||_==="["&&u+2===s){er(t,_===void 0?new $c(f,e,n):new Zc(f,e,n));break}else{let v=t.map[f];v===void 0&&(v=new Qc(f),er(t,v)),t=v}}}class hn{constructor(n,t){this.seq=[],this.map={};const i=n.getProgramParameter(t,n.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=n.getActiveUniform(t,s),u=n.getUniformLocation(t,r.name);Jc(r,u,this)}}setValue(n,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(n,i,s)}setOptional(n,t,i){const s=t[i];s!==void 0&&this.setValue(n,i,s)}static upload(n,t,i,s){for(let r=0,u=t.length;r!==u;++r){const f=t[r],x=i[f.id];x.needsUpdate!==!1&&f.setValue(n,x.value,s)}}static seqWithValue(n,t){const i=[];for(let s=0,r=n.length;s!==r;++s){const u=n[s];u.id in t&&i.push(u)}return i}}function tr(e,n,t){const i=e.createShader(n);return e.shaderSource(i,t),e.compileShader(i),i}const jc=37297;let ef=0;function tf(e,n){const t=e.split(`
`),i=[],s=Math.max(n-6,0),r=Math.min(n+6,t.length);for(let u=s;u<r;u++){const f=u+1;i.push(`${f===n?">":" "} ${f}: ${t[u]}`)}return i.join(`
`)}const nr=new Be;function nf(e){it._getMatrix(nr,it.workingColorSpace,e);const n=`mat3( ${nr.elements.map(t=>t.toFixed(4))} )`;switch(it.getTransfer(e)){case Pr:return[n,"LinearTransferOETF"];case Ke:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",e),[n,"LinearTransferOETF"]}}function ir(e,n,t){const i=e.getShaderParameter(n,e.COMPILE_STATUS),r=(e.getShaderInfoLog(n)||"").trim();if(i&&r==="")return"";const u=/ERROR: 0:(\d+)/.exec(r);if(u){const f=parseInt(u[1]);return t.toUpperCase()+`

`+r+`

`+tf(e.getShaderSource(n),f)}else return r}function rf(e,n){const t=nf(n);return[`vec4 ${e}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function af(e,n){let t;switch(n){case eo:t="Linear";break;case ja:t="Reinhard";break;case Ja:t="Cineon";break;case Qa:t="ACESFilmic";break;case Za:t="AgX";break;case $a:t="Neutral";break;case qa:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",n),t="Linear"}return"vec3 "+e+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const un=new ye;function of(){it.getLuminanceCoefficients(un);const e=un.x.toFixed(4),n=un.y.toFixed(4),t=un.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${n}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sf(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter($t).join(`
`)}function lf(e){const n=[];for(const t in e){const i=e[t];i!==!1&&n.push("#define "+t+" "+i)}return n.join(`
`)}function cf(e,n){const t={},i=e.getProgramParameter(n,e.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=e.getActiveAttrib(n,s),u=r.name;let f=1;r.type===e.FLOAT_MAT2&&(f=2),r.type===e.FLOAT_MAT3&&(f=3),r.type===e.FLOAT_MAT4&&(f=4),t[u]={type:r.type,location:e.getAttribLocation(n,u),locationSize:f}}return t}function $t(e){return e!==""}function rr(e,n){const t=n.numSpotLightShadows+n.numSpotLightMaps-n.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,n.numDirLights).replace(/NUM_SPOT_LIGHTS/g,n.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,n.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,n.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,n.numPointLights).replace(/NUM_HEMI_LIGHTS/g,n.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,n.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,n.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,n.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,n.numPointLightShadows)}function ar(e,n){return e.replace(/NUM_CLIPPING_PLANES/g,n.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,n.numClippingPlanes-n.numClipIntersection)}const ff=/^[ \t]*#include +<([\w\d./]+)>/gm;function $n(e){return e.replace(ff,df)}const uf=new Map;function df(e,n){let t=Ie[n];if(t===void 0){const i=uf.get(n);if(i!==void 0)t=Ie[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',n,i);else throw new Error("Can not resolve #include <"+n+">")}return $n(t)}const pf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function or(e){return e.replace(pf,hf)}function hf(e,n,t,i){let s="";for(let r=parseInt(n);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function sr(e){let n=`precision ${e.precision} float;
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
	`;return e.precision==="highp"?n+=`
#define HIGH_PRECISION`:e.precision==="mediump"?n+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(n+=`
#define LOW_PRECISION`),n}function mf(e){let n="SHADOWMAP_TYPE_BASIC";return e.shadowMapType===_r?n="SHADOWMAP_TYPE_PCF":e.shadowMapType===Ka?n="SHADOWMAP_TYPE_PCF_SOFT":e.shadowMapType===xt&&(n="SHADOWMAP_TYPE_VSM"),n}function _f(e){let n="ENVMAP_TYPE_CUBE";if(e.envMap)switch(e.envMapMode){case nn:case kt:n="ENVMAP_TYPE_CUBE";break;case Tn:n="ENVMAP_TYPE_CUBE_UV";break}return n}function vf(e){let n="ENVMAP_MODE_REFLECTION";return e.envMap&&e.envMapMode===kt&&(n="ENVMAP_MODE_REFRACTION"),n}function gf(e){let n="ENVMAP_BLENDING_NONE";if(e.envMap)switch(e.combine){case so:n="ENVMAP_BLENDING_MULTIPLY";break;case oo:n="ENVMAP_BLENDING_MIX";break;case ao:n="ENVMAP_BLENDING_ADD";break}return n}function Sf(e){const n=e.envMapCubeUVHeight;if(n===null)return null;const t=Math.log2(n)-2,i=1/n;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function Ef(e,n,t,i){const s=e.getContext(),r=t.defines;let u=t.vertexShader,f=t.fragmentShader;const x=mf(t),_=_f(t),S=vf(t),v=gf(t),E=Sf(t),g=sf(t),y=lf(r),b=s.createProgram();let c,a,U=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(c=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter($t).join(`
`),c.length>0&&(c+=`
`),a=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter($t).join(`
`),a.length>0&&(a+=`
`)):(c=[sr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+S:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+x:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter($t).join(`
`),a=[sr(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+_:"",t.envMap?"#define "+S:"",t.envMap?"#define "+v:"",E?"#define CUBEUV_TEXEL_WIDTH "+E.texelWidth:"",E?"#define CUBEUV_TEXEL_HEIGHT "+E.texelHeight:"",E?"#define CUBEUV_MAX_MIP "+E.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+x:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ct?"#define TONE_MAPPING":"",t.toneMapping!==Ct?Ie.tonemapping_pars_fragment:"",t.toneMapping!==Ct?af("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ie.colorspace_pars_fragment,rf("linearToOutputTexel",t.outputColorSpace),of(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter($t).join(`
`)),u=$n(u),u=rr(u,t),u=ar(u,t),f=$n(f),f=rr(f,t),f=ar(f,t),u=or(u),f=or(f),t.isRawShaderMaterial!==!0&&(U=`#version 300 es
`,c=[g,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+c,a=["#define varying in",t.glslVersion===Gi?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Gi?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+a);const C=U+c+u,M=U+a+f,F=tr(s,s.VERTEX_SHADER,C),D=tr(s,s.FRAGMENT_SHADER,M);s.attachShader(b,F),s.attachShader(b,D),t.index0AttributeName!==void 0?s.bindAttribLocation(b,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(b,0,"position"),s.linkProgram(b);function N(P){if(e.debug.checkShaderErrors){const B=s.getProgramInfoLog(b)||"",X=s.getShaderInfoLog(F)||"",Y=s.getShaderInfoLog(D)||"",$=B.trim(),W=X.trim(),ne=Y.trim();let H=!0,ve=!0;if(s.getProgramParameter(b,s.LINK_STATUS)===!1)if(H=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(s,b,F,D);else{const Te=ir(s,F,"vertex"),Le=ir(s,D,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(b,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+$+`
`+Te+`
`+Le)}else $!==""?console.warn("THREE.WebGLProgram: Program Info Log:",$):(W===""||ne==="")&&(ve=!1);ve&&(P.diagnostics={runnable:H,programLog:$,vertexShader:{log:W,prefix:c},fragmentShader:{log:ne,prefix:a}})}s.deleteShader(F),s.deleteShader(D),k=new hn(s,b),h=cf(s,b)}let k;this.getUniforms=function(){return k===void 0&&N(this),k};let h;this.getAttributes=function(){return h===void 0&&N(this),h};let d=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return d===!1&&(d=s.getProgramParameter(b,jc)),d},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(b),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=ef++,this.cacheKey=n,this.usedTimes=1,this.program=b,this.vertexShader=F,this.fragmentShader=D,this}let Mf=0;class Tf{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(n){const t=n.vertexShader,i=n.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),u=this._getShaderCacheForMaterial(n);return u.has(s)===!1&&(u.add(s),s.usedTimes++),u.has(r)===!1&&(u.add(r),r.usedTimes++),this}remove(n){const t=this.materialCache.get(n);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(n),this}getVertexShaderID(n){return this._getShaderStage(n.vertexShader).id}getFragmentShaderID(n){return this._getShaderStage(n.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(n){const t=this.materialCache;let i=t.get(n);return i===void 0&&(i=new Set,t.set(n,i)),i}_getShaderStage(n){const t=this.shaderCache;let i=t.get(n);return i===void 0&&(i=new xf(n),t.set(n,i)),i}}class xf{constructor(n){this.id=Mf++,this.code=n,this.usedTimes=0}}function Af(e,n,t,i,s,r,u){const f=new Ya,x=new Tf,_=new Set,S=[],v=s.logarithmicDepthBuffer,E=s.vertexTextures;let g=s.precision;const y={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function b(h){return _.add(h),h===0?"uv":`uv${h}`}function c(h,d,P,B,X){const Y=B.fog,$=X.geometry,W=h.isMeshStandardMaterial?B.environment:null,ne=(h.isMeshStandardMaterial?t:n).get(h.envMap||W),H=ne&&ne.mapping===Tn?ne.image.height:null,ve=y[h.type];h.precision!==null&&(g=s.getMaxPrecision(h.precision),g!==h.precision&&console.warn("THREE.WebGLProgram.getParameters:",h.precision,"not supported, using",g,"instead."));const Te=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,Le=Te!==void 0?Te.length:0;let Ge=0;$.morphAttributes.position!==void 0&&(Ge=1),$.morphAttributes.normal!==void 0&&(Ge=2),$.morphAttributes.color!==void 0&&(Ge=3);let tt,je,ke,V;if(ve){const He=Et[ve];tt=He.vertexShader,je=He.fragmentShader}else tt=h.vertexShader,je=h.fragmentShader,x.update(h),ke=x.getVertexShaderID(h),V=x.getFragmentShaderID(h);const q=e.getRenderTarget(),ce=e.state.buffers.depth.getReversed(),Ce=X.isInstancedMesh===!0,Se=X.isBatchedMesh===!0,Fe=!!h.map,st=!!h.matcap,m=!!ne,qe=!!h.aoMap,Ue=!!h.lightMap,Re=!!h.bumpMap,de=!!h.normalMap,$e=!!h.displacementMap,pe=!!h.emissiveMap,we=!!h.metalnessMap,ot=!!h.roughnessMap,nt=h.anisotropy>0,p=h.clearcoat>0,o=h.dispersion>0,L=h.iridescence>0,G=h.sheen>0,K=h.transmission>0,O=nt&&!!h.anisotropyMap,ge=p&&!!h.clearcoatMap,ee=p&&!!h.clearcoatNormalMap,he=p&&!!h.clearcoatRoughnessMap,me=L&&!!h.iridescenceMap,J=L&&!!h.iridescenceThicknessMap,oe=G&&!!h.sheenColorMap,Ae=G&&!!h.sheenRoughnessMap,_e=!!h.specularMap,re=!!h.specularColorMap,De=!!h.specularIntensityMap,T=K&&!!h.transmissionMap,j=K&&!!h.thicknessMap,te=!!h.gradientMap,le=!!h.alphaMap,Z=h.alphaTest>0,z=!!h.alphaHash,ue=!!h.extensions;let Pe=Ct;h.toneMapped&&(q===null||q.isXRRenderTarget===!0)&&(Pe=e.toneMapping);const Xe={shaderID:ve,shaderType:h.type,shaderName:h.name,vertexShader:tt,fragmentShader:je,defines:h.defines,customVertexShaderID:ke,customFragmentShaderID:V,isRawShaderMaterial:h.isRawShaderMaterial===!0,glslVersion:h.glslVersion,precision:g,batching:Se,batchingColor:Se&&X._colorsTexture!==null,instancing:Ce,instancingColor:Ce&&X.instanceColor!==null,instancingMorph:Ce&&X.morphTexture!==null,supportsVertexTextures:E,outputColorSpace:q===null?e.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:En,alphaToCoverage:!!h.alphaToCoverage,map:Fe,matcap:st,envMap:m,envMapMode:m&&ne.mapping,envMapCubeUVHeight:H,aoMap:qe,lightMap:Ue,bumpMap:Re,normalMap:de,displacementMap:E&&$e,emissiveMap:pe,normalMapObjectSpace:de&&h.normalMapType===za,normalMapTangentSpace:de&&h.normalMapType===Va,metalnessMap:we,roughnessMap:ot,anisotropy:nt,anisotropyMap:O,clearcoat:p,clearcoatMap:ge,clearcoatNormalMap:ee,clearcoatRoughnessMap:he,dispersion:o,iridescence:L,iridescenceMap:me,iridescenceThicknessMap:J,sheen:G,sheenColorMap:oe,sheenRoughnessMap:Ae,specularMap:_e,specularColorMap:re,specularIntensityMap:De,transmission:K,transmissionMap:T,thicknessMap:j,gradientMap:te,opaque:h.transparent===!1&&h.blending===pn&&h.alphaToCoverage===!1,alphaMap:le,alphaTest:Z,alphaHash:z,combine:h.combine,mapUv:Fe&&b(h.map.channel),aoMapUv:qe&&b(h.aoMap.channel),lightMapUv:Ue&&b(h.lightMap.channel),bumpMapUv:Re&&b(h.bumpMap.channel),normalMapUv:de&&b(h.normalMap.channel),displacementMapUv:$e&&b(h.displacementMap.channel),emissiveMapUv:pe&&b(h.emissiveMap.channel),metalnessMapUv:we&&b(h.metalnessMap.channel),roughnessMapUv:ot&&b(h.roughnessMap.channel),anisotropyMapUv:O&&b(h.anisotropyMap.channel),clearcoatMapUv:ge&&b(h.clearcoatMap.channel),clearcoatNormalMapUv:ee&&b(h.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:he&&b(h.clearcoatRoughnessMap.channel),iridescenceMapUv:me&&b(h.iridescenceMap.channel),iridescenceThicknessMapUv:J&&b(h.iridescenceThicknessMap.channel),sheenColorMapUv:oe&&b(h.sheenColorMap.channel),sheenRoughnessMapUv:Ae&&b(h.sheenRoughnessMap.channel),specularMapUv:_e&&b(h.specularMap.channel),specularColorMapUv:re&&b(h.specularColorMap.channel),specularIntensityMapUv:De&&b(h.specularIntensityMap.channel),transmissionMapUv:T&&b(h.transmissionMap.channel),thicknessMapUv:j&&b(h.thicknessMap.channel),alphaMapUv:le&&b(h.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(de||nt),vertexColors:h.vertexColors,vertexAlphas:h.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,pointsUvs:X.isPoints===!0&&!!$.attributes.uv&&(Fe||le),fog:!!Y,useFog:h.fog===!0,fogExp2:!!Y&&Y.isFogExp2,flatShading:h.flatShading===!0&&h.wireframe===!1,sizeAttenuation:h.sizeAttenuation===!0,logarithmicDepthBuffer:v,reversedDepthBuffer:ce,skinning:X.isSkinnedMesh===!0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:Le,morphTextureStride:Ge,numDirLights:d.directional.length,numPointLights:d.point.length,numSpotLights:d.spot.length,numSpotLightMaps:d.spotLightMap.length,numRectAreaLights:d.rectArea.length,numHemiLights:d.hemi.length,numDirLightShadows:d.directionalShadowMap.length,numPointLightShadows:d.pointShadowMap.length,numSpotLightShadows:d.spotShadowMap.length,numSpotLightShadowsWithMaps:d.numSpotLightShadowsWithMaps,numLightProbes:d.numLightProbes,numClippingPlanes:u.numPlanes,numClipIntersection:u.numIntersection,dithering:h.dithering,shadowMapEnabled:e.shadowMap.enabled&&P.length>0,shadowMapType:e.shadowMap.type,toneMapping:Pe,decodeVideoTexture:Fe&&h.map.isVideoTexture===!0&&it.getTransfer(h.map.colorSpace)===Ke,decodeVideoTextureEmissive:pe&&h.emissiveMap.isVideoTexture===!0&&it.getTransfer(h.emissiveMap.colorSpace)===Ke,premultipliedAlpha:h.premultipliedAlpha,doubleSided:h.side===At,flipSided:h.side===gt,useDepthPacking:h.depthPacking>=0,depthPacking:h.depthPacking||0,index0AttributeName:h.index0AttributeName,extensionClipCullDistance:ue&&h.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ue&&h.extensions.multiDraw===!0||Se)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:h.customProgramCacheKey()};return Xe.vertexUv1s=_.has(1),Xe.vertexUv2s=_.has(2),Xe.vertexUv3s=_.has(3),_.clear(),Xe}function a(h){const d=[];if(h.shaderID?d.push(h.shaderID):(d.push(h.customVertexShaderID),d.push(h.customFragmentShaderID)),h.defines!==void 0)for(const P in h.defines)d.push(P),d.push(h.defines[P]);return h.isRawShaderMaterial===!1&&(U(d,h),C(d,h),d.push(e.outputColorSpace)),d.push(h.customProgramCacheKey),d.join()}function U(h,d){h.push(d.precision),h.push(d.outputColorSpace),h.push(d.envMapMode),h.push(d.envMapCubeUVHeight),h.push(d.mapUv),h.push(d.alphaMapUv),h.push(d.lightMapUv),h.push(d.aoMapUv),h.push(d.bumpMapUv),h.push(d.normalMapUv),h.push(d.displacementMapUv),h.push(d.emissiveMapUv),h.push(d.metalnessMapUv),h.push(d.roughnessMapUv),h.push(d.anisotropyMapUv),h.push(d.clearcoatMapUv),h.push(d.clearcoatNormalMapUv),h.push(d.clearcoatRoughnessMapUv),h.push(d.iridescenceMapUv),h.push(d.iridescenceThicknessMapUv),h.push(d.sheenColorMapUv),h.push(d.sheenRoughnessMapUv),h.push(d.specularMapUv),h.push(d.specularColorMapUv),h.push(d.specularIntensityMapUv),h.push(d.transmissionMapUv),h.push(d.thicknessMapUv),h.push(d.combine),h.push(d.fogExp2),h.push(d.sizeAttenuation),h.push(d.morphTargetsCount),h.push(d.morphAttributeCount),h.push(d.numDirLights),h.push(d.numPointLights),h.push(d.numSpotLights),h.push(d.numSpotLightMaps),h.push(d.numHemiLights),h.push(d.numRectAreaLights),h.push(d.numDirLightShadows),h.push(d.numPointLightShadows),h.push(d.numSpotLightShadows),h.push(d.numSpotLightShadowsWithMaps),h.push(d.numLightProbes),h.push(d.shadowMapType),h.push(d.toneMapping),h.push(d.numClippingPlanes),h.push(d.numClipIntersection),h.push(d.depthPacking)}function C(h,d){f.disableAll(),d.supportsVertexTextures&&f.enable(0),d.instancing&&f.enable(1),d.instancingColor&&f.enable(2),d.instancingMorph&&f.enable(3),d.matcap&&f.enable(4),d.envMap&&f.enable(5),d.normalMapObjectSpace&&f.enable(6),d.normalMapTangentSpace&&f.enable(7),d.clearcoat&&f.enable(8),d.iridescence&&f.enable(9),d.alphaTest&&f.enable(10),d.vertexColors&&f.enable(11),d.vertexAlphas&&f.enable(12),d.vertexUv1s&&f.enable(13),d.vertexUv2s&&f.enable(14),d.vertexUv3s&&f.enable(15),d.vertexTangents&&f.enable(16),d.anisotropy&&f.enable(17),d.alphaHash&&f.enable(18),d.batching&&f.enable(19),d.dispersion&&f.enable(20),d.batchingColor&&f.enable(21),d.gradientMap&&f.enable(22),h.push(f.mask),f.disableAll(),d.fog&&f.enable(0),d.useFog&&f.enable(1),d.flatShading&&f.enable(2),d.logarithmicDepthBuffer&&f.enable(3),d.reversedDepthBuffer&&f.enable(4),d.skinning&&f.enable(5),d.morphTargets&&f.enable(6),d.morphNormals&&f.enable(7),d.morphColors&&f.enable(8),d.premultipliedAlpha&&f.enable(9),d.shadowMapEnabled&&f.enable(10),d.doubleSided&&f.enable(11),d.flipSided&&f.enable(12),d.useDepthPacking&&f.enable(13),d.dithering&&f.enable(14),d.transmission&&f.enable(15),d.sheen&&f.enable(16),d.opaque&&f.enable(17),d.pointsUvs&&f.enable(18),d.decodeVideoTexture&&f.enable(19),d.decodeVideoTextureEmissive&&f.enable(20),d.alphaToCoverage&&f.enable(21),h.push(f.mask)}function M(h){const d=y[h.type];let P;if(d){const B=Et[d];P=Sn.clone(B.uniforms)}else P=h.uniforms;return P}function F(h,d){let P;for(let B=0,X=S.length;B<X;B++){const Y=S[B];if(Y.cacheKey===d){P=Y,++P.usedTimes;break}}return P===void 0&&(P=new Ef(e,d,h,r),S.push(P)),P}function D(h){if(--h.usedTimes===0){const d=S.indexOf(h);S[d]=S[S.length-1],S.pop(),h.destroy()}}function N(h){x.remove(h)}function k(){x.dispose()}return{getParameters:c,getProgramCacheKey:a,getUniforms:M,acquireProgram:F,releaseProgram:D,releaseShaderCache:N,programs:S,dispose:k}}function Rf(){let e=new WeakMap;function n(u){return e.has(u)}function t(u){let f=e.get(u);return f===void 0&&(f={},e.set(u,f)),f}function i(u){e.delete(u)}function s(u,f,x){e.get(u)[f]=x}function r(){e=new WeakMap}return{has:n,get:t,remove:i,update:s,dispose:r}}function bf(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.material.id!==n.material.id?e.material.id-n.material.id:e.z!==n.z?e.z-n.z:e.id-n.id}function lr(e,n){return e.groupOrder!==n.groupOrder?e.groupOrder-n.groupOrder:e.renderOrder!==n.renderOrder?e.renderOrder-n.renderOrder:e.z!==n.z?n.z-e.z:e.id-n.id}function cr(){const e=[];let n=0;const t=[],i=[],s=[];function r(){n=0,t.length=0,i.length=0,s.length=0}function u(v,E,g,y,b,c){let a=e[n];return a===void 0?(a={id:v.id,object:v,geometry:E,material:g,groupOrder:y,renderOrder:v.renderOrder,z:b,group:c},e[n]=a):(a.id=v.id,a.object=v,a.geometry=E,a.material=g,a.groupOrder=y,a.renderOrder=v.renderOrder,a.z=b,a.group=c),n++,a}function f(v,E,g,y,b,c){const a=u(v,E,g,y,b,c);g.transmission>0?i.push(a):g.transparent===!0?s.push(a):t.push(a)}function x(v,E,g,y,b,c){const a=u(v,E,g,y,b,c);g.transmission>0?i.unshift(a):g.transparent===!0?s.unshift(a):t.unshift(a)}function _(v,E){t.length>1&&t.sort(v||bf),i.length>1&&i.sort(E||lr),s.length>1&&s.sort(E||lr)}function S(){for(let v=n,E=e.length;v<E;v++){const g=e[v];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:f,unshift:x,finish:S,sort:_}}function Cf(){let e=new WeakMap;function n(i,s){const r=e.get(i);let u;return r===void 0?(u=new cr,e.set(i,[u])):s>=r.length?(u=new cr,r.push(u)):u=r[s],u}function t(){e=new WeakMap}return{get:n,dispose:t}}function Pf(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={direction:new ye,color:new ze};break;case"SpotLight":t={position:new ye,direction:new ye,color:new ze,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new ye,color:new ze,distance:0,decay:0};break;case"HemisphereLight":t={direction:new ye,skyColor:new ze,groundColor:new ze};break;case"RectAreaLight":t={color:new ze,position:new ye,halfWidth:new ye,halfHeight:new ye};break}return e[n.id]=t,t}}}function Uf(){const e={};return{get:function(n){if(e[n.id]!==void 0)return e[n.id];let t;switch(n.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ze,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[n.id]=t,t}}}let Df=0;function Lf(e,n){return(n.castShadow?2:0)-(e.castShadow?2:0)+(n.map?1:0)-(e.map?1:0)}function wf(e){const n=new Pf,t=Uf(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let _=0;_<9;_++)i.probe.push(new ye);const s=new ye,r=new Jt,u=new Jt;function f(_){let S=0,v=0,E=0;for(let h=0;h<9;h++)i.probe[h].set(0,0,0);let g=0,y=0,b=0,c=0,a=0,U=0,C=0,M=0,F=0,D=0,N=0;_.sort(Lf);for(let h=0,d=_.length;h<d;h++){const P=_[h],B=P.color,X=P.intensity,Y=P.distance,$=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)S+=B.r*X,v+=B.g*X,E+=B.b*X;else if(P.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(P.sh.coefficients[W],X);N++}else if(P.isDirectionalLight){const W=n.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const ne=P.shadow,H=t.get(P);H.shadowIntensity=ne.intensity,H.shadowBias=ne.bias,H.shadowNormalBias=ne.normalBias,H.shadowRadius=ne.radius,H.shadowMapSize=ne.mapSize,i.directionalShadow[g]=H,i.directionalShadowMap[g]=$,i.directionalShadowMatrix[g]=P.shadow.matrix,U++}i.directional[g]=W,g++}else if(P.isSpotLight){const W=n.get(P);W.position.setFromMatrixPosition(P.matrixWorld),W.color.copy(B).multiplyScalar(X),W.distance=Y,W.coneCos=Math.cos(P.angle),W.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),W.decay=P.decay,i.spot[b]=W;const ne=P.shadow;if(P.map&&(i.spotLightMap[F]=P.map,F++,ne.updateMatrices(P),P.castShadow&&D++),i.spotLightMatrix[b]=ne.matrix,P.castShadow){const H=t.get(P);H.shadowIntensity=ne.intensity,H.shadowBias=ne.bias,H.shadowNormalBias=ne.normalBias,H.shadowRadius=ne.radius,H.shadowMapSize=ne.mapSize,i.spotShadow[b]=H,i.spotShadowMap[b]=$,M++}b++}else if(P.isRectAreaLight){const W=n.get(P);W.color.copy(B).multiplyScalar(X),W.halfWidth.set(P.width*.5,0,0),W.halfHeight.set(0,P.height*.5,0),i.rectArea[c]=W,c++}else if(P.isPointLight){const W=n.get(P);if(W.color.copy(P.color).multiplyScalar(P.intensity),W.distance=P.distance,W.decay=P.decay,P.castShadow){const ne=P.shadow,H=t.get(P);H.shadowIntensity=ne.intensity,H.shadowBias=ne.bias,H.shadowNormalBias=ne.normalBias,H.shadowRadius=ne.radius,H.shadowMapSize=ne.mapSize,H.shadowCameraNear=ne.camera.near,H.shadowCameraFar=ne.camera.far,i.pointShadow[y]=H,i.pointShadowMap[y]=$,i.pointShadowMatrix[y]=P.shadow.matrix,C++}i.point[y]=W,y++}else if(P.isHemisphereLight){const W=n.get(P);W.skyColor.copy(P.color).multiplyScalar(X),W.groundColor.copy(P.groundColor).multiplyScalar(X),i.hemi[a]=W,a++}}c>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ie.LTC_FLOAT_1,i.rectAreaLTC2=ie.LTC_FLOAT_2):(i.rectAreaLTC1=ie.LTC_HALF_1,i.rectAreaLTC2=ie.LTC_HALF_2)),i.ambient[0]=S,i.ambient[1]=v,i.ambient[2]=E;const k=i.hash;(k.directionalLength!==g||k.pointLength!==y||k.spotLength!==b||k.rectAreaLength!==c||k.hemiLength!==a||k.numDirectionalShadows!==U||k.numPointShadows!==C||k.numSpotShadows!==M||k.numSpotMaps!==F||k.numLightProbes!==N)&&(i.directional.length=g,i.spot.length=b,i.rectArea.length=c,i.point.length=y,i.hemi.length=a,i.directionalShadow.length=U,i.directionalShadowMap.length=U,i.pointShadow.length=C,i.pointShadowMap.length=C,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=U,i.pointShadowMatrix.length=C,i.spotLightMatrix.length=M+F-D,i.spotLightMap.length=F,i.numSpotLightShadowsWithMaps=D,i.numLightProbes=N,k.directionalLength=g,k.pointLength=y,k.spotLength=b,k.rectAreaLength=c,k.hemiLength=a,k.numDirectionalShadows=U,k.numPointShadows=C,k.numSpotShadows=M,k.numSpotMaps=F,k.numLightProbes=N,i.version=Df++)}function x(_,S){let v=0,E=0,g=0,y=0,b=0;const c=S.matrixWorldInverse;for(let a=0,U=_.length;a<U;a++){const C=_[a];if(C.isDirectionalLight){const M=i.directional[v];M.direction.setFromMatrixPosition(C.matrixWorld),s.setFromMatrixPosition(C.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(c),v++}else if(C.isSpotLight){const M=i.spot[g];M.position.setFromMatrixPosition(C.matrixWorld),M.position.applyMatrix4(c),M.direction.setFromMatrixPosition(C.matrixWorld),s.setFromMatrixPosition(C.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(c),g++}else if(C.isRectAreaLight){const M=i.rectArea[y];M.position.setFromMatrixPosition(C.matrixWorld),M.position.applyMatrix4(c),u.identity(),r.copy(C.matrixWorld),r.premultiply(c),u.extractRotation(r),M.halfWidth.set(C.width*.5,0,0),M.halfHeight.set(0,C.height*.5,0),M.halfWidth.applyMatrix4(u),M.halfHeight.applyMatrix4(u),y++}else if(C.isPointLight){const M=i.point[E];M.position.setFromMatrixPosition(C.matrixWorld),M.position.applyMatrix4(c),E++}else if(C.isHemisphereLight){const M=i.hemi[b];M.direction.setFromMatrixPosition(C.matrixWorld),M.direction.transformDirection(c),b++}}}return{setup:f,setupView:x,state:i}}function fr(e){const n=new wf(e),t=[],i=[];function s(S){_.camera=S,t.length=0,i.length=0}function r(S){t.push(S)}function u(S){i.push(S)}function f(){n.setup(t)}function x(S){n.setupView(t,S)}const _={lightsArray:t,shadowsArray:i,camera:null,lights:n,transmissionRenderTarget:{}};return{init:s,state:_,setupLights:f,setupLightsView:x,pushLight:r,pushShadow:u}}function If(e){let n=new WeakMap;function t(s,r=0){const u=n.get(s);let f;return u===void 0?(f=new fr(e),n.set(s,[f])):r>=u.length?(f=new fr(e),u.push(f)):f=u[r],f}function i(){n=new WeakMap}return{get:t,dispose:i}}const yf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Nf=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Ff(e,n,t){let i=new pr;const s=new Ze,r=new Ze,u=new ut,f=new ba({depthPacking:Ca}),x=new Pa,_={},S=t.maxTextureSize,v={[jt]:gt,[gt]:jt,[At]:At},E=new ht({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ze},radius:{value:4}},vertexShader:yf,fragmentShader:Nf}),g=E.clone();g.defines.HORIZONTAL_PASS=1;const y=new Mn;y.setAttribute("position",new Qt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const b=new bt(y,E),c=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_r;let a=this.type;this.render=function(D,N,k){if(c.enabled===!1||c.autoUpdate===!1&&c.needsUpdate===!1||D.length===0)return;const h=e.getRenderTarget(),d=e.getActiveCubeFace(),P=e.getActiveMipmapLevel(),B=e.state;B.setBlending(Ut),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const X=a!==xt&&this.type===xt,Y=a===xt&&this.type!==xt;for(let $=0,W=D.length;$<W;$++){const ne=D[$],H=ne.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",ne,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);const ve=H.getFrameExtents();if(s.multiply(ve),r.copy(H.mapSize),(s.x>S||s.y>S)&&(s.x>S&&(r.x=Math.floor(S/ve.x),s.x=r.x*ve.x,H.mapSize.x=r.x),s.y>S&&(r.y=Math.floor(S/ve.y),s.y=r.y*ve.y,H.mapSize.y=r.y)),H.map===null||X===!0||Y===!0){const Le=this.type!==xt?{minFilter:Zt,magFilter:Zt}:{};H.map!==null&&H.map.dispose(),H.map=new Mt(s.x,s.y,Le),H.map.texture.name=ne.name+".shadowMap",H.camera.updateProjectionMatrix()}e.setRenderTarget(H.map),e.clear();const Te=H.getViewportCount();for(let Le=0;Le<Te;Le++){const Ge=H.getViewport(Le);u.set(r.x*Ge.x,r.y*Ge.y,r.x*Ge.z,r.y*Ge.w),B.viewport(u),H.updateMatrices(ne,Le),i=H.getFrustum(),M(N,k,H.camera,ne,this.type)}H.isPointLightShadow!==!0&&this.type===xt&&U(H,k),H.needsUpdate=!1}a=this.type,c.needsUpdate=!1,e.setRenderTarget(h,d,P)};function U(D,N){const k=n.update(b);E.defines.VSM_SAMPLES!==D.blurSamples&&(E.defines.VSM_SAMPLES=D.blurSamples,g.defines.VSM_SAMPLES=D.blurSamples,E.needsUpdate=!0,g.needsUpdate=!0),D.mapPass===null&&(D.mapPass=new Mt(s.x,s.y)),E.uniforms.shadow_pass.value=D.map.texture,E.uniforms.resolution.value=D.mapSize,E.uniforms.radius.value=D.radius,e.setRenderTarget(D.mapPass),e.clear(),e.renderBufferDirect(N,null,k,E,b,null),g.uniforms.shadow_pass.value=D.mapPass.texture,g.uniforms.resolution.value=D.mapSize,g.uniforms.radius.value=D.radius,e.setRenderTarget(D.map),e.clear(),e.renderBufferDirect(N,null,k,g,b,null)}function C(D,N,k,h){let d=null;const P=k.isPointLight===!0?D.customDistanceMaterial:D.customDepthMaterial;if(P!==void 0)d=P;else if(d=k.isPointLight===!0?x:f,e.localClippingEnabled&&N.clipShadows===!0&&Array.isArray(N.clippingPlanes)&&N.clippingPlanes.length!==0||N.displacementMap&&N.displacementScale!==0||N.alphaMap&&N.alphaTest>0||N.map&&N.alphaTest>0||N.alphaToCoverage===!0){const B=d.uuid,X=N.uuid;let Y=_[B];Y===void 0&&(Y={},_[B]=Y);let $=Y[X];$===void 0&&($=d.clone(),Y[X]=$,N.addEventListener("dispose",F)),d=$}if(d.visible=N.visible,d.wireframe=N.wireframe,h===xt?d.side=N.shadowSide!==null?N.shadowSide:N.side:d.side=N.shadowSide!==null?N.shadowSide:v[N.side],d.alphaMap=N.alphaMap,d.alphaTest=N.alphaToCoverage===!0?.5:N.alphaTest,d.map=N.map,d.clipShadows=N.clipShadows,d.clippingPlanes=N.clippingPlanes,d.clipIntersection=N.clipIntersection,d.displacementMap=N.displacementMap,d.displacementScale=N.displacementScale,d.displacementBias=N.displacementBias,d.wireframeLinewidth=N.wireframeLinewidth,d.linewidth=N.linewidth,k.isPointLight===!0&&d.isMeshDistanceMaterial===!0){const B=e.properties.get(d);B.light=k}return d}function M(D,N,k,h,d){if(D.visible===!1)return;if(D.layers.test(N.layers)&&(D.isMesh||D.isLine||D.isPoints)&&(D.castShadow||D.receiveShadow&&d===xt)&&(!D.frustumCulled||i.intersectsObject(D))){D.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,D.matrixWorld);const X=n.update(D),Y=D.material;if(Array.isArray(Y)){const $=X.groups;for(let W=0,ne=$.length;W<ne;W++){const H=$[W],ve=Y[H.materialIndex];if(ve&&ve.visible){const Te=C(D,ve,h,d);D.onBeforeShadow(e,D,N,k,X,Te,H),e.renderBufferDirect(k,null,X,Te,D,H),D.onAfterShadow(e,D,N,k,X,Te,H)}}}else if(Y.visible){const $=C(D,Y,h,d);D.onBeforeShadow(e,D,N,k,X,$,null),e.renderBufferDirect(k,null,X,$,D,null),D.onAfterShadow(e,D,N,k,X,$,null)}}const B=D.children;for(let X=0,Y=B.length;X<Y;X++)M(B[X],N,k,h,d)}function F(D){D.target.removeEventListener("dispose",F);for(const k in _){const h=_[k],d=D.target.uuid;d in h&&(h[d].dispose(),delete h[d])}}}const Of={[Xn]:Wn,[kn]:Hn,[zn]:Gn,[vn]:Vn,[Wn]:Xn,[Hn]:kn,[Gn]:zn,[Vn]:vn};function Bf(e,n){function t(){let T=!1;const j=new ut;let te=null;const le=new ut(0,0,0,0);return{setMask:function(Z){te!==Z&&!T&&(e.colorMask(Z,Z,Z,Z),te=Z)},setLocked:function(Z){T=Z},setClear:function(Z,z,ue,Pe,Xe){Xe===!0&&(Z*=Pe,z*=Pe,ue*=Pe),j.set(Z,z,ue,Pe),le.equals(j)===!1&&(e.clearColor(Z,z,ue,Pe),le.copy(j))},reset:function(){T=!1,te=null,le.set(-1,0,0,0)}}}function i(){let T=!1,j=!1,te=null,le=null,Z=null;return{setReversed:function(z){if(j!==z){const ue=n.get("EXT_clip_control");z?ue.clipControlEXT(ue.LOWER_LEFT_EXT,ue.ZERO_TO_ONE_EXT):ue.clipControlEXT(ue.LOWER_LEFT_EXT,ue.NEGATIVE_ONE_TO_ONE_EXT),j=z;const Pe=Z;Z=null,this.setClear(Pe)}},getReversed:function(){return j},setTest:function(z){z?q(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(z){te!==z&&!T&&(e.depthMask(z),te=z)},setFunc:function(z){if(j&&(z=Of[z]),le!==z){switch(z){case Xn:e.depthFunc(e.NEVER);break;case Wn:e.depthFunc(e.ALWAYS);break;case kn:e.depthFunc(e.LESS);break;case vn:e.depthFunc(e.LEQUAL);break;case zn:e.depthFunc(e.EQUAL);break;case Vn:e.depthFunc(e.GEQUAL);break;case Hn:e.depthFunc(e.GREATER);break;case Gn:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}le=z}},setLocked:function(z){T=z},setClear:function(z){Z!==z&&(j&&(z=1-z),e.clearDepth(z),Z=z)},reset:function(){T=!1,te=null,le=null,Z=null,j=!1}}}function s(){let T=!1,j=null,te=null,le=null,Z=null,z=null,ue=null,Pe=null,Xe=null;return{setTest:function(He){T||(He?q(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(He){j!==He&&!T&&(e.stencilMask(He),j=He)},setFunc:function(He,Tt,St){(te!==He||le!==Tt||Z!==St)&&(e.stencilFunc(He,Tt,St),te=He,le=Tt,Z=St)},setOp:function(He,Tt,St){(z!==He||ue!==Tt||Pe!==St)&&(e.stencilOp(He,Tt,St),z=He,ue=Tt,Pe=St)},setLocked:function(He){T=He},setClear:function(He){Xe!==He&&(e.clearStencil(He),Xe=He)},reset:function(){T=!1,j=null,te=null,le=null,Z=null,z=null,ue=null,Pe=null,Xe=null}}}const r=new t,u=new i,f=new s,x=new WeakMap,_=new WeakMap;let S={},v={},E=new WeakMap,g=[],y=null,b=!1,c=null,a=null,U=null,C=null,M=null,F=null,D=null,N=new ze(0,0,0),k=0,h=!1,d=null,P=null,B=null,X=null,Y=null;const $=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,ne=0;const H=e.getParameter(e.VERSION);H.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(H)[1]),W=ne>=1):H.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),W=ne>=2);let ve=null,Te={};const Le=e.getParameter(e.SCISSOR_BOX),Ge=e.getParameter(e.VIEWPORT),tt=new ut().fromArray(Le),je=new ut().fromArray(Ge);function ke(T,j,te,le){const Z=new Uint8Array(4),z=e.createTexture();e.bindTexture(T,z),e.texParameteri(T,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(T,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let ue=0;ue<te;ue++)T===e.TEXTURE_3D||T===e.TEXTURE_2D_ARRAY?e.texImage3D(j,0,e.RGBA,1,1,le,0,e.RGBA,e.UNSIGNED_BYTE,Z):e.texImage2D(j+ue,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,Z);return z}const V={};V[e.TEXTURE_2D]=ke(e.TEXTURE_2D,e.TEXTURE_2D,1),V[e.TEXTURE_CUBE_MAP]=ke(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),V[e.TEXTURE_2D_ARRAY]=ke(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),V[e.TEXTURE_3D]=ke(e.TEXTURE_3D,e.TEXTURE_3D,1,1),r.setClear(0,0,0,1),u.setClear(1),f.setClear(0),q(e.DEPTH_TEST),u.setFunc(vn),Re(!1),de(yi),q(e.CULL_FACE),qe(Ut);function q(T){S[T]!==!0&&(e.enable(T),S[T]=!0)}function ce(T){S[T]!==!1&&(e.disable(T),S[T]=!1)}function Ce(T,j){return v[T]!==j?(e.bindFramebuffer(T,j),v[T]=j,T===e.DRAW_FRAMEBUFFER&&(v[e.FRAMEBUFFER]=j),T===e.FRAMEBUFFER&&(v[e.DRAW_FRAMEBUFFER]=j),!0):!1}function Se(T,j){let te=g,le=!1;if(T){te=E.get(j),te===void 0&&(te=[],E.set(j,te));const Z=T.textures;if(te.length!==Z.length||te[0]!==e.COLOR_ATTACHMENT0){for(let z=0,ue=Z.length;z<ue;z++)te[z]=e.COLOR_ATTACHMENT0+z;te.length=Z.length,le=!0}}else te[0]!==e.BACK&&(te[0]=e.BACK,le=!0);le&&e.drawBuffers(te)}function Fe(T){return y!==T?(e.useProgram(T),y=T,!0):!1}const st={[Yt]:e.FUNC_ADD,[Jr]:e.FUNC_SUBTRACT,[Qr]:e.FUNC_REVERSE_SUBTRACT};st[lo]=e.MIN,st[co]=e.MAX;const m={[pa]:e.ZERO,[da]:e.ONE,[ua]:e.SRC_COLOR,[fa]:e.SRC_ALPHA,[ca]:e.SRC_ALPHA_SATURATE,[la]:e.DST_COLOR,[sa]:e.DST_ALPHA,[oa]:e.ONE_MINUS_SRC_COLOR,[aa]:e.ONE_MINUS_SRC_ALPHA,[ra]:e.ONE_MINUS_DST_COLOR,[ia]:e.ONE_MINUS_DST_ALPHA,[na]:e.CONSTANT_COLOR,[ta]:e.ONE_MINUS_CONSTANT_COLOR,[ea]:e.CONSTANT_ALPHA,[jr]:e.ONE_MINUS_CONSTANT_ALPHA};function qe(T,j,te,le,Z,z,ue,Pe,Xe,He){if(T===Ut){b===!0&&(ce(e.BLEND),b=!1);return}if(b===!1&&(q(e.BLEND),b=!0),T!==Ga){if(T!==c||He!==h){if((a!==Yt||M!==Yt)&&(e.blendEquation(e.FUNC_ADD),a=Yt,M=Yt),He)switch(T){case pn:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Yn:e.blendFunc(e.ONE,e.ONE);break;case Fi:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case Ni:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",T);break}else switch(T){case pn:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case Yn:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case Fi:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ni:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",T);break}U=null,C=null,F=null,D=null,N.set(0,0,0),k=0,c=T,h=He}return}Z=Z||j,z=z||te,ue=ue||le,(j!==a||Z!==M)&&(e.blendEquationSeparate(st[j],st[Z]),a=j,M=Z),(te!==U||le!==C||z!==F||ue!==D)&&(e.blendFuncSeparate(m[te],m[le],m[z],m[ue]),U=te,C=le,F=z,D=ue),(Pe.equals(N)===!1||Xe!==k)&&(e.blendColor(Pe.r,Pe.g,Pe.b,Xe),N.copy(Pe),k=Xe),c=T,h=!1}function Ue(T,j){T.side===At?ce(e.CULL_FACE):q(e.CULL_FACE);let te=T.side===gt;j&&(te=!te),Re(te),T.blending===pn&&T.transparent===!1?qe(Ut):qe(T.blending,T.blendEquation,T.blendSrc,T.blendDst,T.blendEquationAlpha,T.blendSrcAlpha,T.blendDstAlpha,T.blendColor,T.blendAlpha,T.premultipliedAlpha),u.setFunc(T.depthFunc),u.setTest(T.depthTest),u.setMask(T.depthWrite),r.setMask(T.colorWrite);const le=T.stencilWrite;f.setTest(le),le&&(f.setMask(T.stencilWriteMask),f.setFunc(T.stencilFunc,T.stencilRef,T.stencilFuncMask),f.setOp(T.stencilFail,T.stencilZFail,T.stencilZPass)),pe(T.polygonOffset,T.polygonOffsetFactor,T.polygonOffsetUnits),T.alphaToCoverage===!0?q(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)}function Re(T){d!==T&&(T?e.frontFace(e.CW):e.frontFace(e.CCW),d=T)}function de(T){T!==Oa?(q(e.CULL_FACE),T!==P&&(T===yi?e.cullFace(e.BACK):T===Ba?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):ce(e.CULL_FACE),P=T}function $e(T){T!==B&&(W&&e.lineWidth(T),B=T)}function pe(T,j,te){T?(q(e.POLYGON_OFFSET_FILL),(X!==j||Y!==te)&&(e.polygonOffset(j,te),X=j,Y=te)):ce(e.POLYGON_OFFSET_FILL)}function we(T){T?q(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)}function ot(T){T===void 0&&(T=e.TEXTURE0+$-1),ve!==T&&(e.activeTexture(T),ve=T)}function nt(T,j,te){te===void 0&&(ve===null?te=e.TEXTURE0+$-1:te=ve);let le=Te[te];le===void 0&&(le={type:void 0,texture:void 0},Te[te]=le),(le.type!==T||le.texture!==j)&&(ve!==te&&(e.activeTexture(te),ve=te),e.bindTexture(T,j||V[T]),le.type=T,le.texture=j)}function p(){const T=Te[ve];T!==void 0&&T.type!==void 0&&(e.bindTexture(T.type,null),T.type=void 0,T.texture=void 0)}function o(){try{e.compressedTexImage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function L(){try{e.compressedTexImage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function G(){try{e.texSubImage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function K(){try{e.texSubImage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function O(){try{e.compressedTexSubImage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function ge(){try{e.compressedTexSubImage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function ee(){try{e.texStorage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function he(){try{e.texStorage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function me(){try{e.texImage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function J(){try{e.texImage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function oe(T){tt.equals(T)===!1&&(e.scissor(T.x,T.y,T.z,T.w),tt.copy(T))}function Ae(T){je.equals(T)===!1&&(e.viewport(T.x,T.y,T.z,T.w),je.copy(T))}function _e(T,j){let te=_.get(j);te===void 0&&(te=new WeakMap,_.set(j,te));let le=te.get(T);le===void 0&&(le=e.getUniformBlockIndex(j,T.name),te.set(T,le))}function re(T,j){const le=_.get(j).get(T);x.get(j)!==le&&(e.uniformBlockBinding(j,le,T.__bindingPointIndex),x.set(j,le))}function De(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),u.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),S={},ve=null,Te={},v={},E=new WeakMap,g=[],y=null,b=!1,c=null,a=null,U=null,C=null,M=null,F=null,D=null,N=new ze(0,0,0),k=0,h=!1,d=null,P=null,B=null,X=null,Y=null,tt.set(0,0,e.canvas.width,e.canvas.height),je.set(0,0,e.canvas.width,e.canvas.height),r.reset(),u.reset(),f.reset()}return{buffers:{color:r,depth:u,stencil:f},enable:q,disable:ce,bindFramebuffer:Ce,drawBuffers:Se,useProgram:Fe,setBlending:qe,setMaterial:Ue,setFlipSided:Re,setCullFace:de,setLineWidth:$e,setPolygonOffset:pe,setScissorTest:we,activeTexture:ot,bindTexture:nt,unbindTexture:p,compressedTexImage2D:o,compressedTexImage3D:L,texImage2D:me,texImage3D:J,updateUBOMapping:_e,uniformBlockBinding:re,texStorage2D:ee,texStorage3D:he,texSubImage2D:G,texSubImage3D:K,compressedTexSubImage2D:O,compressedTexSubImage3D:ge,scissor:oe,viewport:Ae,reset:De}}function Gf(e,n,t,i,s,r,u){const f=n.has("WEBGL_multisampled_render_to_texture")?n.get("WEBGL_multisampled_render_to_texture"):null,x=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),_=new Ze,S=new WeakMap;let v;const E=new WeakMap;let g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(p,o){return g?new OffscreenCanvas(p,o):ro("canvas")}function b(p,o,L){let G=1;const K=nt(p);if((K.width>L||K.height>L)&&(G=L/Math.max(K.width,K.height)),G<1)if(typeof HTMLImageElement<"u"&&p instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&p instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&p instanceof ImageBitmap||typeof VideoFrame<"u"&&p instanceof VideoFrame){const O=Math.floor(G*K.width),ge=Math.floor(G*K.height);v===void 0&&(v=y(O,ge));const ee=o?y(O,ge):v;return ee.width=O,ee.height=ge,ee.getContext("2d").drawImage(p,0,0,O,ge),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+O+"x"+ge+")."),ee}else return"data"in p&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),p;return p}function c(p){return p.generateMipmaps}function a(p){e.generateMipmap(p)}function U(p){return p.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:p.isWebGL3DRenderTarget?e.TEXTURE_3D:p.isWebGLArrayRenderTarget||p.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function C(p,o,L,G,K=!1){if(p!==null){if(e[p]!==void 0)return e[p];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+p+"'")}let O=o;if(o===e.RED&&(L===e.FLOAT&&(O=e.R32F),L===e.HALF_FLOAT&&(O=e.R16F),L===e.UNSIGNED_BYTE&&(O=e.R8)),o===e.RED_INTEGER&&(L===e.UNSIGNED_BYTE&&(O=e.R8UI),L===e.UNSIGNED_SHORT&&(O=e.R16UI),L===e.UNSIGNED_INT&&(O=e.R32UI),L===e.BYTE&&(O=e.R8I),L===e.SHORT&&(O=e.R16I),L===e.INT&&(O=e.R32I)),o===e.RG&&(L===e.FLOAT&&(O=e.RG32F),L===e.HALF_FLOAT&&(O=e.RG16F),L===e.UNSIGNED_BYTE&&(O=e.RG8)),o===e.RG_INTEGER&&(L===e.UNSIGNED_BYTE&&(O=e.RG8UI),L===e.UNSIGNED_SHORT&&(O=e.RG16UI),L===e.UNSIGNED_INT&&(O=e.RG32UI),L===e.BYTE&&(O=e.RG8I),L===e.SHORT&&(O=e.RG16I),L===e.INT&&(O=e.RG32I)),o===e.RGB_INTEGER&&(L===e.UNSIGNED_BYTE&&(O=e.RGB8UI),L===e.UNSIGNED_SHORT&&(O=e.RGB16UI),L===e.UNSIGNED_INT&&(O=e.RGB32UI),L===e.BYTE&&(O=e.RGB8I),L===e.SHORT&&(O=e.RGB16I),L===e.INT&&(O=e.RGB32I)),o===e.RGBA_INTEGER&&(L===e.UNSIGNED_BYTE&&(O=e.RGBA8UI),L===e.UNSIGNED_SHORT&&(O=e.RGBA16UI),L===e.UNSIGNED_INT&&(O=e.RGBA32UI),L===e.BYTE&&(O=e.RGBA8I),L===e.SHORT&&(O=e.RGBA16I),L===e.INT&&(O=e.RGBA32I)),o===e.RGB&&(L===e.UNSIGNED_INT_5_9_9_9_REV&&(O=e.RGB9_E5),L===e.UNSIGNED_INT_10F_11F_11F_REV&&(O=e.R11F_G11F_B10F)),o===e.RGBA){const ge=K?Pr:it.getTransfer(G);L===e.FLOAT&&(O=e.RGBA32F),L===e.HALF_FLOAT&&(O=e.RGBA16F),L===e.UNSIGNED_BYTE&&(O=ge===Ke?e.SRGB8_ALPHA8:e.RGBA8),L===e.UNSIGNED_SHORT_4_4_4_4&&(O=e.RGBA4),L===e.UNSIGNED_SHORT_5_5_5_1&&(O=e.RGB5_A1)}return(O===e.R16F||O===e.R32F||O===e.RG16F||O===e.RG32F||O===e.RGBA16F||O===e.RGBA32F)&&n.get("EXT_color_buffer_float"),O}function M(p,o){let L;return p?o===null||o===tn||o===en?L=e.DEPTH24_STENCIL8:o===Ft?L=e.DEPTH32F_STENCIL8:o===gn&&(L=e.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):o===null||o===tn||o===en?L=e.DEPTH_COMPONENT24:o===Ft?L=e.DEPTH_COMPONENT32F:o===gn&&(L=e.DEPTH_COMPONENT16),L}function F(p,o){return c(p)===!0||p.isFramebufferTexture&&p.minFilter!==Zt&&p.minFilter!==Vt?Math.log2(Math.max(o.width,o.height))+1:p.mipmaps!==void 0&&p.mipmaps.length>0?p.mipmaps.length:p.isCompressedTexture&&Array.isArray(p.image)?o.mipmaps.length:1}function D(p){const o=p.target;o.removeEventListener("dispose",D),k(o),o.isVideoTexture&&S.delete(o)}function N(p){const o=p.target;o.removeEventListener("dispose",N),d(o)}function k(p){const o=i.get(p);if(o.__webglInit===void 0)return;const L=p.source,G=E.get(L);if(G){const K=G[o.__cacheKey];K.usedTimes--,K.usedTimes===0&&h(p),Object.keys(G).length===0&&E.delete(L)}i.remove(p)}function h(p){const o=i.get(p);e.deleteTexture(o.__webglTexture);const L=p.source,G=E.get(L);delete G[o.__cacheKey],u.memory.textures--}function d(p){const o=i.get(p);if(p.depthTexture&&(p.depthTexture.dispose(),i.remove(p.depthTexture)),p.isWebGLCubeRenderTarget)for(let G=0;G<6;G++){if(Array.isArray(o.__webglFramebuffer[G]))for(let K=0;K<o.__webglFramebuffer[G].length;K++)e.deleteFramebuffer(o.__webglFramebuffer[G][K]);else e.deleteFramebuffer(o.__webglFramebuffer[G]);o.__webglDepthbuffer&&e.deleteRenderbuffer(o.__webglDepthbuffer[G])}else{if(Array.isArray(o.__webglFramebuffer))for(let G=0;G<o.__webglFramebuffer.length;G++)e.deleteFramebuffer(o.__webglFramebuffer[G]);else e.deleteFramebuffer(o.__webglFramebuffer);if(o.__webglDepthbuffer&&e.deleteRenderbuffer(o.__webglDepthbuffer),o.__webglMultisampledFramebuffer&&e.deleteFramebuffer(o.__webglMultisampledFramebuffer),o.__webglColorRenderbuffer)for(let G=0;G<o.__webglColorRenderbuffer.length;G++)o.__webglColorRenderbuffer[G]&&e.deleteRenderbuffer(o.__webglColorRenderbuffer[G]);o.__webglDepthRenderbuffer&&e.deleteRenderbuffer(o.__webglDepthRenderbuffer)}const L=p.textures;for(let G=0,K=L.length;G<K;G++){const O=i.get(L[G]);O.__webglTexture&&(e.deleteTexture(O.__webglTexture),u.memory.textures--),i.remove(L[G])}i.remove(p)}let P=0;function B(){P=0}function X(){const p=P;return p>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+p+" texture units while this GPU supports only "+s.maxTextures),P+=1,p}function Y(p){const o=[];return o.push(p.wrapS),o.push(p.wrapT),o.push(p.wrapR||0),o.push(p.magFilter),o.push(p.minFilter),o.push(p.anisotropy),o.push(p.internalFormat),o.push(p.format),o.push(p.type),o.push(p.generateMipmaps),o.push(p.premultiplyAlpha),o.push(p.flipY),o.push(p.unpackAlignment),o.push(p.colorSpace),o.join()}function $(p,o){const L=i.get(p);if(p.isVideoTexture&&we(p),p.isRenderTargetTexture===!1&&p.isExternalTexture!==!0&&p.version>0&&L.__version!==p.version){const G=p.image;if(G===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(G.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{V(L,p,o);return}}else p.isExternalTexture&&(L.__webglTexture=p.sourceTexture?p.sourceTexture:null);t.bindTexture(e.TEXTURE_2D,L.__webglTexture,e.TEXTURE0+o)}function W(p,o){const L=i.get(p);if(p.isRenderTargetTexture===!1&&p.version>0&&L.__version!==p.version){V(L,p,o);return}t.bindTexture(e.TEXTURE_2D_ARRAY,L.__webglTexture,e.TEXTURE0+o)}function ne(p,o){const L=i.get(p);if(p.isRenderTargetTexture===!1&&p.version>0&&L.__version!==p.version){V(L,p,o);return}t.bindTexture(e.TEXTURE_3D,L.__webglTexture,e.TEXTURE0+o)}function H(p,o){const L=i.get(p);if(p.version>0&&L.__version!==p.version){q(L,p,o);return}t.bindTexture(e.TEXTURE_CUBE_MAP,L.__webglTexture,e.TEXTURE0+o)}const ve={[_a]:e.REPEAT,[ma]:e.CLAMP_TO_EDGE,[ha]:e.MIRRORED_REPEAT},Te={[Zt]:e.NEAREST,[va]:e.NEAREST_MIPMAP_NEAREST,[ln]:e.NEAREST_MIPMAP_LINEAR,[Vt]:e.LINEAR,[Cn]:e.LINEAR_MIPMAP_NEAREST,[qt]:e.LINEAR_MIPMAP_LINEAR},Le={[Aa]:e.NEVER,[xa]:e.ALWAYS,[Ta]:e.LESS,[mr]:e.LEQUAL,[Ma]:e.EQUAL,[Ea]:e.GEQUAL,[Sa]:e.GREATER,[ga]:e.NOTEQUAL};function Ge(p,o){if(o.type===Ft&&n.has("OES_texture_float_linear")===!1&&(o.magFilter===Vt||o.magFilter===Cn||o.magFilter===ln||o.magFilter===qt||o.minFilter===Vt||o.minFilter===Cn||o.minFilter===ln||o.minFilter===qt)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(p,e.TEXTURE_WRAP_S,ve[o.wrapS]),e.texParameteri(p,e.TEXTURE_WRAP_T,ve[o.wrapT]),(p===e.TEXTURE_3D||p===e.TEXTURE_2D_ARRAY)&&e.texParameteri(p,e.TEXTURE_WRAP_R,ve[o.wrapR]),e.texParameteri(p,e.TEXTURE_MAG_FILTER,Te[o.magFilter]),e.texParameteri(p,e.TEXTURE_MIN_FILTER,Te[o.minFilter]),o.compareFunction&&(e.texParameteri(p,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(p,e.TEXTURE_COMPARE_FUNC,Le[o.compareFunction])),n.has("EXT_texture_filter_anisotropic")===!0){if(o.magFilter===Zt||o.minFilter!==ln&&o.minFilter!==qt||o.type===Ft&&n.has("OES_texture_float_linear")===!1)return;if(o.anisotropy>1||i.get(o).__currentAnisotropy){const L=n.get("EXT_texture_filter_anisotropic");e.texParameterf(p,L.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(o.anisotropy,s.getMaxAnisotropy())),i.get(o).__currentAnisotropy=o.anisotropy}}}function tt(p,o){let L=!1;p.__webglInit===void 0&&(p.__webglInit=!0,o.addEventListener("dispose",D));const G=o.source;let K=E.get(G);K===void 0&&(K={},E.set(G,K));const O=Y(o);if(O!==p.__cacheKey){K[O]===void 0&&(K[O]={texture:e.createTexture(),usedTimes:0},u.memory.textures++,L=!0),K[O].usedTimes++;const ge=K[p.__cacheKey];ge!==void 0&&(K[p.__cacheKey].usedTimes--,ge.usedTimes===0&&h(o)),p.__cacheKey=O,p.__webglTexture=K[O].texture}return L}function je(p,o,L){return Math.floor(Math.floor(p/L)/o)}function ke(p,o,L,G){const O=p.updateRanges;if(O.length===0)t.texSubImage2D(e.TEXTURE_2D,0,0,0,o.width,o.height,L,G,o.data);else{O.sort((J,oe)=>J.start-oe.start);let ge=0;for(let J=1;J<O.length;J++){const oe=O[ge],Ae=O[J],_e=oe.start+oe.count,re=je(Ae.start,o.width,4),De=je(oe.start,o.width,4);Ae.start<=_e+1&&re===De&&je(Ae.start+Ae.count-1,o.width,4)===re?oe.count=Math.max(oe.count,Ae.start+Ae.count-oe.start):(++ge,O[ge]=Ae)}O.length=ge+1;const ee=e.getParameter(e.UNPACK_ROW_LENGTH),he=e.getParameter(e.UNPACK_SKIP_PIXELS),me=e.getParameter(e.UNPACK_SKIP_ROWS);e.pixelStorei(e.UNPACK_ROW_LENGTH,o.width);for(let J=0,oe=O.length;J<oe;J++){const Ae=O[J],_e=Math.floor(Ae.start/4),re=Math.ceil(Ae.count/4),De=_e%o.width,T=Math.floor(_e/o.width),j=re,te=1;e.pixelStorei(e.UNPACK_SKIP_PIXELS,De),e.pixelStorei(e.UNPACK_SKIP_ROWS,T),t.texSubImage2D(e.TEXTURE_2D,0,De,T,j,te,L,G,o.data)}p.clearUpdateRanges(),e.pixelStorei(e.UNPACK_ROW_LENGTH,ee),e.pixelStorei(e.UNPACK_SKIP_PIXELS,he),e.pixelStorei(e.UNPACK_SKIP_ROWS,me)}}function V(p,o,L){let G=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(G=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(G=e.TEXTURE_3D);const K=tt(p,o),O=o.source;t.bindTexture(G,p.__webglTexture,e.TEXTURE0+L);const ge=i.get(O);if(O.version!==ge.__version||K===!0){t.activeTexture(e.TEXTURE0+L);const ee=it.getPrimaries(it.workingColorSpace),he=o.colorSpace===Ht?null:it.getPrimaries(o.colorSpace),me=o.colorSpace===Ht||ee===he?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,me);let J=b(o.image,!1,s.maxTextureSize);J=ot(o,J);const oe=r.convert(o.format,o.colorSpace),Ae=r.convert(o.type);let _e=C(o.internalFormat,oe,Ae,o.colorSpace,o.isVideoTexture);Ge(G,o);let re;const De=o.mipmaps,T=o.isVideoTexture!==!0,j=ge.__version===void 0||K===!0,te=O.dataReady,le=F(o,J);if(o.isDepthTexture)_e=M(o.format===_n,o.type),j&&(T?t.texStorage2D(e.TEXTURE_2D,1,_e,J.width,J.height):t.texImage2D(e.TEXTURE_2D,0,_e,J.width,J.height,0,oe,Ae,null));else if(o.isDataTexture)if(De.length>0){T&&j&&t.texStorage2D(e.TEXTURE_2D,le,_e,De[0].width,De[0].height);for(let Z=0,z=De.length;Z<z;Z++)re=De[Z],T?te&&t.texSubImage2D(e.TEXTURE_2D,Z,0,0,re.width,re.height,oe,Ae,re.data):t.texImage2D(e.TEXTURE_2D,Z,_e,re.width,re.height,0,oe,Ae,re.data);o.generateMipmaps=!1}else T?(j&&t.texStorage2D(e.TEXTURE_2D,le,_e,J.width,J.height),te&&ke(o,J,oe,Ae)):t.texImage2D(e.TEXTURE_2D,0,_e,J.width,J.height,0,oe,Ae,J.data);else if(o.isCompressedTexture)if(o.isCompressedArrayTexture){T&&j&&t.texStorage3D(e.TEXTURE_2D_ARRAY,le,_e,De[0].width,De[0].height,J.depth);for(let Z=0,z=De.length;Z<z;Z++)if(re=De[Z],o.format!==Rt)if(oe!==null)if(T){if(te)if(o.layerUpdates.size>0){const ue=Bi(re.width,re.height,o.format,o.type);for(const Pe of o.layerUpdates){const Xe=re.data.subarray(Pe*ue/re.data.BYTES_PER_ELEMENT,(Pe+1)*ue/re.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Z,0,0,Pe,re.width,re.height,1,oe,Xe)}o.clearLayerUpdates()}else t.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,Z,0,0,0,re.width,re.height,J.depth,oe,re.data)}else t.compressedTexImage3D(e.TEXTURE_2D_ARRAY,Z,_e,re.width,re.height,J.depth,0,re.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else T?te&&t.texSubImage3D(e.TEXTURE_2D_ARRAY,Z,0,0,0,re.width,re.height,J.depth,oe,Ae,re.data):t.texImage3D(e.TEXTURE_2D_ARRAY,Z,_e,re.width,re.height,J.depth,0,oe,Ae,re.data)}else{T&&j&&t.texStorage2D(e.TEXTURE_2D,le,_e,De[0].width,De[0].height);for(let Z=0,z=De.length;Z<z;Z++)re=De[Z],o.format!==Rt?oe!==null?T?te&&t.compressedTexSubImage2D(e.TEXTURE_2D,Z,0,0,re.width,re.height,oe,re.data):t.compressedTexImage2D(e.TEXTURE_2D,Z,_e,re.width,re.height,0,re.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):T?te&&t.texSubImage2D(e.TEXTURE_2D,Z,0,0,re.width,re.height,oe,Ae,re.data):t.texImage2D(e.TEXTURE_2D,Z,_e,re.width,re.height,0,oe,Ae,re.data)}else if(o.isDataArrayTexture)if(T){if(j&&t.texStorage3D(e.TEXTURE_2D_ARRAY,le,_e,J.width,J.height,J.depth),te)if(o.layerUpdates.size>0){const Z=Bi(J.width,J.height,o.format,o.type);for(const z of o.layerUpdates){const ue=J.data.subarray(z*Z/J.data.BYTES_PER_ELEMENT,(z+1)*Z/J.data.BYTES_PER_ELEMENT);t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,z,J.width,J.height,1,oe,Ae,ue)}o.clearLayerUpdates()}else t.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,J.width,J.height,J.depth,oe,Ae,J.data)}else t.texImage3D(e.TEXTURE_2D_ARRAY,0,_e,J.width,J.height,J.depth,0,oe,Ae,J.data);else if(o.isData3DTexture)T?(j&&t.texStorage3D(e.TEXTURE_3D,le,_e,J.width,J.height,J.depth),te&&t.texSubImage3D(e.TEXTURE_3D,0,0,0,0,J.width,J.height,J.depth,oe,Ae,J.data)):t.texImage3D(e.TEXTURE_3D,0,_e,J.width,J.height,J.depth,0,oe,Ae,J.data);else if(o.isFramebufferTexture){if(j)if(T)t.texStorage2D(e.TEXTURE_2D,le,_e,J.width,J.height);else{let Z=J.width,z=J.height;for(let ue=0;ue<le;ue++)t.texImage2D(e.TEXTURE_2D,ue,_e,Z,z,0,oe,Ae,null),Z>>=1,z>>=1}}else if(De.length>0){if(T&&j){const Z=nt(De[0]);t.texStorage2D(e.TEXTURE_2D,le,_e,Z.width,Z.height)}for(let Z=0,z=De.length;Z<z;Z++)re=De[Z],T?te&&t.texSubImage2D(e.TEXTURE_2D,Z,0,0,oe,Ae,re):t.texImage2D(e.TEXTURE_2D,Z,_e,oe,Ae,re);o.generateMipmaps=!1}else if(T){if(j){const Z=nt(J);t.texStorage2D(e.TEXTURE_2D,le,_e,Z.width,Z.height)}te&&t.texSubImage2D(e.TEXTURE_2D,0,0,0,oe,Ae,J)}else t.texImage2D(e.TEXTURE_2D,0,_e,oe,Ae,J);c(o)&&a(G),ge.__version=O.version,o.onUpdate&&o.onUpdate(o)}p.__version=o.version}function q(p,o,L){if(o.image.length!==6)return;const G=tt(p,o),K=o.source;t.bindTexture(e.TEXTURE_CUBE_MAP,p.__webglTexture,e.TEXTURE0+L);const O=i.get(K);if(K.version!==O.__version||G===!0){t.activeTexture(e.TEXTURE0+L);const ge=it.getPrimaries(it.workingColorSpace),ee=o.colorSpace===Ht?null:it.getPrimaries(o.colorSpace),he=o.colorSpace===Ht||ge===ee?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,he);const me=o.isCompressedTexture||o.image[0].isCompressedTexture,J=o.image[0]&&o.image[0].isDataTexture,oe=[];for(let z=0;z<6;z++)!me&&!J?oe[z]=b(o.image[z],!0,s.maxCubemapSize):oe[z]=J?o.image[z].image:o.image[z],oe[z]=ot(o,oe[z]);const Ae=oe[0],_e=r.convert(o.format,o.colorSpace),re=r.convert(o.type),De=C(o.internalFormat,_e,re,o.colorSpace),T=o.isVideoTexture!==!0,j=O.__version===void 0||G===!0,te=K.dataReady;let le=F(o,Ae);Ge(e.TEXTURE_CUBE_MAP,o);let Z;if(me){T&&j&&t.texStorage2D(e.TEXTURE_CUBE_MAP,le,De,Ae.width,Ae.height);for(let z=0;z<6;z++){Z=oe[z].mipmaps;for(let ue=0;ue<Z.length;ue++){const Pe=Z[ue];o.format!==Rt?_e!==null?T?te&&t.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue,0,0,Pe.width,Pe.height,_e,Pe.data):t.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue,De,Pe.width,Pe.height,0,Pe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):T?te&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue,0,0,Pe.width,Pe.height,_e,re,Pe.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue,De,Pe.width,Pe.height,0,_e,re,Pe.data)}}}else{if(Z=o.mipmaps,T&&j){Z.length>0&&le++;const z=nt(oe[0]);t.texStorage2D(e.TEXTURE_CUBE_MAP,le,De,z.width,z.height)}for(let z=0;z<6;z++)if(J){T?te&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,0,0,0,oe[z].width,oe[z].height,_e,re,oe[z].data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,0,De,oe[z].width,oe[z].height,0,_e,re,oe[z].data);for(let ue=0;ue<Z.length;ue++){const Xe=Z[ue].image[z].image;T?te&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue+1,0,0,Xe.width,Xe.height,_e,re,Xe.data):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue+1,De,Xe.width,Xe.height,0,_e,re,Xe.data)}}else{T?te&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,0,0,0,_e,re,oe[z]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,0,De,_e,re,oe[z]);for(let ue=0;ue<Z.length;ue++){const Pe=Z[ue];T?te&&t.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue+1,0,0,_e,re,Pe.image[z]):t.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+z,ue+1,De,_e,re,Pe.image[z])}}}c(o)&&a(e.TEXTURE_CUBE_MAP),O.__version=K.version,o.onUpdate&&o.onUpdate(o)}p.__version=o.version}function ce(p,o,L,G,K,O){const ge=r.convert(L.format,L.colorSpace),ee=r.convert(L.type),he=C(L.internalFormat,ge,ee,L.colorSpace),me=i.get(o),J=i.get(L);if(J.__renderTarget=o,!me.__hasExternalTextures){const oe=Math.max(1,o.width>>O),Ae=Math.max(1,o.height>>O);K===e.TEXTURE_3D||K===e.TEXTURE_2D_ARRAY?t.texImage3D(K,O,he,oe,Ae,o.depth,0,ge,ee,null):t.texImage2D(K,O,he,oe,Ae,0,ge,ee,null)}t.bindFramebuffer(e.FRAMEBUFFER,p),pe(o)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,G,K,J.__webglTexture,0,$e(o)):(K===e.TEXTURE_2D||K>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,G,K,J.__webglTexture,O),t.bindFramebuffer(e.FRAMEBUFFER,null)}function Ce(p,o,L){if(e.bindRenderbuffer(e.RENDERBUFFER,p),o.depthBuffer){const G=o.depthTexture,K=G&&G.isDepthTexture?G.type:null,O=M(o.stencilBuffer,K),ge=o.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ee=$e(o);pe(o)?f.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ee,O,o.width,o.height):L?e.renderbufferStorageMultisample(e.RENDERBUFFER,ee,O,o.width,o.height):e.renderbufferStorage(e.RENDERBUFFER,O,o.width,o.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,ge,e.RENDERBUFFER,p)}else{const G=o.textures;for(let K=0;K<G.length;K++){const O=G[K],ge=r.convert(O.format,O.colorSpace),ee=r.convert(O.type),he=C(O.internalFormat,ge,ee,O.colorSpace),me=$e(o);L&&pe(o)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,me,he,o.width,o.height):pe(o)?f.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,me,he,o.width,o.height):e.renderbufferStorage(e.RENDERBUFFER,he,o.width,o.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Se(p,o){if(o&&o.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(e.FRAMEBUFFER,p),!(o.depthTexture&&o.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const G=i.get(o.depthTexture);G.__renderTarget=o,(!G.__webglTexture||o.depthTexture.image.width!==o.width||o.depthTexture.image.height!==o.height)&&(o.depthTexture.image.width=o.width,o.depthTexture.image.height=o.height,o.depthTexture.needsUpdate=!0),$(o.depthTexture,0);const K=G.__webglTexture,O=$e(o);if(o.depthTexture.format===Zn)pe(o)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,K,0,O):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,K,0);else if(o.depthTexture.format===_n)pe(o)?f.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,K,0,O):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function Fe(p){const o=i.get(p),L=p.isWebGLCubeRenderTarget===!0;if(o.__boundDepthTexture!==p.depthTexture){const G=p.depthTexture;if(o.__depthDisposeCallback&&o.__depthDisposeCallback(),G){const K=()=>{delete o.__boundDepthTexture,delete o.__depthDisposeCallback,G.removeEventListener("dispose",K)};G.addEventListener("dispose",K),o.__depthDisposeCallback=K}o.__boundDepthTexture=G}if(p.depthTexture&&!o.__autoAllocateDepthBuffer){if(L)throw new Error("target.depthTexture not supported in Cube render targets");const G=p.texture.mipmaps;G&&G.length>0?Se(o.__webglFramebuffer[0],p):Se(o.__webglFramebuffer,p)}else if(L){o.__webglDepthbuffer=[];for(let G=0;G<6;G++)if(t.bindFramebuffer(e.FRAMEBUFFER,o.__webglFramebuffer[G]),o.__webglDepthbuffer[G]===void 0)o.__webglDepthbuffer[G]=e.createRenderbuffer(),Ce(o.__webglDepthbuffer[G],p,!1);else{const K=p.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,O=o.__webglDepthbuffer[G];e.bindRenderbuffer(e.RENDERBUFFER,O),e.framebufferRenderbuffer(e.FRAMEBUFFER,K,e.RENDERBUFFER,O)}}else{const G=p.texture.mipmaps;if(G&&G.length>0?t.bindFramebuffer(e.FRAMEBUFFER,o.__webglFramebuffer[0]):t.bindFramebuffer(e.FRAMEBUFFER,o.__webglFramebuffer),o.__webglDepthbuffer===void 0)o.__webglDepthbuffer=e.createRenderbuffer(),Ce(o.__webglDepthbuffer,p,!1);else{const K=p.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,O=o.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,O),e.framebufferRenderbuffer(e.FRAMEBUFFER,K,e.RENDERBUFFER,O)}}t.bindFramebuffer(e.FRAMEBUFFER,null)}function st(p,o,L){const G=i.get(p);o!==void 0&&ce(G.__webglFramebuffer,p,p.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),L!==void 0&&Fe(p)}function m(p){const o=p.texture,L=i.get(p),G=i.get(o);p.addEventListener("dispose",N);const K=p.textures,O=p.isWebGLCubeRenderTarget===!0,ge=K.length>1;if(ge||(G.__webglTexture===void 0&&(G.__webglTexture=e.createTexture()),G.__version=o.version,u.memory.textures++),O){L.__webglFramebuffer=[];for(let ee=0;ee<6;ee++)if(o.mipmaps&&o.mipmaps.length>0){L.__webglFramebuffer[ee]=[];for(let he=0;he<o.mipmaps.length;he++)L.__webglFramebuffer[ee][he]=e.createFramebuffer()}else L.__webglFramebuffer[ee]=e.createFramebuffer()}else{if(o.mipmaps&&o.mipmaps.length>0){L.__webglFramebuffer=[];for(let ee=0;ee<o.mipmaps.length;ee++)L.__webglFramebuffer[ee]=e.createFramebuffer()}else L.__webglFramebuffer=e.createFramebuffer();if(ge)for(let ee=0,he=K.length;ee<he;ee++){const me=i.get(K[ee]);me.__webglTexture===void 0&&(me.__webglTexture=e.createTexture(),u.memory.textures++)}if(p.samples>0&&pe(p)===!1){L.__webglMultisampledFramebuffer=e.createFramebuffer(),L.__webglColorRenderbuffer=[],t.bindFramebuffer(e.FRAMEBUFFER,L.__webglMultisampledFramebuffer);for(let ee=0;ee<K.length;ee++){const he=K[ee];L.__webglColorRenderbuffer[ee]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,L.__webglColorRenderbuffer[ee]);const me=r.convert(he.format,he.colorSpace),J=r.convert(he.type),oe=C(he.internalFormat,me,J,he.colorSpace,p.isXRRenderTarget===!0),Ae=$e(p);e.renderbufferStorageMultisample(e.RENDERBUFFER,Ae,oe,p.width,p.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+ee,e.RENDERBUFFER,L.__webglColorRenderbuffer[ee])}e.bindRenderbuffer(e.RENDERBUFFER,null),p.depthBuffer&&(L.__webglDepthRenderbuffer=e.createRenderbuffer(),Ce(L.__webglDepthRenderbuffer,p,!0)),t.bindFramebuffer(e.FRAMEBUFFER,null)}}if(O){t.bindTexture(e.TEXTURE_CUBE_MAP,G.__webglTexture),Ge(e.TEXTURE_CUBE_MAP,o);for(let ee=0;ee<6;ee++)if(o.mipmaps&&o.mipmaps.length>0)for(let he=0;he<o.mipmaps.length;he++)ce(L.__webglFramebuffer[ee][he],p,o,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,he);else ce(L.__webglFramebuffer[ee],p,o,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+ee,0);c(o)&&a(e.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ge){for(let ee=0,he=K.length;ee<he;ee++){const me=K[ee],J=i.get(me);let oe=e.TEXTURE_2D;(p.isWebGL3DRenderTarget||p.isWebGLArrayRenderTarget)&&(oe=p.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(oe,J.__webglTexture),Ge(oe,me),ce(L.__webglFramebuffer,p,me,e.COLOR_ATTACHMENT0+ee,oe,0),c(me)&&a(oe)}t.unbindTexture()}else{let ee=e.TEXTURE_2D;if((p.isWebGL3DRenderTarget||p.isWebGLArrayRenderTarget)&&(ee=p.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),t.bindTexture(ee,G.__webglTexture),Ge(ee,o),o.mipmaps&&o.mipmaps.length>0)for(let he=0;he<o.mipmaps.length;he++)ce(L.__webglFramebuffer[he],p,o,e.COLOR_ATTACHMENT0,ee,he);else ce(L.__webglFramebuffer,p,o,e.COLOR_ATTACHMENT0,ee,0);c(o)&&a(ee),t.unbindTexture()}p.depthBuffer&&Fe(p)}function qe(p){const o=p.textures;for(let L=0,G=o.length;L<G;L++){const K=o[L];if(c(K)){const O=U(p),ge=i.get(K).__webglTexture;t.bindTexture(O,ge),a(O),t.unbindTexture()}}}const Ue=[],Re=[];function de(p){if(p.samples>0){if(pe(p)===!1){const o=p.textures,L=p.width,G=p.height;let K=e.COLOR_BUFFER_BIT;const O=p.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,ge=i.get(p),ee=o.length>1;if(ee)for(let me=0;me<o.length;me++)t.bindFramebuffer(e.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+me,e.RENDERBUFFER,null),t.bindFramebuffer(e.FRAMEBUFFER,ge.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+me,e.TEXTURE_2D,null,0);t.bindFramebuffer(e.READ_FRAMEBUFFER,ge.__webglMultisampledFramebuffer);const he=p.texture.mipmaps;he&&he.length>0?t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ge.__webglFramebuffer[0]):t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let me=0;me<o.length;me++){if(p.resolveDepthBuffer&&(p.depthBuffer&&(K|=e.DEPTH_BUFFER_BIT),p.stencilBuffer&&p.resolveStencilBuffer&&(K|=e.STENCIL_BUFFER_BIT)),ee){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,ge.__webglColorRenderbuffer[me]);const J=i.get(o[me]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,J,0)}e.blitFramebuffer(0,0,L,G,0,0,L,G,K,e.NEAREST),x===!0&&(Ue.length=0,Re.length=0,Ue.push(e.COLOR_ATTACHMENT0+me),p.depthBuffer&&p.resolveDepthBuffer===!1&&(Ue.push(O),Re.push(O),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Re)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ue))}if(t.bindFramebuffer(e.READ_FRAMEBUFFER,null),t.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),ee)for(let me=0;me<o.length;me++){t.bindFramebuffer(e.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+me,e.RENDERBUFFER,ge.__webglColorRenderbuffer[me]);const J=i.get(o[me]).__webglTexture;t.bindFramebuffer(e.FRAMEBUFFER,ge.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+me,e.TEXTURE_2D,J,0)}t.bindFramebuffer(e.DRAW_FRAMEBUFFER,ge.__webglMultisampledFramebuffer)}else if(p.depthBuffer&&p.resolveDepthBuffer===!1&&x){const o=p.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[o])}}}function $e(p){return Math.min(s.maxSamples,p.samples)}function pe(p){const o=i.get(p);return p.samples>0&&n.has("WEBGL_multisampled_render_to_texture")===!0&&o.__useRenderToTexture!==!1}function we(p){const o=u.render.frame;S.get(p)!==o&&(S.set(p,o),p.update())}function ot(p,o){const L=p.colorSpace,G=p.format,K=p.type;return p.isCompressedTexture===!0||p.isVideoTexture===!0||L!==En&&L!==Ht&&(it.getTransfer(L)===Ke?(G!==Rt||K!==Ot)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",L)),o}function nt(p){return typeof HTMLImageElement<"u"&&p instanceof HTMLImageElement?(_.width=p.naturalWidth||p.width,_.height=p.naturalHeight||p.height):typeof VideoFrame<"u"&&p instanceof VideoFrame?(_.width=p.displayWidth,_.height=p.displayHeight):(_.width=p.width,_.height=p.height),_}this.allocateTextureUnit=X,this.resetTextureUnits=B,this.setTexture2D=$,this.setTexture2DArray=W,this.setTexture3D=ne,this.setTextureCube=H,this.rebindTextures=st,this.setupRenderTarget=m,this.updateRenderTargetMipmap=qe,this.updateMultisampleRenderTarget=de,this.setupDepthRenderbuffer=Fe,this.setupFrameBufferTexture=ce,this.useMultisampledRTT=pe}function Hf(e,n){function t(i,s=Ht){let r;const u=it.getTransfer(s);if(i===Ot)return e.UNSIGNED_BYTE;if(i===vr)return e.UNSIGNED_SHORT_4_4_4_4;if(i===gr)return e.UNSIGNED_SHORT_5_5_5_1;if(i===Ua)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===Da)return e.UNSIGNED_INT_10F_11F_11F_REV;if(i===La)return e.BYTE;if(i===wa)return e.SHORT;if(i===gn)return e.UNSIGNED_SHORT;if(i===Mr)return e.INT;if(i===tn)return e.UNSIGNED_INT;if(i===Ft)return e.FLOAT;if(i===Pt)return e.HALF_FLOAT;if(i===Ia)return e.ALPHA;if(i===ya)return e.RGB;if(i===Rt)return e.RGBA;if(i===Zn)return e.DEPTH_COMPONENT;if(i===_n)return e.DEPTH_STENCIL;if(i===Na)return e.RED;if(i===Tr)return e.RED_INTEGER;if(i===Fa)return e.RG;if(i===xr)return e.RG_INTEGER;if(i===Ar)return e.RGBA_INTEGER;if(i===Pn||i===Un||i===Dn||i===Ln)if(u===Ke)if(r=n.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Pn)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Un)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Dn)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Ln)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=n.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Pn)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Un)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Dn)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Ln)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===oi||i===si||i===li||i===ci)if(r=n.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===oi)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===si)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===li)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ci)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===fi||i===ui||i===di)if(r=n.get("WEBGL_compressed_texture_etc"),r!==null){if(i===fi||i===ui)return u===Ke?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===di)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===pi||i===hi||i===mi||i===_i||i===vi||i===gi||i===Si||i===Ei||i===Mi||i===Ti||i===xi||i===Ai||i===Ri||i===bi)if(r=n.get("WEBGL_compressed_texture_astc"),r!==null){if(i===pi)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===hi)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===mi)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===_i)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===vi)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===gi)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Si)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ei)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Mi)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ti)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===xi)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ai)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ri)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===bi)return u===Ke?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ci||i===Pi||i===Ui)if(r=n.get("EXT_texture_compression_bptc"),r!==null){if(i===Ci)return u===Ke?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Pi)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ui)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Di||i===Li||i===wi||i===Ii)if(r=n.get("EXT_texture_compression_rgtc"),r!==null){if(i===Di)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Li)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===wi)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ii)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===en?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:t}}const Vf=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,zf=`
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

}`;class kf{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(n,t){if(this.texture===null){const i=new Sr(n.texture);(n.depthNear!==t.depthNear||n.depthFar!==t.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=i}}getMesh(n){if(this.texture!==null&&this.mesh===null){const t=n.cameras[0].viewport,i=new ht({vertexShader:Vf,fragmentShader:zf,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new bt(new Er(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Wf extends qr{constructor(n,t){super();const i=this;let s=null,r=1,u=null,f="local-floor",x=1,_=null,S=null,v=null,E=null,g=null,y=null;const b=typeof XRWebGLBinding<"u",c=new kf,a={},U=t.getContextAttributes();let C=null,M=null;const F=[],D=[],N=new Ze;let k=null;const h=new dn;h.viewport=new ut;const d=new dn;d.viewport=new ut;const P=[h,d],B=new $r;let X=null,Y=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(V){let q=F[V];return q===void 0&&(q=new bn,F[V]=q),q.getTargetRaySpace()},this.getControllerGrip=function(V){let q=F[V];return q===void 0&&(q=new bn,F[V]=q),q.getGripSpace()},this.getHand=function(V){let q=F[V];return q===void 0&&(q=new bn,F[V]=q),q.getHandSpace()};function $(V){const q=D.indexOf(V.inputSource);if(q===-1)return;const ce=F[q];ce!==void 0&&(ce.update(V.inputSource,V.frame,_||u),ce.dispatchEvent({type:V.type,data:V.inputSource}))}function W(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",ne);for(let V=0;V<F.length;V++){const q=D[V];q!==null&&(D[V]=null,F[V].disconnect(q))}X=null,Y=null,c.reset();for(const V in a)delete a[V];n.setRenderTarget(C),g=null,E=null,v=null,s=null,M=null,ke.stop(),i.isPresenting=!1,n.setPixelRatio(k),n.setSize(N.width,N.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(V){r=V,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(V){f=V,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return _||u},this.setReferenceSpace=function(V){_=V},this.getBaseLayer=function(){return E!==null?E:g},this.getBinding=function(){return v===null&&b&&(v=new XRWebGLBinding(s,t)),v},this.getFrame=function(){return y},this.getSession=function(){return s},this.setSession=async function(V){if(s=V,s!==null){if(C=n.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",W),s.addEventListener("inputsourceschange",ne),U.xrCompatible!==!0&&await t.makeXRCompatible(),k=n.getPixelRatio(),n.getSize(N),b&&"createProjectionLayer"in XRWebGLBinding.prototype){let ce=null,Ce=null,Se=null;U.depth&&(Se=U.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ce=U.stencil?_n:Zn,Ce=U.stencil?en:tn);const Fe={colorFormat:t.RGBA8,depthFormat:Se,scaleFactor:r};v=this.getBinding(),E=v.createProjectionLayer(Fe),s.updateRenderState({layers:[E]}),n.setPixelRatio(1),n.setSize(E.textureWidth,E.textureHeight,!1),M=new Mt(E.textureWidth,E.textureHeight,{format:Rt,type:Ot,depthTexture:new hr(E.textureWidth,E.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,ce),stencilBuffer:U.stencil,colorSpace:n.outputColorSpace,samples:U.antialias?4:0,resolveDepthBuffer:E.ignoreDepthValues===!1,resolveStencilBuffer:E.ignoreDepthValues===!1})}else{const ce={antialias:U.antialias,alpha:!0,depth:U.depth,stencil:U.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,t,ce),s.updateRenderState({baseLayer:g}),n.setPixelRatio(1),n.setSize(g.framebufferWidth,g.framebufferHeight,!1),M=new Mt(g.framebufferWidth,g.framebufferHeight,{format:Rt,type:Ot,colorSpace:n.outputColorSpace,stencilBuffer:U.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(x),_=null,u=await s.requestReferenceSpace(f),ke.setContext(s),ke.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return c.getDepthTexture()};function ne(V){for(let q=0;q<V.removed.length;q++){const ce=V.removed[q],Ce=D.indexOf(ce);Ce>=0&&(D[Ce]=null,F[Ce].disconnect(ce))}for(let q=0;q<V.added.length;q++){const ce=V.added[q];let Ce=D.indexOf(ce);if(Ce===-1){for(let Fe=0;Fe<F.length;Fe++)if(Fe>=D.length){D.push(ce),Ce=Fe;break}else if(D[Fe]===null){D[Fe]=ce,Ce=Fe;break}if(Ce===-1)break}const Se=F[Ce];Se&&Se.connect(ce)}}const H=new ye,ve=new ye;function Te(V,q,ce){H.setFromMatrixPosition(q.matrixWorld),ve.setFromMatrixPosition(ce.matrixWorld);const Ce=H.distanceTo(ve),Se=q.projectionMatrix.elements,Fe=ce.projectionMatrix.elements,st=Se[14]/(Se[10]-1),m=Se[14]/(Se[10]+1),qe=(Se[9]+1)/Se[5],Ue=(Se[9]-1)/Se[5],Re=(Se[8]-1)/Se[0],de=(Fe[8]+1)/Fe[0],$e=st*Re,pe=st*de,we=Ce/(-Re+de),ot=we*-Re;if(q.matrixWorld.decompose(V.position,V.quaternion,V.scale),V.translateX(ot),V.translateZ(we),V.matrixWorld.compose(V.position,V.quaternion,V.scale),V.matrixWorldInverse.copy(V.matrixWorld).invert(),Se[10]===-1)V.projectionMatrix.copy(q.projectionMatrix),V.projectionMatrixInverse.copy(q.projectionMatrixInverse);else{const nt=st+we,p=m+we,o=$e-ot,L=pe+(Ce-ot),G=qe*m/p*nt,K=Ue*m/p*nt;V.projectionMatrix.makePerspective(o,L,G,K,nt,p),V.projectionMatrixInverse.copy(V.projectionMatrix).invert()}}function Le(V,q){q===null?V.matrixWorld.copy(V.matrix):V.matrixWorld.multiplyMatrices(q.matrixWorld,V.matrix),V.matrixWorldInverse.copy(V.matrixWorld).invert()}this.updateCamera=function(V){if(s===null)return;let q=V.near,ce=V.far;c.texture!==null&&(c.depthNear>0&&(q=c.depthNear),c.depthFar>0&&(ce=c.depthFar)),B.near=d.near=h.near=q,B.far=d.far=h.far=ce,(X!==B.near||Y!==B.far)&&(s.updateRenderState({depthNear:B.near,depthFar:B.far}),X=B.near,Y=B.far),B.layers.mask=V.layers.mask|6,h.layers.mask=B.layers.mask&3,d.layers.mask=B.layers.mask&5;const Ce=V.parent,Se=B.cameras;Le(B,Ce);for(let Fe=0;Fe<Se.length;Fe++)Le(Se[Fe],Ce);Se.length===2?Te(B,h,d):B.projectionMatrix.copy(h.projectionMatrix),Ge(V,B,Ce)};function Ge(V,q,ce){ce===null?V.matrix.copy(q.matrixWorld):(V.matrix.copy(ce.matrixWorld),V.matrix.invert(),V.matrix.multiply(q.matrixWorld)),V.matrix.decompose(V.position,V.quaternion,V.scale),V.updateMatrixWorld(!0),V.projectionMatrix.copy(q.projectionMatrix),V.projectionMatrixInverse.copy(q.projectionMatrixInverse),V.isPerspectiveCamera&&(V.fov=Zr*2*Math.atan(1/V.projectionMatrix.elements[5]),V.zoom=1)}this.getCamera=function(){return B},this.getFoveation=function(){if(!(E===null&&g===null))return x},this.setFoveation=function(V){x=V,E!==null&&(E.fixedFoveation=V),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=V)},this.hasDepthSensing=function(){return c.texture!==null},this.getDepthSensingMesh=function(){return c.getMesh(B)},this.getCameraTexture=function(V){return a[V]};let tt=null;function je(V,q){if(S=q.getViewerPose(_||u),y=q,S!==null){const ce=S.views;g!==null&&(n.setRenderTargetFramebuffer(M,g.framebuffer),n.setRenderTarget(M));let Ce=!1;ce.length!==B.cameras.length&&(B.cameras.length=0,Ce=!0);for(let m=0;m<ce.length;m++){const qe=ce[m];let Ue=null;if(g!==null)Ue=g.getViewport(qe);else{const de=v.getViewSubImage(E,qe);Ue=de.viewport,m===0&&(n.setRenderTargetTextures(M,de.colorTexture,de.depthStencilTexture),n.setRenderTarget(M))}let Re=P[m];Re===void 0&&(Re=new dn,Re.layers.enable(m),Re.viewport=new ut,P[m]=Re),Re.matrix.fromArray(qe.transform.matrix),Re.matrix.decompose(Re.position,Re.quaternion,Re.scale),Re.projectionMatrix.fromArray(qe.projectionMatrix),Re.projectionMatrixInverse.copy(Re.projectionMatrix).invert(),Re.viewport.set(Ue.x,Ue.y,Ue.width,Ue.height),m===0&&(B.matrix.copy(Re.matrix),B.matrix.decompose(B.position,B.quaternion,B.scale)),Ce===!0&&B.cameras.push(Re)}const Se=s.enabledFeatures;if(Se&&Se.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&b){v=i.getBinding();const m=v.getDepthInformation(ce[0]);m&&m.isValid&&m.texture&&c.init(m,s.renderState)}if(Se&&Se.includes("camera-access")&&b){n.state.unbindTexture(),v=i.getBinding();for(let m=0;m<ce.length;m++){const qe=ce[m].camera;if(qe){let Ue=a[qe];Ue||(Ue=new Sr,a[qe]=Ue);const Re=v.getCameraImage(qe);Ue.sourceTexture=Re}}}}for(let ce=0;ce<F.length;ce++){const Ce=D[ce],Se=F[ce];Ce!==null&&Se!==void 0&&Se.update(Ce,q,_||u)}tt&&tt(V,q),q.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:q}),y=null}const ke=new Lr;ke.setAnimationLoop(je),this.setAnimationLoop=function(V){tt=V},this.dispose=function(){}}}const It=new Cr,Xf=new Jt;function Yf(e,n){function t(c,a){c.matrixAutoUpdate===!0&&c.updateMatrix(),a.value.copy(c.matrix)}function i(c,a){a.color.getRGB(c.fogColor.value,br(e)),a.isFog?(c.fogNear.value=a.near,c.fogFar.value=a.far):a.isFogExp2&&(c.fogDensity.value=a.density)}function s(c,a,U,C,M){a.isMeshBasicMaterial||a.isMeshLambertMaterial?r(c,a):a.isMeshToonMaterial?(r(c,a),v(c,a)):a.isMeshPhongMaterial?(r(c,a),S(c,a)):a.isMeshStandardMaterial?(r(c,a),E(c,a),a.isMeshPhysicalMaterial&&g(c,a,M)):a.isMeshMatcapMaterial?(r(c,a),y(c,a)):a.isMeshDepthMaterial?r(c,a):a.isMeshDistanceMaterial?(r(c,a),b(c,a)):a.isMeshNormalMaterial?r(c,a):a.isLineBasicMaterial?(u(c,a),a.isLineDashedMaterial&&f(c,a)):a.isPointsMaterial?x(c,a,U,C):a.isSpriteMaterial?_(c,a):a.isShadowMaterial?(c.color.value.copy(a.color),c.opacity.value=a.opacity):a.isShaderMaterial&&(a.uniformsNeedUpdate=!1)}function r(c,a){c.opacity.value=a.opacity,a.color&&c.diffuse.value.copy(a.color),a.emissive&&c.emissive.value.copy(a.emissive).multiplyScalar(a.emissiveIntensity),a.map&&(c.map.value=a.map,t(a.map,c.mapTransform)),a.alphaMap&&(c.alphaMap.value=a.alphaMap,t(a.alphaMap,c.alphaMapTransform)),a.bumpMap&&(c.bumpMap.value=a.bumpMap,t(a.bumpMap,c.bumpMapTransform),c.bumpScale.value=a.bumpScale,a.side===gt&&(c.bumpScale.value*=-1)),a.normalMap&&(c.normalMap.value=a.normalMap,t(a.normalMap,c.normalMapTransform),c.normalScale.value.copy(a.normalScale),a.side===gt&&c.normalScale.value.negate()),a.displacementMap&&(c.displacementMap.value=a.displacementMap,t(a.displacementMap,c.displacementMapTransform),c.displacementScale.value=a.displacementScale,c.displacementBias.value=a.displacementBias),a.emissiveMap&&(c.emissiveMap.value=a.emissiveMap,t(a.emissiveMap,c.emissiveMapTransform)),a.specularMap&&(c.specularMap.value=a.specularMap,t(a.specularMap,c.specularMapTransform)),a.alphaTest>0&&(c.alphaTest.value=a.alphaTest);const U=n.get(a),C=U.envMap,M=U.envMapRotation;C&&(c.envMap.value=C,It.copy(M),It.x*=-1,It.y*=-1,It.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(It.y*=-1,It.z*=-1),c.envMapRotation.value.setFromMatrix4(Xf.makeRotationFromEuler(It)),c.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,c.reflectivity.value=a.reflectivity,c.ior.value=a.ior,c.refractionRatio.value=a.refractionRatio),a.lightMap&&(c.lightMap.value=a.lightMap,c.lightMapIntensity.value=a.lightMapIntensity,t(a.lightMap,c.lightMapTransform)),a.aoMap&&(c.aoMap.value=a.aoMap,c.aoMapIntensity.value=a.aoMapIntensity,t(a.aoMap,c.aoMapTransform))}function u(c,a){c.diffuse.value.copy(a.color),c.opacity.value=a.opacity,a.map&&(c.map.value=a.map,t(a.map,c.mapTransform))}function f(c,a){c.dashSize.value=a.dashSize,c.totalSize.value=a.dashSize+a.gapSize,c.scale.value=a.scale}function x(c,a,U,C){c.diffuse.value.copy(a.color),c.opacity.value=a.opacity,c.size.value=a.size*U,c.scale.value=C*.5,a.map&&(c.map.value=a.map,t(a.map,c.uvTransform)),a.alphaMap&&(c.alphaMap.value=a.alphaMap,t(a.alphaMap,c.alphaMapTransform)),a.alphaTest>0&&(c.alphaTest.value=a.alphaTest)}function _(c,a){c.diffuse.value.copy(a.color),c.opacity.value=a.opacity,c.rotation.value=a.rotation,a.map&&(c.map.value=a.map,t(a.map,c.mapTransform)),a.alphaMap&&(c.alphaMap.value=a.alphaMap,t(a.alphaMap,c.alphaMapTransform)),a.alphaTest>0&&(c.alphaTest.value=a.alphaTest)}function S(c,a){c.specular.value.copy(a.specular),c.shininess.value=Math.max(a.shininess,1e-4)}function v(c,a){a.gradientMap&&(c.gradientMap.value=a.gradientMap)}function E(c,a){c.metalness.value=a.metalness,a.metalnessMap&&(c.metalnessMap.value=a.metalnessMap,t(a.metalnessMap,c.metalnessMapTransform)),c.roughness.value=a.roughness,a.roughnessMap&&(c.roughnessMap.value=a.roughnessMap,t(a.roughnessMap,c.roughnessMapTransform)),a.envMap&&(c.envMapIntensity.value=a.envMapIntensity)}function g(c,a,U){c.ior.value=a.ior,a.sheen>0&&(c.sheenColor.value.copy(a.sheenColor).multiplyScalar(a.sheen),c.sheenRoughness.value=a.sheenRoughness,a.sheenColorMap&&(c.sheenColorMap.value=a.sheenColorMap,t(a.sheenColorMap,c.sheenColorMapTransform)),a.sheenRoughnessMap&&(c.sheenRoughnessMap.value=a.sheenRoughnessMap,t(a.sheenRoughnessMap,c.sheenRoughnessMapTransform))),a.clearcoat>0&&(c.clearcoat.value=a.clearcoat,c.clearcoatRoughness.value=a.clearcoatRoughness,a.clearcoatMap&&(c.clearcoatMap.value=a.clearcoatMap,t(a.clearcoatMap,c.clearcoatMapTransform)),a.clearcoatRoughnessMap&&(c.clearcoatRoughnessMap.value=a.clearcoatRoughnessMap,t(a.clearcoatRoughnessMap,c.clearcoatRoughnessMapTransform)),a.clearcoatNormalMap&&(c.clearcoatNormalMap.value=a.clearcoatNormalMap,t(a.clearcoatNormalMap,c.clearcoatNormalMapTransform),c.clearcoatNormalScale.value.copy(a.clearcoatNormalScale),a.side===gt&&c.clearcoatNormalScale.value.negate())),a.dispersion>0&&(c.dispersion.value=a.dispersion),a.iridescence>0&&(c.iridescence.value=a.iridescence,c.iridescenceIOR.value=a.iridescenceIOR,c.iridescenceThicknessMinimum.value=a.iridescenceThicknessRange[0],c.iridescenceThicknessMaximum.value=a.iridescenceThicknessRange[1],a.iridescenceMap&&(c.iridescenceMap.value=a.iridescenceMap,t(a.iridescenceMap,c.iridescenceMapTransform)),a.iridescenceThicknessMap&&(c.iridescenceThicknessMap.value=a.iridescenceThicknessMap,t(a.iridescenceThicknessMap,c.iridescenceThicknessMapTransform))),a.transmission>0&&(c.transmission.value=a.transmission,c.transmissionSamplerMap.value=U.texture,c.transmissionSamplerSize.value.set(U.width,U.height),a.transmissionMap&&(c.transmissionMap.value=a.transmissionMap,t(a.transmissionMap,c.transmissionMapTransform)),c.thickness.value=a.thickness,a.thicknessMap&&(c.thicknessMap.value=a.thicknessMap,t(a.thicknessMap,c.thicknessMapTransform)),c.attenuationDistance.value=a.attenuationDistance,c.attenuationColor.value.copy(a.attenuationColor)),a.anisotropy>0&&(c.anisotropyVector.value.set(a.anisotropy*Math.cos(a.anisotropyRotation),a.anisotropy*Math.sin(a.anisotropyRotation)),a.anisotropyMap&&(c.anisotropyMap.value=a.anisotropyMap,t(a.anisotropyMap,c.anisotropyMapTransform))),c.specularIntensity.value=a.specularIntensity,c.specularColor.value.copy(a.specularColor),a.specularColorMap&&(c.specularColorMap.value=a.specularColorMap,t(a.specularColorMap,c.specularColorMapTransform)),a.specularIntensityMap&&(c.specularIntensityMap.value=a.specularIntensityMap,t(a.specularIntensityMap,c.specularIntensityMapTransform))}function y(c,a){a.matcap&&(c.matcap.value=a.matcap)}function b(c,a){const U=n.get(a).light;c.referencePosition.value.setFromMatrixPosition(U.matrixWorld),c.nearDistance.value=U.shadow.camera.near,c.farDistance.value=U.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Kf(e,n,t,i){let s={},r={},u=[];const f=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function x(U,C){const M=C.program;i.uniformBlockBinding(U,M)}function _(U,C){let M=s[U.id];M===void 0&&(y(U),M=S(U),s[U.id]=M,U.addEventListener("dispose",c));const F=C.program;i.updateUBOMapping(U,F);const D=n.render.frame;r[U.id]!==D&&(E(U),r[U.id]=D)}function S(U){const C=v();U.__bindingPointIndex=C;const M=e.createBuffer(),F=U.__size,D=U.usage;return e.bindBuffer(e.UNIFORM_BUFFER,M),e.bufferData(e.UNIFORM_BUFFER,F,D),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,C,M),M}function v(){for(let U=0;U<f;U++)if(u.indexOf(U)===-1)return u.push(U),U;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function E(U){const C=s[U.id],M=U.uniforms,F=U.__cache;e.bindBuffer(e.UNIFORM_BUFFER,C);for(let D=0,N=M.length;D<N;D++){const k=Array.isArray(M[D])?M[D]:[M[D]];for(let h=0,d=k.length;h<d;h++){const P=k[h];if(g(P,D,h,F)===!0){const B=P.__offset,X=Array.isArray(P.value)?P.value:[P.value];let Y=0;for(let $=0;$<X.length;$++){const W=X[$],ne=b(W);typeof W=="number"||typeof W=="boolean"?(P.__data[0]=W,e.bufferSubData(e.UNIFORM_BUFFER,B+Y,P.__data)):W.isMatrix3?(P.__data[0]=W.elements[0],P.__data[1]=W.elements[1],P.__data[2]=W.elements[2],P.__data[3]=0,P.__data[4]=W.elements[3],P.__data[5]=W.elements[4],P.__data[6]=W.elements[5],P.__data[7]=0,P.__data[8]=W.elements[6],P.__data[9]=W.elements[7],P.__data[10]=W.elements[8],P.__data[11]=0):(W.toArray(P.__data,Y),Y+=ne.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,B,P.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function g(U,C,M,F){const D=U.value,N=C+"_"+M;if(F[N]===void 0)return typeof D=="number"||typeof D=="boolean"?F[N]=D:F[N]=D.clone(),!0;{const k=F[N];if(typeof D=="number"||typeof D=="boolean"){if(k!==D)return F[N]=D,!0}else if(k.equals(D)===!1)return k.copy(D),!0}return!1}function y(U){const C=U.uniforms;let M=0;const F=16;for(let N=0,k=C.length;N<k;N++){const h=Array.isArray(C[N])?C[N]:[C[N]];for(let d=0,P=h.length;d<P;d++){const B=h[d],X=Array.isArray(B.value)?B.value:[B.value];for(let Y=0,$=X.length;Y<$;Y++){const W=X[Y],ne=b(W),H=M%F,ve=H%ne.boundary,Te=H+ve;M+=ve,Te!==0&&F-Te<ne.storage&&(M+=F-Te),B.__data=new Float32Array(ne.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=M,M+=ne.storage}}}const D=M%F;return D>0&&(M+=F-D),U.__size=M,U.__cache={},this}function b(U){const C={boundary:0,storage:0};return typeof U=="number"||typeof U=="boolean"?(C.boundary=4,C.storage=4):U.isVector2?(C.boundary=8,C.storage=8):U.isVector3||U.isColor?(C.boundary=16,C.storage=12):U.isVector4?(C.boundary=16,C.storage=16):U.isMatrix3?(C.boundary=48,C.storage=48):U.isMatrix4?(C.boundary=64,C.storage=64):U.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",U),C}function c(U){const C=U.target;C.removeEventListener("dispose",c);const M=u.indexOf(C.__bindingPointIndex);u.splice(M,1),e.deleteBuffer(s[C.id]),delete s[C.id],delete r[C.id]}function a(){for(const U in s)e.deleteBuffer(s[U]);u=[],s={},r={}}return{bind:x,update:_,dispose:a}}class tu{constructor(n={}){const{canvas:t=Wr(),context:i=null,depth:s=!0,stencil:r=!1,alpha:u=!1,antialias:f=!1,premultipliedAlpha:x=!0,preserveDrawingBuffer:_=!1,powerPreference:S="default",failIfMajorPerformanceCaveat:v=!1,reversedDepthBuffer:E=!1}=n;this.isWebGLRenderer=!0;let g;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=i.getContextAttributes().alpha}else g=u;const y=new Uint32Array(4),b=new Int32Array(4);let c=null,a=null;const U=[],C=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ct,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const M=this;let F=!1;this._outputColorSpace=Xr;let D=0,N=0,k=null,h=-1,d=null;const P=new ut,B=new ut;let X=null;const Y=new ze(0);let $=0,W=t.width,ne=t.height,H=1,ve=null,Te=null;const Le=new ut(0,0,W,ne),Ge=new ut(0,0,W,ne);let tt=!1;const je=new pr;let ke=!1,V=!1;const q=new Jt,ce=new ye,Ce=new ut,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Fe=!1;function st(){return k===null?H:1}let m=i;function qe(l,A){return t.getContext(l,A)}try{const l={alpha:!0,depth:s,stencil:r,antialias:f,premultipliedAlpha:x,preserveDrawingBuffer:_,powerPreference:S,failIfMajorPerformanceCaveat:v};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Yr}`),t.addEventListener("webglcontextlost",te,!1),t.addEventListener("webglcontextrestored",le,!1),t.addEventListener("webglcontextcreationerror",Z,!1),m===null){const A="webgl2";if(m=qe(A,l),m===null)throw qe(A)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(l){throw console.error("THREE.WebGLRenderer: "+l.message),l}let Ue,Re,de,$e,pe,we,ot,nt,p,o,L,G,K,O,ge,ee,he,me,J,oe,Ae,_e,re,De;function T(){Ue=new ic(m),Ue.init(),_e=new Hf(m,Ue),Re=new Zl(m,Ue,n,_e),de=new Bf(m,Ue),Re.reversedDepthBuffer&&E&&de.buffers.depth.setReversed(!0),$e=new oc(m),pe=new Rf,we=new Gf(m,Ue,de,pe,Re,_e,$e),ot=new Jl(M),nt=new nc(M),p=new uo(m),re=new ql(m,p),o=new rc(m,p,$e,re),L=new lc(m,o,p,$e),J=new sc(m,Re,we),ee=new Ql(pe),G=new Af(M,ot,nt,Ue,Re,re,ee),K=new Yf(M,pe),O=new Cf,ge=new If(Ue),me=new Kl(M,ot,nt,de,L,g,x),he=new Ff(M,L,Re),De=new Kf(m,$e,Re,de),oe=new $l(m,Ue,$e),Ae=new ac(m,Ue,$e),$e.programs=G.programs,M.capabilities=Re,M.extensions=Ue,M.properties=pe,M.renderLists=O,M.shadowMap=he,M.state=de,M.info=$e}T();const j=new Wf(M,m);this.xr=j,this.getContext=function(){return m},this.getContextAttributes=function(){return m.getContextAttributes()},this.forceContextLoss=function(){const l=Ue.get("WEBGL_lose_context");l&&l.loseContext()},this.forceContextRestore=function(){const l=Ue.get("WEBGL_lose_context");l&&l.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(l){l!==void 0&&(H=l,this.setSize(W,ne,!1))},this.getSize=function(l){return l.set(W,ne)},this.setSize=function(l,A,w=!0){if(j.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=l,ne=A,t.width=Math.floor(l*H),t.height=Math.floor(A*H),w===!0&&(t.style.width=l+"px",t.style.height=A+"px"),this.setViewport(0,0,l,A)},this.getDrawingBufferSize=function(l){return l.set(W*H,ne*H).floor()},this.setDrawingBufferSize=function(l,A,w){W=l,ne=A,H=w,t.width=Math.floor(l*w),t.height=Math.floor(A*w),this.setViewport(0,0,l,A)},this.getCurrentViewport=function(l){return l.copy(P)},this.getViewport=function(l){return l.copy(Le)},this.setViewport=function(l,A,w,I){l.isVector4?Le.set(l.x,l.y,l.z,l.w):Le.set(l,A,w,I),de.viewport(P.copy(Le).multiplyScalar(H).round())},this.getScissor=function(l){return l.copy(Ge)},this.setScissor=function(l,A,w,I){l.isVector4?Ge.set(l.x,l.y,l.z,l.w):Ge.set(l,A,w,I),de.scissor(B.copy(Ge).multiplyScalar(H).round())},this.getScissorTest=function(){return tt},this.setScissorTest=function(l){de.setScissorTest(tt=l)},this.setOpaqueSort=function(l){ve=l},this.setTransparentSort=function(l){Te=l},this.getClearColor=function(l){return l.copy(me.getClearColor())},this.setClearColor=function(){me.setClearColor(...arguments)},this.getClearAlpha=function(){return me.getClearAlpha()},this.setClearAlpha=function(){me.setClearAlpha(...arguments)},this.clear=function(l=!0,A=!0,w=!0){let I=0;if(l){let R=!1;if(k!==null){const Q=k.texture.format;R=Q===Ar||Q===xr||Q===Tr}if(R){const Q=k.texture.type,ae=Q===Ot||Q===tn||Q===gn||Q===en||Q===vr||Q===gr,fe=me.getClearColor(),se=me.getClearAlpha(),xe=fe.r,be=fe.g,Ee=fe.b;ae?(y[0]=xe,y[1]=be,y[2]=Ee,y[3]=se,m.clearBufferuiv(m.COLOR,0,y)):(b[0]=xe,b[1]=be,b[2]=Ee,b[3]=se,m.clearBufferiv(m.COLOR,0,b))}else I|=m.COLOR_BUFFER_BIT}A&&(I|=m.DEPTH_BUFFER_BIT),w&&(I|=m.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),m.clear(I)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",te,!1),t.removeEventListener("webglcontextrestored",le,!1),t.removeEventListener("webglcontextcreationerror",Z,!1),me.dispose(),O.dispose(),ge.dispose(),pe.dispose(),ot.dispose(),nt.dispose(),L.dispose(),re.dispose(),De.dispose(),G.dispose(),j.dispose(),j.removeEventListener("sessionstart",St),j.removeEventListener("sessionend",jn),Dt.stop()};function te(l){l.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),F=!0}function le(){console.log("THREE.WebGLRenderer: Context Restored."),F=!1;const l=$e.autoReset,A=he.enabled,w=he.autoUpdate,I=he.needsUpdate,R=he.type;T(),$e.autoReset=l,he.enabled=A,he.autoUpdate=w,he.needsUpdate=I,he.type=R}function Z(l){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",l.statusMessage)}function z(l){const A=l.target;A.removeEventListener("dispose",z),ue(A)}function ue(l){Pe(l),pe.remove(l)}function Pe(l){const A=pe.get(l).programs;A!==void 0&&(A.forEach(function(w){G.releaseProgram(w)}),l.isShaderMaterial&&G.releaseShaderCache(l))}this.renderBufferDirect=function(l,A,w,I,R,Q){A===null&&(A=Se);const ae=R.isMesh&&R.matrixWorld.determinant()<0,fe=Br(l,A,w,I,R);de.setMaterial(I,ae);let se=w.index,xe=1;if(I.wireframe===!0){if(se=o.getWireframeAttribute(w),se===void 0)return;xe=2}const be=w.drawRange,Ee=w.attributes.position;let Ne=be.start*xe,Ve=(be.start+be.count)*xe;Q!==null&&(Ne=Math.max(Ne,Q.start*xe),Ve=Math.min(Ve,(Q.start+Q.count)*xe)),se!==null?(Ne=Math.max(Ne,0),Ve=Math.min(Ve,se.count)):Ee!=null&&(Ne=Math.max(Ne,0),Ve=Math.min(Ve,Ee.count));const et=Ve-Ne;if(et<0||et===1/0)return;re.setup(R,I,fe,w,se);let Ye,We=oe;if(se!==null&&(Ye=p.get(se),We=Ae,We.setIndex(Ye)),R.isMesh)I.wireframe===!0?(de.setLineWidth(I.wireframeLinewidth*st()),We.setMode(m.LINES)):We.setMode(m.TRIANGLES);else if(R.isLine){let Me=I.linewidth;Me===void 0&&(Me=1),de.setLineWidth(Me*st()),R.isLineSegments?We.setMode(m.LINES):R.isLineLoop?We.setMode(m.LINE_LOOP):We.setMode(m.LINE_STRIP)}else R.isPoints?We.setMode(m.POINTS):R.isSprite&&We.setMode(m.TRIANGLES);if(R.isBatchedMesh)if(R._multiDrawInstances!==null)Bn("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),We.renderMultiDrawInstances(R._multiDrawStarts,R._multiDrawCounts,R._multiDrawCount,R._multiDrawInstances);else if(Ue.get("WEBGL_multi_draw"))We.renderMultiDraw(R._multiDrawStarts,R._multiDrawCounts,R._multiDrawCount);else{const Me=R._multiDrawStarts,Qe=R._multiDrawCounts,Oe=R._multiDrawCount,dt=se?p.get(se).bytesPerElement:1,Bt=pe.get(I).currentProgram.getUniforms();for(let pt=0;pt<Oe;pt++)Bt.setValue(m,"_gl_DrawID",pt),We.render(Me[pt]/dt,Qe[pt])}else if(R.isInstancedMesh)We.renderInstances(Ne,et,R.count);else if(w.isInstancedBufferGeometry){const Me=w._maxInstanceCount!==void 0?w._maxInstanceCount:1/0,Qe=Math.min(w.instanceCount,Me);We.renderInstances(Ne,et,Qe)}else We.render(Ne,et)};function Xe(l,A,w){l.transparent===!0&&l.side===At&&l.forceSinglePass===!1?(l.side=gt,l.needsUpdate=!0,sn(l,A,w),l.side=jt,l.needsUpdate=!0,sn(l,A,w),l.side=At):sn(l,A,w)}this.compile=function(l,A,w=null){w===null&&(w=l),a=ge.get(w),a.init(A),C.push(a),w.traverseVisible(function(R){R.isLight&&R.layers.test(A.layers)&&(a.pushLight(R),R.castShadow&&a.pushShadow(R))}),l!==w&&l.traverseVisible(function(R){R.isLight&&R.layers.test(A.layers)&&(a.pushLight(R),R.castShadow&&a.pushShadow(R))}),a.setupLights();const I=new Set;return l.traverse(function(R){if(!(R.isMesh||R.isPoints||R.isLine||R.isSprite))return;const Q=R.material;if(Q)if(Array.isArray(Q))for(let ae=0;ae<Q.length;ae++){const fe=Q[ae];Xe(fe,w,R),I.add(fe)}else Xe(Q,w,R),I.add(Q)}),a=C.pop(),I},this.compileAsync=function(l,A,w=null){const I=this.compile(l,A,w);return new Promise(R=>{function Q(){if(I.forEach(function(ae){pe.get(ae).currentProgram.isReady()&&I.delete(ae)}),I.size===0){R(l);return}setTimeout(Q,10)}Ue.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let He=null;function Tt(l){He&&He(l)}function St(){Dt.stop()}function jn(){Dt.start()}const Dt=new Lr;Dt.setAnimationLoop(Tt),typeof self<"u"&&Dt.setContext(self),this.setAnimationLoop=function(l){He=l,j.setAnimationLoop(l),l===null?Dt.stop():Dt.start()},j.addEventListener("sessionstart",St),j.addEventListener("sessionend",jn),this.render=function(l,A){if(A!==void 0&&A.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(F===!0)return;if(l.matrixWorldAutoUpdate===!0&&l.updateMatrixWorld(),A.parent===null&&A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),j.enabled===!0&&j.isPresenting===!0&&(j.cameraAutoUpdate===!0&&j.updateCamera(A),A=j.getCamera()),l.isScene===!0&&l.onBeforeRender(M,l,A,k),a=ge.get(l,C.length),a.init(A),C.push(a),q.multiplyMatrices(A.projectionMatrix,A.matrixWorldInverse),je.setFromProjectionMatrix(q,ai,A.reversedDepth),V=this.localClippingEnabled,ke=ee.init(this.clippingPlanes,V),c=O.get(l,U.length),c.init(),U.push(c),j.enabled===!0&&j.isPresenting===!0){const Q=M.xr.getDepthSensingMesh();Q!==null&&An(Q,A,-1/0,M.sortObjects)}An(l,A,0,M.sortObjects),c.finish(),M.sortObjects===!0&&c.sort(ve,Te),Fe=j.enabled===!1||j.isPresenting===!1||j.hasDepthSensing()===!1,Fe&&me.addToRenderList(c,l),this.info.render.frame++,ke===!0&&ee.beginShadows();const w=a.state.shadowsArray;he.render(w,l,A),ke===!0&&ee.endShadows(),this.info.autoReset===!0&&this.info.reset();const I=c.opaque,R=c.transmissive;if(a.setupLights(),A.isArrayCamera){const Q=A.cameras;if(R.length>0)for(let ae=0,fe=Q.length;ae<fe;ae++){const se=Q[ae];ti(I,R,l,se)}Fe&&me.render(l);for(let ae=0,fe=Q.length;ae<fe;ae++){const se=Q[ae];ei(c,l,se,se.viewport)}}else R.length>0&&ti(I,R,l,A),Fe&&me.render(l),ei(c,l,A);k!==null&&N===0&&(we.updateMultisampleRenderTarget(k),we.updateRenderTargetMipmap(k)),l.isScene===!0&&l.onAfterRender(M,l,A),re.resetDefaultState(),h=-1,d=null,C.pop(),C.length>0?(a=C[C.length-1],ke===!0&&ee.setGlobalState(M.clippingPlanes,a.state.camera)):a=null,U.pop(),U.length>0?c=U[U.length-1]:c=null};function An(l,A,w,I){if(l.visible===!1)return;if(l.layers.test(A.layers)){if(l.isGroup)w=l.renderOrder;else if(l.isLOD)l.autoUpdate===!0&&l.update(A);else if(l.isLight)a.pushLight(l),l.castShadow&&a.pushShadow(l);else if(l.isSprite){if(!l.frustumCulled||je.intersectsSprite(l)){I&&Ce.setFromMatrixPosition(l.matrixWorld).applyMatrix4(q);const ae=L.update(l),fe=l.material;fe.visible&&c.push(l,ae,fe,w,Ce.z,null)}}else if((l.isMesh||l.isLine||l.isPoints)&&(!l.frustumCulled||je.intersectsObject(l))){const ae=L.update(l),fe=l.material;if(I&&(l.boundingSphere!==void 0?(l.boundingSphere===null&&l.computeBoundingSphere(),Ce.copy(l.boundingSphere.center)):(ae.boundingSphere===null&&ae.computeBoundingSphere(),Ce.copy(ae.boundingSphere.center)),Ce.applyMatrix4(l.matrixWorld).applyMatrix4(q)),Array.isArray(fe)){const se=ae.groups;for(let xe=0,be=se.length;xe<be;xe++){const Ee=se[xe],Ne=fe[Ee.materialIndex];Ne&&Ne.visible&&c.push(l,ae,Ne,w,Ce.z,Ee)}}else fe.visible&&c.push(l,ae,fe,w,Ce.z,null)}}const Q=l.children;for(let ae=0,fe=Q.length;ae<fe;ae++)An(Q[ae],A,w,I)}function ei(l,A,w,I){const R=l.opaque,Q=l.transmissive,ae=l.transparent;a.setupLightsView(w),ke===!0&&ee.setGlobalState(M.clippingPlanes,w),I&&de.viewport(P.copy(I)),R.length>0&&on(R,A,w),Q.length>0&&on(Q,A,w),ae.length>0&&on(ae,A,w),de.buffers.depth.setTest(!0),de.buffers.depth.setMask(!0),de.buffers.color.setMask(!0),de.setPolygonOffset(!1)}function ti(l,A,w,I){if((w.isScene===!0?w.overrideMaterial:null)!==null)return;a.state.transmissionRenderTarget[I.id]===void 0&&(a.state.transmissionRenderTarget[I.id]=new Mt(1,1,{generateMipmaps:!0,type:Ue.has("EXT_color_buffer_half_float")||Ue.has("EXT_color_buffer_float")?Pt:Ot,minFilter:qt,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:it.workingColorSpace}));const Q=a.state.transmissionRenderTarget[I.id],ae=I.viewport||P;Q.setSize(ae.z*M.transmissionResolutionScale,ae.w*M.transmissionResolutionScale);const fe=M.getRenderTarget(),se=M.getActiveCubeFace(),xe=M.getActiveMipmapLevel();M.setRenderTarget(Q),M.getClearColor(Y),$=M.getClearAlpha(),$<1&&M.setClearColor(16777215,.5),M.clear(),Fe&&me.render(w);const be=M.toneMapping;M.toneMapping=Ct;const Ee=I.viewport;if(I.viewport!==void 0&&(I.viewport=void 0),a.setupLightsView(I),ke===!0&&ee.setGlobalState(M.clippingPlanes,I),on(l,w,I),we.updateMultisampleRenderTarget(Q),we.updateRenderTargetMipmap(Q),Ue.has("WEBGL_multisampled_render_to_texture")===!1){let Ne=!1;for(let Ve=0,et=A.length;Ve<et;Ve++){const Ye=A[Ve],We=Ye.object,Me=Ye.geometry,Qe=Ye.material,Oe=Ye.group;if(Qe.side===At&&We.layers.test(I.layers)){const dt=Qe.side;Qe.side=gt,Qe.needsUpdate=!0,ni(We,w,I,Me,Qe,Oe),Qe.side=dt,Qe.needsUpdate=!0,Ne=!0}}Ne===!0&&(we.updateMultisampleRenderTarget(Q),we.updateRenderTargetMipmap(Q))}M.setRenderTarget(fe,se,xe),M.setClearColor(Y,$),Ee!==void 0&&(I.viewport=Ee),M.toneMapping=be}function on(l,A,w){const I=A.isScene===!0?A.overrideMaterial:null;for(let R=0,Q=l.length;R<Q;R++){const ae=l[R],fe=ae.object,se=ae.geometry,xe=ae.group;let be=ae.material;be.allowOverride===!0&&I!==null&&(be=I),fe.layers.test(w.layers)&&ni(fe,A,w,se,be,xe)}}function ni(l,A,w,I,R,Q){l.onBeforeRender(M,A,w,I,R,Q),l.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,l.matrixWorld),l.normalMatrix.getNormalMatrix(l.modelViewMatrix),R.onBeforeRender(M,A,w,I,l,Q),R.transparent===!0&&R.side===At&&R.forceSinglePass===!1?(R.side=gt,R.needsUpdate=!0,M.renderBufferDirect(w,A,I,R,l,Q),R.side=jt,R.needsUpdate=!0,M.renderBufferDirect(w,A,I,R,l,Q),R.side=At):M.renderBufferDirect(w,A,I,R,l,Q),l.onAfterRender(M,A,w,I,R,Q)}function sn(l,A,w){A.isScene!==!0&&(A=Se);const I=pe.get(l),R=a.state.lights,Q=a.state.shadowsArray,ae=R.state.version,fe=G.getParameters(l,R.state,Q,A,w),se=G.getProgramCacheKey(fe);let xe=I.programs;I.environment=l.isMeshStandardMaterial?A.environment:null,I.fog=A.fog,I.envMap=(l.isMeshStandardMaterial?nt:ot).get(l.envMap||I.environment),I.envMapRotation=I.environment!==null&&l.envMap===null?A.environmentRotation:l.envMapRotation,xe===void 0&&(l.addEventListener("dispose",z),xe=new Map,I.programs=xe);let be=xe.get(se);if(be!==void 0){if(I.currentProgram===be&&I.lightsStateVersion===ae)return ri(l,fe),be}else fe.uniforms=G.getUniforms(l),l.onBeforeCompile(fe,M),be=G.acquireProgram(fe,se),xe.set(se,be),I.uniforms=fe.uniforms;const Ee=I.uniforms;return(!l.isShaderMaterial&&!l.isRawShaderMaterial||l.clipping===!0)&&(Ee.clippingPlanes=ee.uniform),ri(l,fe),I.needsLights=Hr(l),I.lightsStateVersion=ae,I.needsLights&&(Ee.ambientLightColor.value=R.state.ambient,Ee.lightProbe.value=R.state.probe,Ee.directionalLights.value=R.state.directional,Ee.directionalLightShadows.value=R.state.directionalShadow,Ee.spotLights.value=R.state.spot,Ee.spotLightShadows.value=R.state.spotShadow,Ee.rectAreaLights.value=R.state.rectArea,Ee.ltc_1.value=R.state.rectAreaLTC1,Ee.ltc_2.value=R.state.rectAreaLTC2,Ee.pointLights.value=R.state.point,Ee.pointLightShadows.value=R.state.pointShadow,Ee.hemisphereLights.value=R.state.hemi,Ee.directionalShadowMap.value=R.state.directionalShadowMap,Ee.directionalShadowMatrix.value=R.state.directionalShadowMatrix,Ee.spotShadowMap.value=R.state.spotShadowMap,Ee.spotLightMatrix.value=R.state.spotLightMatrix,Ee.spotLightMap.value=R.state.spotLightMap,Ee.pointShadowMap.value=R.state.pointShadowMap,Ee.pointShadowMatrix.value=R.state.pointShadowMatrix),I.currentProgram=be,I.uniformsList=null,be}function ii(l){if(l.uniformsList===null){const A=l.currentProgram.getUniforms();l.uniformsList=hn.seqWithValue(A.seq,l.uniforms)}return l.uniformsList}function ri(l,A){const w=pe.get(l);w.outputColorSpace=A.outputColorSpace,w.batching=A.batching,w.batchingColor=A.batchingColor,w.instancing=A.instancing,w.instancingColor=A.instancingColor,w.instancingMorph=A.instancingMorph,w.skinning=A.skinning,w.morphTargets=A.morphTargets,w.morphNormals=A.morphNormals,w.morphColors=A.morphColors,w.morphTargetsCount=A.morphTargetsCount,w.numClippingPlanes=A.numClippingPlanes,w.numIntersection=A.numClipIntersection,w.vertexAlphas=A.vertexAlphas,w.vertexTangents=A.vertexTangents,w.toneMapping=A.toneMapping}function Br(l,A,w,I,R){A.isScene!==!0&&(A=Se),we.resetTextureUnits();const Q=A.fog,ae=I.isMeshStandardMaterial?A.environment:null,fe=k===null?M.outputColorSpace:k.isXRRenderTarget===!0?k.texture.colorSpace:En,se=(I.isMeshStandardMaterial?nt:ot).get(I.envMap||ae),xe=I.vertexColors===!0&&!!w.attributes.color&&w.attributes.color.itemSize===4,be=!!w.attributes.tangent&&(!!I.normalMap||I.anisotropy>0),Ee=!!w.morphAttributes.position,Ne=!!w.morphAttributes.normal,Ve=!!w.morphAttributes.color;let et=Ct;I.toneMapped&&(k===null||k.isXRRenderTarget===!0)&&(et=M.toneMapping);const Ye=w.morphAttributes.position||w.morphAttributes.normal||w.morphAttributes.color,We=Ye!==void 0?Ye.length:0,Me=pe.get(I),Qe=a.state.lights;if(ke===!0&&(V===!0||l!==d)){const lt=l===d&&I.id===h;ee.setState(I,l,lt)}let Oe=!1;I.version===Me.__version?(Me.needsLights&&Me.lightsStateVersion!==Qe.state.version||Me.outputColorSpace!==fe||R.isBatchedMesh&&Me.batching===!1||!R.isBatchedMesh&&Me.batching===!0||R.isBatchedMesh&&Me.batchingColor===!0&&R.colorTexture===null||R.isBatchedMesh&&Me.batchingColor===!1&&R.colorTexture!==null||R.isInstancedMesh&&Me.instancing===!1||!R.isInstancedMesh&&Me.instancing===!0||R.isSkinnedMesh&&Me.skinning===!1||!R.isSkinnedMesh&&Me.skinning===!0||R.isInstancedMesh&&Me.instancingColor===!0&&R.instanceColor===null||R.isInstancedMesh&&Me.instancingColor===!1&&R.instanceColor!==null||R.isInstancedMesh&&Me.instancingMorph===!0&&R.morphTexture===null||R.isInstancedMesh&&Me.instancingMorph===!1&&R.morphTexture!==null||Me.envMap!==se||I.fog===!0&&Me.fog!==Q||Me.numClippingPlanes!==void 0&&(Me.numClippingPlanes!==ee.numPlanes||Me.numIntersection!==ee.numIntersection)||Me.vertexAlphas!==xe||Me.vertexTangents!==be||Me.morphTargets!==Ee||Me.morphNormals!==Ne||Me.morphColors!==Ve||Me.toneMapping!==et||Me.morphTargetsCount!==We)&&(Oe=!0):(Oe=!0,Me.__version=I.version);let dt=Me.currentProgram;Oe===!0&&(dt=sn(I,A,R));let Bt=!1,pt=!1,Xt=!1;const Je=dt.getUniforms(),mt=Me.uniforms;if(de.useProgram(dt.program)&&(Bt=!0,pt=!0,Xt=!0),I.id!==h&&(h=I.id,pt=!0),Bt||d!==l){de.buffers.depth.getReversed()&&l.reversedDepth!==!0&&(l._reversedDepth=!0,l.updateProjectionMatrix()),Je.setValue(m,"projectionMatrix",l.projectionMatrix),Je.setValue(m,"viewMatrix",l.matrixWorldInverse);const ct=Je.map.cameraPosition;ct!==void 0&&ct.setValue(m,ce.setFromMatrixPosition(l.matrixWorld)),Re.logarithmicDepthBuffer&&Je.setValue(m,"logDepthBufFC",2/(Math.log(l.far+1)/Math.LN2)),(I.isMeshPhongMaterial||I.isMeshToonMaterial||I.isMeshLambertMaterial||I.isMeshBasicMaterial||I.isMeshStandardMaterial||I.isShaderMaterial)&&Je.setValue(m,"isOrthographic",l.isOrthographicCamera===!0),d!==l&&(d=l,pt=!0,Xt=!0)}if(R.isSkinnedMesh){Je.setOptional(m,R,"bindMatrix"),Je.setOptional(m,R,"bindMatrixInverse");const lt=R.skeleton;lt&&(lt.boneTexture===null&&lt.computeBoneTexture(),Je.setValue(m,"boneTexture",lt.boneTexture,we))}R.isBatchedMesh&&(Je.setOptional(m,R,"batchingTexture"),Je.setValue(m,"batchingTexture",R._matricesTexture,we),Je.setOptional(m,R,"batchingIdTexture"),Je.setValue(m,"batchingIdTexture",R._indirectTexture,we),Je.setOptional(m,R,"batchingColorTexture"),R._colorsTexture!==null&&Je.setValue(m,"batchingColorTexture",R._colorsTexture,we));const _t=w.morphAttributes;if((_t.position!==void 0||_t.normal!==void 0||_t.color!==void 0)&&J.update(R,w,dt),(pt||Me.receiveShadow!==R.receiveShadow)&&(Me.receiveShadow=R.receiveShadow,Je.setValue(m,"receiveShadow",R.receiveShadow)),I.isMeshGouraudMaterial&&I.envMap!==null&&(mt.envMap.value=se,mt.flipEnvMap.value=se.isCubeTexture&&se.isRenderTargetTexture===!1?-1:1),I.isMeshStandardMaterial&&I.envMap===null&&A.environment!==null&&(mt.envMapIntensity.value=A.environmentIntensity),pt&&(Je.setValue(m,"toneMappingExposure",M.toneMappingExposure),Me.needsLights&&Gr(mt,Xt),Q&&I.fog===!0&&K.refreshFogUniforms(mt,Q),K.refreshMaterialUniforms(mt,I,H,ne,a.state.transmissionRenderTarget[l.id]),hn.upload(m,ii(Me),mt,we)),I.isShaderMaterial&&I.uniformsNeedUpdate===!0&&(hn.upload(m,ii(Me),mt,we),I.uniformsNeedUpdate=!1),I.isSpriteMaterial&&Je.setValue(m,"center",R.center),Je.setValue(m,"modelViewMatrix",R.modelViewMatrix),Je.setValue(m,"normalMatrix",R.normalMatrix),Je.setValue(m,"modelMatrix",R.matrixWorld),I.isShaderMaterial||I.isRawShaderMaterial){const lt=I.uniformsGroups;for(let ct=0,Rn=lt.length;ct<Rn;ct++){const Lt=lt[ct];De.update(Lt,dt),De.bind(Lt,dt)}}return dt}function Gr(l,A){l.ambientLightColor.needsUpdate=A,l.lightProbe.needsUpdate=A,l.directionalLights.needsUpdate=A,l.directionalLightShadows.needsUpdate=A,l.pointLights.needsUpdate=A,l.pointLightShadows.needsUpdate=A,l.spotLights.needsUpdate=A,l.spotLightShadows.needsUpdate=A,l.rectAreaLights.needsUpdate=A,l.hemisphereLights.needsUpdate=A}function Hr(l){return l.isMeshLambertMaterial||l.isMeshToonMaterial||l.isMeshPhongMaterial||l.isMeshStandardMaterial||l.isShadowMaterial||l.isShaderMaterial&&l.lights===!0}this.getActiveCubeFace=function(){return D},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return k},this.setRenderTargetTextures=function(l,A,w){const I=pe.get(l);I.__autoAllocateDepthBuffer=l.resolveDepthBuffer===!1,I.__autoAllocateDepthBuffer===!1&&(I.__useRenderToTexture=!1),pe.get(l.texture).__webglTexture=A,pe.get(l.depthTexture).__webglTexture=I.__autoAllocateDepthBuffer?void 0:w,I.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(l,A){const w=pe.get(l);w.__webglFramebuffer=A,w.__useDefaultFramebuffer=A===void 0};const Vr=m.createFramebuffer();this.setRenderTarget=function(l,A=0,w=0){k=l,D=A,N=w;let I=!0,R=null,Q=!1,ae=!1;if(l){const se=pe.get(l);if(se.__useDefaultFramebuffer!==void 0)de.bindFramebuffer(m.FRAMEBUFFER,null),I=!1;else if(se.__webglFramebuffer===void 0)we.setupRenderTarget(l);else if(se.__hasExternalTextures)we.rebindTextures(l,pe.get(l.texture).__webglTexture,pe.get(l.depthTexture).__webglTexture);else if(l.depthBuffer){const Ee=l.depthTexture;if(se.__boundDepthTexture!==Ee){if(Ee!==null&&pe.has(Ee)&&(l.width!==Ee.image.width||l.height!==Ee.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");we.setupDepthRenderbuffer(l)}}const xe=l.texture;(xe.isData3DTexture||xe.isDataArrayTexture||xe.isCompressedArrayTexture)&&(ae=!0);const be=pe.get(l).__webglFramebuffer;l.isWebGLCubeRenderTarget?(Array.isArray(be[A])?R=be[A][w]:R=be[A],Q=!0):l.samples>0&&we.useMultisampledRTT(l)===!1?R=pe.get(l).__webglMultisampledFramebuffer:Array.isArray(be)?R=be[w]:R=be,P.copy(l.viewport),B.copy(l.scissor),X=l.scissorTest}else P.copy(Le).multiplyScalar(H).floor(),B.copy(Ge).multiplyScalar(H).floor(),X=tt;if(w!==0&&(R=Vr),de.bindFramebuffer(m.FRAMEBUFFER,R)&&I&&de.drawBuffers(l,R),de.viewport(P),de.scissor(B),de.setScissorTest(X),Q){const se=pe.get(l.texture);m.framebufferTexture2D(m.FRAMEBUFFER,m.COLOR_ATTACHMENT0,m.TEXTURE_CUBE_MAP_POSITIVE_X+A,se.__webglTexture,w)}else if(ae){const se=A;for(let xe=0;xe<l.textures.length;xe++){const be=pe.get(l.textures[xe]);m.framebufferTextureLayer(m.FRAMEBUFFER,m.COLOR_ATTACHMENT0+xe,be.__webglTexture,w,se)}}else if(l!==null&&w!==0){const se=pe.get(l.texture);m.framebufferTexture2D(m.FRAMEBUFFER,m.COLOR_ATTACHMENT0,m.TEXTURE_2D,se.__webglTexture,w)}h=-1},this.readRenderTargetPixels=function(l,A,w,I,R,Q,ae,fe=0){if(!(l&&l.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let se=pe.get(l).__webglFramebuffer;if(l.isWebGLCubeRenderTarget&&ae!==void 0&&(se=se[ae]),se){de.bindFramebuffer(m.FRAMEBUFFER,se);try{const xe=l.textures[fe],be=xe.format,Ee=xe.type;if(!Re.textureFormatReadable(be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Re.textureTypeReadable(Ee)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}A>=0&&A<=l.width-I&&w>=0&&w<=l.height-R&&(l.textures.length>1&&m.readBuffer(m.COLOR_ATTACHMENT0+fe),m.readPixels(A,w,I,R,_e.convert(be),_e.convert(Ee),Q))}finally{const xe=k!==null?pe.get(k).__webglFramebuffer:null;de.bindFramebuffer(m.FRAMEBUFFER,xe)}}},this.readRenderTargetPixelsAsync=async function(l,A,w,I,R,Q,ae,fe=0){if(!(l&&l.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let se=pe.get(l).__webglFramebuffer;if(l.isWebGLCubeRenderTarget&&ae!==void 0&&(se=se[ae]),se)if(A>=0&&A<=l.width-I&&w>=0&&w<=l.height-R){de.bindFramebuffer(m.FRAMEBUFFER,se);const xe=l.textures[fe],be=xe.format,Ee=xe.type;if(!Re.textureFormatReadable(be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Re.textureTypeReadable(Ee))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const Ne=m.createBuffer();m.bindBuffer(m.PIXEL_PACK_BUFFER,Ne),m.bufferData(m.PIXEL_PACK_BUFFER,Q.byteLength,m.STREAM_READ),l.textures.length>1&&m.readBuffer(m.COLOR_ATTACHMENT0+fe),m.readPixels(A,w,I,R,_e.convert(be),_e.convert(Ee),0);const Ve=k!==null?pe.get(k).__webglFramebuffer:null;de.bindFramebuffer(m.FRAMEBUFFER,Ve);const et=m.fenceSync(m.SYNC_GPU_COMMANDS_COMPLETE,0);return m.flush(),await Kr(m,et,4),m.bindBuffer(m.PIXEL_PACK_BUFFER,Ne),m.getBufferSubData(m.PIXEL_PACK_BUFFER,0,Q),m.deleteBuffer(Ne),m.deleteSync(et),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(l,A=null,w=0){const I=Math.pow(2,-w),R=Math.floor(l.image.width*I),Q=Math.floor(l.image.height*I),ae=A!==null?A.x:0,fe=A!==null?A.y:0;we.setTexture2D(l,0),m.copyTexSubImage2D(m.TEXTURE_2D,w,0,0,ae,fe,R,Q),de.unbindTexture()};const zr=m.createFramebuffer(),kr=m.createFramebuffer();this.copyTextureToTexture=function(l,A,w=null,I=null,R=0,Q=null){Q===null&&(R!==0?(Bn("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=R,R=0):Q=0);let ae,fe,se,xe,be,Ee,Ne,Ve,et;const Ye=l.isCompressedTexture?l.mipmaps[Q]:l.image;if(w!==null)ae=w.max.x-w.min.x,fe=w.max.y-w.min.y,se=w.isBox3?w.max.z-w.min.z:1,xe=w.min.x,be=w.min.y,Ee=w.isBox3?w.min.z:0;else{const _t=Math.pow(2,-R);ae=Math.floor(Ye.width*_t),fe=Math.floor(Ye.height*_t),l.isDataArrayTexture?se=Ye.depth:l.isData3DTexture?se=Math.floor(Ye.depth*_t):se=1,xe=0,be=0,Ee=0}I!==null?(Ne=I.x,Ve=I.y,et=I.z):(Ne=0,Ve=0,et=0);const We=_e.convert(A.format),Me=_e.convert(A.type);let Qe;A.isData3DTexture?(we.setTexture3D(A,0),Qe=m.TEXTURE_3D):A.isDataArrayTexture||A.isCompressedArrayTexture?(we.setTexture2DArray(A,0),Qe=m.TEXTURE_2D_ARRAY):(we.setTexture2D(A,0),Qe=m.TEXTURE_2D),m.pixelStorei(m.UNPACK_FLIP_Y_WEBGL,A.flipY),m.pixelStorei(m.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),m.pixelStorei(m.UNPACK_ALIGNMENT,A.unpackAlignment);const Oe=m.getParameter(m.UNPACK_ROW_LENGTH),dt=m.getParameter(m.UNPACK_IMAGE_HEIGHT),Bt=m.getParameter(m.UNPACK_SKIP_PIXELS),pt=m.getParameter(m.UNPACK_SKIP_ROWS),Xt=m.getParameter(m.UNPACK_SKIP_IMAGES);m.pixelStorei(m.UNPACK_ROW_LENGTH,Ye.width),m.pixelStorei(m.UNPACK_IMAGE_HEIGHT,Ye.height),m.pixelStorei(m.UNPACK_SKIP_PIXELS,xe),m.pixelStorei(m.UNPACK_SKIP_ROWS,be),m.pixelStorei(m.UNPACK_SKIP_IMAGES,Ee);const Je=l.isDataArrayTexture||l.isData3DTexture,mt=A.isDataArrayTexture||A.isData3DTexture;if(l.isDepthTexture){const _t=pe.get(l),lt=pe.get(A),ct=pe.get(_t.__renderTarget),Rn=pe.get(lt.__renderTarget);de.bindFramebuffer(m.READ_FRAMEBUFFER,ct.__webglFramebuffer),de.bindFramebuffer(m.DRAW_FRAMEBUFFER,Rn.__webglFramebuffer);for(let Lt=0;Lt<se;Lt++)Je&&(m.framebufferTextureLayer(m.READ_FRAMEBUFFER,m.COLOR_ATTACHMENT0,pe.get(l).__webglTexture,R,Ee+Lt),m.framebufferTextureLayer(m.DRAW_FRAMEBUFFER,m.COLOR_ATTACHMENT0,pe.get(A).__webglTexture,Q,et+Lt)),m.blitFramebuffer(xe,be,ae,fe,Ne,Ve,ae,fe,m.DEPTH_BUFFER_BIT,m.NEAREST);de.bindFramebuffer(m.READ_FRAMEBUFFER,null),de.bindFramebuffer(m.DRAW_FRAMEBUFFER,null)}else if(R!==0||l.isRenderTargetTexture||pe.has(l)){const _t=pe.get(l),lt=pe.get(A);de.bindFramebuffer(m.READ_FRAMEBUFFER,zr),de.bindFramebuffer(m.DRAW_FRAMEBUFFER,kr);for(let ct=0;ct<se;ct++)Je?m.framebufferTextureLayer(m.READ_FRAMEBUFFER,m.COLOR_ATTACHMENT0,_t.__webglTexture,R,Ee+ct):m.framebufferTexture2D(m.READ_FRAMEBUFFER,m.COLOR_ATTACHMENT0,m.TEXTURE_2D,_t.__webglTexture,R),mt?m.framebufferTextureLayer(m.DRAW_FRAMEBUFFER,m.COLOR_ATTACHMENT0,lt.__webglTexture,Q,et+ct):m.framebufferTexture2D(m.DRAW_FRAMEBUFFER,m.COLOR_ATTACHMENT0,m.TEXTURE_2D,lt.__webglTexture,Q),R!==0?m.blitFramebuffer(xe,be,ae,fe,Ne,Ve,ae,fe,m.COLOR_BUFFER_BIT,m.NEAREST):mt?m.copyTexSubImage3D(Qe,Q,Ne,Ve,et+ct,xe,be,ae,fe):m.copyTexSubImage2D(Qe,Q,Ne,Ve,xe,be,ae,fe);de.bindFramebuffer(m.READ_FRAMEBUFFER,null),de.bindFramebuffer(m.DRAW_FRAMEBUFFER,null)}else mt?l.isDataTexture||l.isData3DTexture?m.texSubImage3D(Qe,Q,Ne,Ve,et,ae,fe,se,We,Me,Ye.data):A.isCompressedArrayTexture?m.compressedTexSubImage3D(Qe,Q,Ne,Ve,et,ae,fe,se,We,Ye.data):m.texSubImage3D(Qe,Q,Ne,Ve,et,ae,fe,se,We,Me,Ye):l.isDataTexture?m.texSubImage2D(m.TEXTURE_2D,Q,Ne,Ve,ae,fe,We,Me,Ye.data):l.isCompressedTexture?m.compressedTexSubImage2D(m.TEXTURE_2D,Q,Ne,Ve,Ye.width,Ye.height,We,Ye.data):m.texSubImage2D(m.TEXTURE_2D,Q,Ne,Ve,ae,fe,We,Me,Ye);m.pixelStorei(m.UNPACK_ROW_LENGTH,Oe),m.pixelStorei(m.UNPACK_IMAGE_HEIGHT,dt),m.pixelStorei(m.UNPACK_SKIP_PIXELS,Bt),m.pixelStorei(m.UNPACK_SKIP_ROWS,pt),m.pixelStorei(m.UNPACK_SKIP_IMAGES,Xt),Q===0&&A.generateMipmaps&&m.generateMipmap(Qe),de.unbindTexture()},this.initRenderTarget=function(l){pe.get(l).__webglFramebuffer===void 0&&we.setupRenderTarget(l)},this.initTexture=function(l){l.isCubeTexture?we.setTextureCube(l,0):l.isData3DTexture?we.setTexture3D(l,0):l.isDataArrayTexture||l.isCompressedArrayTexture?we.setTexture2DArray(l,0):we.setTexture2D(l,0),de.unbindTexture()},this.resetState=function(){D=0,N=0,k=null,de.reset(),re.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(n){this._outputColorSpace=n;const t=this.getContext();t.drawingBufferColorSpace=it._getDrawingBufferColorSpace(n),t.unpackColorSpace=it._getUnpackColorSpace()}}function nu(e,n=!1){const t=e[0].index!==null,i=new Set(Object.keys(e[0].attributes)),s=new Set(Object.keys(e[0].morphAttributes)),r={},u={},f=e[0].morphTargetsRelative,x=new Mn;let _=0;for(let S=0;S<e.length;++S){const v=e[S];let E=0;if(t!==(v.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+S+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const g in v.attributes){if(!i.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+S+'. All geometries must have compatible attributes; make sure "'+g+'" attribute exists among all geometries, or in none of them.'),null;r[g]===void 0&&(r[g]=[]),r[g].push(v.attributes[g]),E++}if(E!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+S+". Make sure all geometries have the same number of attributes."),null;if(f!==v.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+S+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const g in v.morphAttributes){if(!s.has(g))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+S+".  .morphAttributes must be consistent throughout all geometries."),null;u[g]===void 0&&(u[g]=[]),u[g].push(v.morphAttributes[g])}if(n){let g;if(t)g=v.index.count;else if(v.attributes.position!==void 0)g=v.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+S+". The geometry must have either an index or a position attribute"),null;x.addGroup(_,g,S),_+=g}}if(t){let S=0;const v=[];for(let E=0;E<e.length;++E){const g=e[E].index;for(let y=0;y<g.count;++y)v.push(g.getX(y)+S);S+=e[E].attributes.position.count}x.setIndex(v)}for(const S in r){const v=ur(r[S]);if(!v)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+S+" attribute."),null;x.setAttribute(S,v)}for(const S in u){const v=u[S][0].length;if(v===0)break;x.morphAttributes=x.morphAttributes||{},x.morphAttributes[S]=[];for(let E=0;E<v;++E){const g=[];for(let b=0;b<u[S].length;++b)g.push(u[S][b][E]);const y=ur(g);if(!y)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+S+" morphAttribute."),null;x.morphAttributes[S].push(y)}}return x}function ur(e){let n,t,i,s=-1,r=0;for(let _=0;_<e.length;++_){const S=e[_];if(n===void 0&&(n=S.array.constructor),n!==S.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=S.itemSize),t!==S.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=S.normalized),i!==S.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=S.gpuType),s!==S.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=S.count*t}const u=new n(r),f=new Qt(u,t,i);let x=0;for(let _=0;_<e.length;++_){const S=e[_];if(S.isInterleavedBufferAttribute){const v=x/t;for(let E=0,g=S.count;E<g;E++)for(let y=0;y<t;y++){const b=S.getComponent(E,y);f.setComponent(E+v,y,b)}}else u.set(S.array,x);x+=S.count*t}return s!==void 0&&(f.gpuType=s),f}class an{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const qf=new Ur(-1,1,1,-1,0,1);class $f extends Mn{constructor(){super(),this.setAttribute("position",new Hi([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Hi([0,2,0,0,2,0],2))}}const Zf=new $f;class Fr{constructor(n){this._mesh=new bt(Zf,n)}dispose(){this._mesh.geometry.dispose()}render(n){n.render(this._mesh,qf)}get material(){return this._mesh.material}set material(n){this._mesh.material=n}}const Kt=new ye;function vt(e,n,t,i,s,r){const u=2*Math.PI*s/4,f=Math.max(r-2*s,0),x=Math.PI/4;Kt.copy(n),Kt[i]=0,Kt.normalize();const _=.5*u/(u+f),S=1-Kt.angleTo(e)/x;return Math.sign(Kt[t])===1?S*_:f/(u+f)+_+_*(1-S)}class Or extends Qn{constructor(n=1,t=1,i=1,s=2,r=.1){const u=s*2+1;if(r=Math.min(n/2,t/2,i/2,r),super(1,1,1,u,u,u),this.type="RoundedBoxGeometry",this.parameters={width:n,height:t,depth:i,segments:s,radius:r},u===1)return;const f=this.toNonIndexed();this.index=null,this.attributes.position=f.attributes.position,this.attributes.normal=f.attributes.normal,this.attributes.uv=f.attributes.uv;const x=new ye,_=new ye,S=new ye(n,t,i).divideScalar(2).subScalar(r),v=this.attributes.position.array,E=this.attributes.normal.array,g=this.attributes.uv.array,y=v.length/6,b=new ye,c=.5/u;for(let a=0,U=0;a<v.length;a+=3,U+=2)switch(x.fromArray(v,a),_.copy(x),_.x-=Math.sign(_.x)*c,_.y-=Math.sign(_.y)*c,_.z-=Math.sign(_.z)*c,_.normalize(),v[a+0]=S.x*Math.sign(x.x)+_.x*r,v[a+1]=S.y*Math.sign(x.y)+_.y*r,v[a+2]=S.z*Math.sign(x.z)+_.z*r,E[a+0]=_.x,E[a+1]=_.y,E[a+2]=_.z,Math.floor(a/y)){case 0:b.set(1,0,0),g[U+0]=vt(b,_,"z","y",r,i),g[U+1]=1-vt(b,_,"y","z",r,t);break;case 1:b.set(-1,0,0),g[U+0]=1-vt(b,_,"z","y",r,i),g[U+1]=1-vt(b,_,"y","z",r,t);break;case 2:b.set(0,1,0),g[U+0]=1-vt(b,_,"x","z",r,n),g[U+1]=vt(b,_,"z","x",r,i);break;case 3:b.set(0,-1,0),g[U+0]=1-vt(b,_,"x","z",r,n),g[U+1]=1-vt(b,_,"z","x",r,i);break;case 4:b.set(0,0,1),g[U+0]=1-vt(b,_,"x","y",r,n),g[U+1]=1-vt(b,_,"y","x",r,t);break;case 5:b.set(0,0,-1),g[U+0]=vt(b,_,"x","y",r,n),g[U+1]=1-vt(b,_,"y","x",r,t);break}}static fromJSON(n){return new Or(n.width,n.height,n.depth,n.segments,n.radius)}}const mn={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Qf extends an{constructor(n,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,n instanceof ht?(this.uniforms=n.uniforms,this.material=n):n&&(this.uniforms=Sn.clone(n.uniforms),this.material=new ht({name:n.name!==void 0?n.name:"unspecified",defines:Object.assign({},n.defines),uniforms:this.uniforms,vertexShader:n.vertexShader,fragmentShader:n.fragmentShader})),this._fsQuad=new Fr(this.material)}render(n,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(n.setRenderTarget(null),this._fsQuad.render(n)):(n.setRenderTarget(t),this.clear&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),this._fsQuad.render(n))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class dr extends an{constructor(n,t){super(),this.scene=n,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(n,t,i){const s=n.getContext(),r=n.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let u,f;this.inverse?(u=0,f=1):(u=1,f=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,u,4294967295),r.buffers.stencil.setClear(f),r.buffers.stencil.setLocked(!0),n.setRenderTarget(i),this.clear&&n.clear(),n.render(this.scene,this.camera),n.setRenderTarget(t),this.clear&&n.clear(),n.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}}class Jf extends an{constructor(){super(),this.needsSwap=!1}render(n){n.state.buffers.stencil.setLocked(!1),n.state.buffers.stencil.setTest(!1)}}class iu{constructor(n,t){if(this.renderer=n,this._pixelRatio=n.getPixelRatio(),t===void 0){const i=n.getSize(new Ze);this._width=i.width,this._height=i.height,t=new Mt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Pt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Qf(mn),this.copyPass.material.blending=Ut,this.clock=new fo}swapBuffers(){const n=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=n}addPass(n){this.passes.push(n),n.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(n,t){this.passes.splice(t,0,n),n.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(n){const t=this.passes.indexOf(n);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(n){for(let t=n+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(n){n===void 0&&(n=this.clock.getDelta());const t=this.renderer.getRenderTarget();let i=!1;for(let s=0,r=this.passes.length;s<r;s++){const u=this.passes[s];if(u.enabled!==!1){if(u.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),u.render(this.renderer,this.writeBuffer,this.readBuffer,n,i),u.needsSwap){if(i){const f=this.renderer.getContext(),x=this.renderer.state.buffers.stencil;x.setFunc(f.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,n),x.setFunc(f.EQUAL,1,4294967295)}this.swapBuffers()}dr!==void 0&&(u instanceof dr?i=!0:u instanceof Jf&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(n){if(n===void 0){const t=this.renderer.getSize(new Ze);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,n=this.renderTarget1.clone(),n.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=n,this.renderTarget2=n.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(n,t){this._width=n,this._height=t;const i=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(i,s),this.renderTarget2.setSize(i,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,s)}setPixelRatio(n){this._pixelRatio=n,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class ru extends an{constructor(n,t,i=null,s=null,r=null){super(),this.scene=n,this.camera=t,this.overrideMaterial=i,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new ze}render(n,t,i){const s=n.autoClear;n.autoClear=!1;let r,u;this.overrideMaterial!==null&&(u=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(n.getClearColor(this._oldClearColor),n.setClearColor(this.clearColor,n.getClearAlpha())),this.clearAlpha!==null&&(r=n.getClearAlpha(),n.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&n.clearDepth(),n.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),n.render(this.scene,this.camera),this.clearColor!==null&&n.setClearColor(this._oldClearColor),this.clearAlpha!==null&&n.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=u),n.autoClear=s}}const jf={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ze(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class rn extends an{constructor(n,t=1,i,s){super(),this.strength=t,this.radius=i,this.threshold=s,this.resolution=n!==void 0?new Ze(n.x,n.y):new Ze(256,256),this.clearColor=new ze(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),u=Math.round(this.resolution.y/2);this.renderTargetBright=new Mt(r,u,{type:Pt}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let S=0;S<this.nMips;S++){const v=new Mt(r,u,{type:Pt});v.texture.name="UnrealBloomPass.h"+S,v.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(v);const E=new Mt(r,u,{type:Pt});E.texture.name="UnrealBloomPass.v"+S,E.texture.generateMipmaps=!1,this.renderTargetsVertical.push(E),r=Math.round(r/2),u=Math.round(u/2)}const f=jf;this.highPassUniforms=Sn.clone(f.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new ht({uniforms:this.highPassUniforms,vertexShader:f.vertexShader,fragmentShader:f.fragmentShader}),this.separableBlurMaterials=[];const x=[3,5,7,9,11];r=Math.round(this.resolution.x/2),u=Math.round(this.resolution.y/2);for(let S=0;S<this.nMips;S++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(x[S])),this.separableBlurMaterials[S].uniforms.invSize.value=new Ze(1/r,1/u),r=Math.round(r/2),u=Math.round(u/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const _=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=_,this.bloomTintColors=[new ye(1,1,1),new ye(1,1,1),new ye(1,1,1),new ye(1,1,1),new ye(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Sn.clone(mn.uniforms),this.blendMaterial=new ht({uniforms:this.copyUniforms,vertexShader:mn.vertexShader,fragmentShader:mn.fragmentShader,blending:Yn,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ze,this._oldClearAlpha=1,this._basic=new Dr,this._fsQuad=new Fr(null)}dispose(){for(let n=0;n<this.renderTargetsHorizontal.length;n++)this.renderTargetsHorizontal[n].dispose();for(let n=0;n<this.renderTargetsVertical.length;n++)this.renderTargetsVertical[n].dispose();this.renderTargetBright.dispose();for(let n=0;n<this.separableBlurMaterials.length;n++)this.separableBlurMaterials[n].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(n,t){let i=Math.round(n/2),s=Math.round(t/2);this.renderTargetBright.setSize(i,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(i,s),this.renderTargetsVertical[r].setSize(i,s),this.separableBlurMaterials[r].uniforms.invSize.value=new Ze(1/i,1/s),i=Math.round(i/2),s=Math.round(s/2)}render(n,t,i,s,r){n.getClearColor(this._oldClearColor),this._oldClearAlpha=n.getClearAlpha();const u=n.autoClear;n.autoClear=!1,n.setClearColor(this.clearColor,0),r&&n.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,n.setRenderTarget(null),n.clear(),this._fsQuad.render(n)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,n.setRenderTarget(this.renderTargetBright),n.clear(),this._fsQuad.render(n);let f=this.renderTargetBright;for(let x=0;x<this.nMips;x++)this._fsQuad.material=this.separableBlurMaterials[x],this.separableBlurMaterials[x].uniforms.colorTexture.value=f.texture,this.separableBlurMaterials[x].uniforms.direction.value=rn.BlurDirectionX,n.setRenderTarget(this.renderTargetsHorizontal[x]),n.clear(),this._fsQuad.render(n),this.separableBlurMaterials[x].uniforms.colorTexture.value=this.renderTargetsHorizontal[x].texture,this.separableBlurMaterials[x].uniforms.direction.value=rn.BlurDirectionY,n.setRenderTarget(this.renderTargetsVertical[x]),n.clear(),this._fsQuad.render(n),f=this.renderTargetsVertical[x];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,n.setRenderTarget(this.renderTargetsHorizontal[0]),n.clear(),this._fsQuad.render(n),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&n.state.buffers.stencil.setTest(!0),this.renderToScreen?(n.setRenderTarget(null),this._fsQuad.render(n)):(n.setRenderTarget(i),this._fsQuad.render(n)),n.setClearColor(this._oldClearColor,this._oldClearAlpha),n.autoClear=u}_getSeparableBlurMaterial(n){const t=[];for(let i=0;i<n;i++)t.push(.39894*Math.exp(-.5*i*i/(n*n))/n);return new ht({defines:{KERNEL_RADIUS:n},uniforms:{colorTexture:{value:null},invSize:{value:new Ze(.5,.5)},direction:{value:new Ze(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}_getCompositeMaterial(n){return new ht({defines:{NUM_MIPS:n},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}rn.BlurDirectionX=new Ze(1,0);rn.BlurDirectionY=new Ze(0,1);export{iu as E,Fr as F,Or as R,Qf as S,rn as U,tu as W,ru as a,nu as m};
