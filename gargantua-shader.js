// gargantua-shader.js — Real-time 3D Geodesic Raymarched Gargantua + ACES Bloom Composer
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/**
 * Builds the Three.js WebGL renderer, raymarched 3D Gargantua scene,
 * outward warp streak lines, and ACES filmic bloom composer.
 * @param {HTMLCanvasElement} canvas Target WebGL canvas element.
 * @param {boolean} [isRewind=false] Starts uniforms at horizon-plunge state when rewinding.
 * @returns {object} Renderer handles, shader uniforms, and streak buffers.
 */
export function createGargantuaRenderer(canvas, isRewind = false) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const bhScene = new THREE.Scene();
  const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const bhUniforms = {
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uScroll: { value: isRewind ? 1.0 : 0 },
    uSpinBoost: { value: 1.0 },
    uFov: { value: 0.96 },
    uShake: { value: new THREE.Vector2(0, 0) },
    uOpacity: { value: 1.0 },
    uFlash: { value: 0.0 }
  };

  const vertexShader = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`;
  const fragmentShader = `
    precision highp float;
    uniform float uTime, uScroll, uSpinBoost, uFov, uOpacity, uFlash;
    uniform vec2 uRes, uShake;

    float hash31(vec3 p){
      p = fract(p * 0.1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }

    float noise3(vec3 x){
      vec3 i = floor(x);
      vec3 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(
          mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x),
          f.y
        ),
        mix(
          mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x),
          f.y
        ),
        f.z
      );
    }

    float fbm(vec3 p){
      float v = 0.0, a = 0.52;
      for(int i = 0; i < 4; i++){
        v += a * noise3(p);
        p = p * 2.07 + vec3(13.1, 7.7, 5.3);
        a *= 0.5;
      }
      return v;
    }

    // Starfield preserved identically
    vec3 starfield(vec3 dir){
      float a = uTime * 0.022;
      float c = cos(a), s = sin(a);
      dir = vec3(dir.x * c - dir.y * s, dir.x * s + dir.y * c, dir.z);
      vec3 col = vec3(0.0);
      for(int l = 0; l < 3; l++){
        float sc = l == 0 ? 95.0 : l == 1 ? 185.0 : 310.0;
        vec3 p = dir * sc, id = floor(p), f = fract(p) - 0.5;
        float n = hash31(id);
        if(n > 0.968){
          float b = smoothstep(0.26, 0.0, length(f)) * ((n - 0.968) * 31.0);
          vec3 tint = mix(vec3(1.0, 0.97, 0.92), vec3(0.98, 0.82, 0.56), fract(n * 43.17));
          col += tint * b * (l == 0 ? 1.25 : l == 1 ? 0.75 : 0.45);
        }
      }
      return col;
    }

    // Evaluates volumetric swirling Keplerian plasma + embers at a point near y=0
    void sampleAccretion(vec3 p, vec3 vel, float wt, bool isMidCross, inout vec3 accum, inout float tr){
      float r = length(vec2(p.x, p.z));
      if(r <= 1.32 || r >= 9.6) return;

      float innerEdge = smoothstep(1.32, 1.56, r);
      float outerEdge = 1.0 - smoothstep(4.2, 9.6, r);
      float rm = innerEdge * outerEdge;
      if(rm <= 0.001) return;

      float ang = atan(p.z, p.x);
      float logR = log(max(1.02, r));
      float om = (2.75 / pow(r, 0.82)) * uSpinBoost;
      float swl = ang + uTime * om - logR * 5.6;
      float swlSlow = ang + uTime * (om * 0.55) - logR * 9.2;

      // Domain-warped 3D turbulent filaments (organic billowing gas, zero artificial hard stripes)
      vec3 wCoord = vec3(logR * 2.8, cos(swl) * 2.1, sin(swl) * 2.1) + vec3(0.0, uTime * 0.14, -uTime * 0.12);
      float w1 = fbm(wCoord);
      vec3 fCoord = vec3(logR * 5.4 + w1 * 1.45, cos(swl + w1 * 1.85) * 3.1, sin(swl + w1 * 1.85) * 3.1) + vec3(0.0, uTime * 0.20, -uTime * 0.17);
      float n1 = fbm(fCoord);
      float n2 = noise3(fCoord * 2.5 + vec3(4.2, -1.7, 2.9));

      // Fine sheared orbital plasma streams wrapped tightly around the core
      float stream = smoothstep(0.18, 0.86, n1 * 0.62 + n2 * 0.38);
      float fineFil = smoothstep(0.24, 0.82, noise3(vec3(logR * 12.5 + n1 * 1.9, cos(swlSlow) * 2.4, sin(swlSlow) * 2.4)));
      // Volumetric cool dark dust channels creating smoky 3D silhouette clouds
      float dustN = noise3(vec3(logR * 4.1 + w1 * 0.9, cos(swlSlow) * 3.2, sin(swlSlow) * 3.2) + vec3(0.0, p.y * 4.5, 0.0));
      float dust = 1.0 - 0.68 * smoothstep(0.38, 0.78, dustN);

      // Orbiting hot plasma embers drifting inside mid-outer cloud skirts
      float emberMask = smoothstep(2.2, 4.2, r) * (1.0 - smoothstep(6.2, 9.2, r));
      float embers = pow(max(0.0, noise3(vec3(logR * 16.0, cos(ang + uTime * om * 1.15) * 18.0, sin(ang + uTime * om * 1.15) * 18.0))), 13.0) * 4.2 * emberMask;

      float den = (pow(stream, 1.28) * (0.48 + 0.68 * fineFil) * dust + embers * 0.45);
      if(isMidCross) den *= 0.85;

      // Relativistic Doppler beaming aligned to prograde flow (left limb approaches camera and glows bright cream-white)
      vec3 tanDir = normalize(vec3(p.z, 0.0, -p.x));
      float dop = dot(tanDir, -vel);
      float beam = mix(0.62, 1.72, clamp(0.5 + 0.5 * dop, 0.0, 1.0));

      float radialHeat = 1.0 - smoothstep(1.36, 7.2, r);
      float innerRimBoost = exp(-pow((r - 1.56) / 0.38, 2.0)) * 0.35;
      float heat = clamp(radialHeat * 0.56 + innerRimBoost + stream * 0.28 + fineFil * 0.14 + dop * 0.16, 0.0, 1.0);

      vec3 col = mix(vec3(0.08, 0.02, 0.005), vec3(0.56, 0.21, 0.055), smoothstep(0.02, 0.30, heat));
      col = mix(col, vec3(0.95, 0.60, 0.24), smoothstep(0.28, 0.62, heat));
      col = mix(col, vec3(1.0, 0.90, 0.72), smoothstep(0.58, 0.84, heat));
      col = mix(col, vec3(1.0, 0.98, 0.94), smoothstep(0.82, 1.0, heat));
      col += vec3(1.0, 0.86, 0.58) * embers;

      float al = den * rm * wt;
      float absorb = al * (1.28 - heat * 0.46);
      accum += tr * col * al * beam * 1.62;
      tr *= exp(-absorb);
    }

    void main(){
      if(uOpacity <= 0.001){ gl_FragColor = vec4(0.0117, 0.0117, 0.0196, 1.0); return; }
      vec2 screenUv = gl_FragCoord.xy / uRes;
      float scaleRes = min(uRes.x, uRes.y);
      vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / scaleRes + uShake;

      float app = clamp(uScroll / 0.72, 0.0, 1.0);
      // Pull camera back on portrait phones so accretion disk wings sit cleanly inside mobile edges
      float portrait = clamp((uRes.y / max(1.0, uRes.x) - 1.0) * 0.75, 0.0, 1.0);
      float zStart = 14.5 + portrait * 7.2;
      float yStart = 1.85 + portrait * 0.85;
      // Camera fly-in along the tilted equatorial accretion plane
      vec3 ro = vec3(
        mix(0.0, -0.42, pow(app, 1.3)),
        mix(yStart, 0.14, app),
        mix(zStart, 1.44, pow(app, 1.22))
      );
      vec3 fw = normalize(-ro);
      vec3 upBase = vec3(0.0, 1.0, 0.0);
      vec3 rt0 = normalize(cross(fw, upBase));
      vec3 up0 = cross(rt0, fw);

      // Cinematic diagonal roll matching Gargantua tilt (~10.5 deg -> ~14 deg during plunge)
      float rollAng = -(0.18 + app * 0.06) + sin(uTime * 0.18) * 0.012;
      float cr = cos(rollAng), sr = sin(rollAng);
      vec3 rt = rt0 * cr + up0 * sr;
      vec3 up = up0 * cr - rt0 * sr;

      vec3 rd = normalize(fw * uFov + rt * uv.x + up * uv.y);
      vec3 pos = ro, vel = rd, prevPos = ro;
      vec3 accum = vec3(0.0);
      float tr = 1.0, minR = 100.0, totalBend = 0.0;
      bool sw = false;

      for(int i = 0; i < 88; i++){
        float r = length(pos);
        minR = min(minR, r);
        if(r < 1.005){ sw = true; break; }
        if(r > 26.0 && dot(pos, vel) > 0.0) break;

        float dt = clamp(r * 0.062, 0.026, 0.36);
        vec3 prevVel = vel;
        prevPos = pos;

        // 2nd-order midpoint geodesic integration + gentle Kerr frame drag swirl
        vec3 midPos = pos + vel * (dt * 0.5);
        float mr = max(0.4, length(midPos));
        vec3 mhv = cross(midPos, vel);
        float mh2 = dot(mhv, mhv);
        vec3 spinDrag = cross(vec3(0.0, 1.0, 0.0), midPos) * (0.045 / pow(mr, 3.0));
        vel = normalize(vel + ((-1.52 * mh2 * midPos / pow(mr, 5.0)) + spinDrag) * dt);
        pos += vel * dt;

        totalBend += acos(clamp(dot(prevVel, vel), -1.0, 1.0));

        // 1) Volumetric smoky disk envelope
        float thick = 0.055 + 0.25 * smoothstep(1.6, 8.8, r);
        float effThick = max(thick, abs(vel.y) * dt * 0.45);
        if(abs(pos.y) < effThick * 2.8 && r > 1.32 && r < 9.6){
          float vm = exp(-pow(pos.y / effThick, 2.0));
          sampleAccretion(pos, vel, vm * dt * 2.45, false, accum, tr);
        }

        // 2) Exact interpolated midplane crossing catches razor-thin lensed upper/lower Einstein arches
        if((prevPos.y * pos.y < 0.0 || (pos.y == 0.0 && prevPos.y != 0.0)) && i > 0){
          float tCross = clamp(abs(prevPos.y) / max(1e-5, abs(prevPos.y - pos.y)), 0.0, 1.0);
          vec3 crossPos = mix(prevPos, pos, tCross);
          float rc = length(crossPos);
          if(rc > 1.34 && rc < 9.2){
            float crossWt = clamp(abs(vel.y) * 0.24, 0.06, 0.24);
            sampleAccretion(crossPos, vel, crossWt, true, accum, tr);
          }
        }

        if(tr < 0.015) break;
      }

      // Multi-order relativistic photon sphere + stacked Einstein arches (tracked by both minR & cumulative bend)
      float ringEnv = sw ? 0.0 : 1.0;
      float prSharp = exp(-pow(max(0.0, (minR - 1.46) / 0.16), 2.0)) * smoothstep(1.5, 2.8, totalBend) * ringEnv;
      float prEdge = smoothstep(1.78, 1.15, minR) * ringEnv;
      float pr = max(prSharp * 1.15, prEdge * 0.85);

      // Soft warm golden photon corona + faint delicate outer secondary lensed ghost arcs
      float corona = exp(-pow((minR - 1.72) / 0.48, 2.0)) * 0.28 * smoothstep(1.1, 2.2, totalBend) * ringEnv;
      float arcFade = 1.0 - smoothstep(0.45, 0.88, app);
      float outerArc1 = exp(-pow((minR - 2.95) / 0.036, 2.0)) * 0.22 * arcFade * ringEnv;
      float outerArc2 = exp(-pow((minR - 3.55) / 0.032, 2.0)) * 0.11 * arcFade * ringEnv;

      // Subtle directional relativistic boost along left/approaching limb + increasing light surge on approach
      float uvLen = max(1e-4, length(uv));
      float cosRim = (uv.x * 0.9838 - uv.y * 0.1790) / uvLen;
      float rimDop = mix(0.78, 1.38, 0.5 - 0.5 * cosRim);
      float lightSurge = 1.0 + pow(app, 1.35) * 0.72;

      vec3 ringCol = (vec3(1.0, 0.97, 0.92) * pr * 1.72 + vec3(0.97, 0.72, 0.36) * corona * 1.15) * rimDop * lightSurge
                   + vec3(1.0, 0.92, 0.78) * (outerArc1 + outerArc2);
      accum = accum * (1.0 + pow(app, 1.4) * 0.38) + ringCol * tr;

      if(!sw) accum += starfield(normalize(vel)) * tr;

      // Cockpit vignette intensifying during final horizon plunge
      float vig = 1.0 - dot(screenUv - 0.5, screenUv - 0.5) * (0.28 + app * 0.85);
      accum *= clamp(vig, 0.24, 1.0);

      gl_FragColor = vec4(mix(vec3(0.0117, 0.0117, 0.0196), accum + vec3(1.0, 0.95, 0.84) * uFlash * 2.8, uOpacity), 1.0);
    }
  `;

  bhScene.add(new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ uniforms: bhUniforms, vertexShader, fragmentShader, depthWrite: false, depthTest: false })
  ));

  const voidScene = new THREE.Scene();
  const voidCam = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  voidCam.position.z = 12;
  const STREAK_COUNT = 160;
  const streakPos = new Float32Array(STREAK_COUNT * 6);
  const streakData = Array.from({ length: STREAK_COUNT }, () => ({
    a: Math.random() * Math.PI * 2,
    rad: 1.6 + Math.random() * 9.5,
    z: -Math.random() * 32,
    speed: 6 + Math.random() * 14
  }));
  const streakGeo = new THREE.BufferGeometry();
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
  const streakMat = new THREE.LineBasicMaterial({ color: 0xE6E2D8, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending });
  voidScene.add(new THREE.LineSegments(streakGeo, streakMat));

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(bhScene, orthoCam));
  const vp = new RenderPass(voidScene, voidCam);
  vp.clear = false;
  composer.addPass(vp);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.44, 0.58, 0.74);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  return {
    renderer,
    bhUniforms,
    bloomPass,
    streakGeo,
    streakMat,
    streakData,
    STREAK_COUNT,
    voidCam,
    composer
  };
}
