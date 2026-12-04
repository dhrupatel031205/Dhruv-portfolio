import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Sparkles } from '@react-three/drei'
import { useRef, useMemo, useEffect } from 'react'
import * as THREE from 'three'

/* ─────────────────────────────────────────────
   TRACK CURVE  — wider oval, gentler corners
───────────────────────────────────────────── */
function buildTrackCurve() {
  const pts = [
    new THREE.Vector3(-10, 0,  0),
    new THREE.Vector3(-9,  0, -4),
    new THREE.Vector3(-6,  0, -6.5),
    new THREE.Vector3(-2,  0, -7.5),
    new THREE.Vector3( 2,  0, -7.5),
    new THREE.Vector3( 6,  0, -6.5),
    new THREE.Vector3( 9,  0, -4),
    new THREE.Vector3(10,  0,  0),
    new THREE.Vector3( 9,  0,  4),
    new THREE.Vector3( 6,  0,  6.5),
    new THREE.Vector3( 2,  0,  7.5),
    new THREE.Vector3(-2,  0,  7.5),
    new THREE.Vector3(-6,  0,  6.5),
    new THREE.Vector3(-9,  0,  4),
  ]
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.4)
}

export const TRACK_CURVE = buildTrackCurve()
export const CP_T = [0.0, 0.25, 0.5, 0.75]

/* ─────────────────────────────────────────────
   ROAD STRIP GEOMETRY
───────────────────────────────────────────── */
function makeStrip(curve: THREE.CatmullRomCurve3, halfW: number, y: number, segs = 320) {
  const pts = curve.getPoints(segs)
  const pos: number[] = [], idx: number[] = [], uv: number[] = []
  let len = 0
  const lens = [0]
  for (let i = 1; i < pts.length; i++) { len += pts[i].distanceTo(pts[i-1]); lens.push(len) }
  for (let i = 0; i <= pts.length; i++) {
    const c = pts[i % pts.length]
    const n = pts[(i+1) % pts.length]
    const t = new THREE.Vector3().subVectors(n, c).normalize()
    const r = new THREE.Vector3(-t.z, 0, t.x)
    const u = lens[i % pts.length] / len
    pos.push(c.x - r.x*halfW, y, c.z - r.z*halfW, c.x + r.x*halfW, y, c.z + r.z*halfW)
    uv.push(0, u*12, 1, u*12)
    if (i < pts.length) { const b=i*2; idx.push(b,b+1,b+2,b+1,b+3,b+2) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx); g.computeVertexNormals()
  return g
}

/* ─────────────────────────────────────────────
   TRACK
───────────────────────────────────────────── */
function Track() {
  const g = useMemo(() => ({
    run:   makeStrip(TRACK_CURVE, 2.0, 0.02),   // asphalt
    kerb:  makeStrip(TRACK_CURVE, 2.35, 0.01),  // thin kerb
    base:  makeStrip(TRACK_CURVE, 2.6,  0.00),  // gravel trap
    dash:  makeStrip(TRACK_CURVE, 0.04, 0.035), // centre line
    left:  makeStrip(TRACK_CURVE, 1.7,  0.03),  // left lane mark
    right: makeStrip(TRACK_CURVE, 1.7,  0.03),  // right lane mark (same geo, offset via material)
  }), [])

  return (
    <group>
      <mesh geometry={g.base} receiveShadow>
        <meshStandardMaterial color="#5a4e38" roughness={1} />
      </mesh>
      <mesh geometry={g.kerb} receiveShadow>
        <meshStandardMaterial color="#c01808" roughness={0.9} />
      </mesh>
      <mesh geometry={g.run} receiveShadow>
        <meshStandardMaterial color="#1c2230" roughness={0.85} metalness={0.08} />
      </mesh>
      <mesh geometry={g.dash}>
        <meshStandardMaterial color="#c8c090" roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ─────────────────────────────────────────────
   GROUND + INFIELD
───────────────────────────────────────────── */
function Ground() {
  const infieldShape = useMemo(() => {
    const s = new THREE.Shape()
    const pts = TRACK_CURVE.getPoints(100).map(p => new THREE.Vector2(p.x * 0.82, p.z * 0.82))
    s.setFromPoints(pts)
    return s
  }, [])
  return (
    <>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.02,0]} receiveShadow>
        <planeGeometry args={[140,100]} />
        <meshStandardMaterial color="#0c1810" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]} receiveShadow>
        <shapeGeometry args={[infieldShape]} />
        <meshStandardMaterial color="#111e14" roughness={1} />
      </mesh>
    </>
  )
}

/* ─────────────────────────────────────────────
   BARRIERS  — thin tyre-wall style
───────────────────────────────────────────── */
function Barriers() {
  const pts = useMemo(() => TRACK_CURVE.getPoints(160).map(p =>
    new THREE.Vector3(p.x * 1.32, 0, p.z * 1.32)
  ), [])
  return (
    <group>
      {pts.map((p, i) => {
        if (i % 3 !== 0) return null
        return (
          <mesh key={i} position={[p.x, 0.15, p.z]} castShadow>
            <boxGeometry args={[0.22, 0.3, 0.22]} />
            <meshStandardMaterial color={Math.floor(i/3)%2===0 ? '#b01808' : '#d8d0c0'} roughness={0.88} />
          </mesh>
        )
      })}
    </group>
  )
}

/* ─────────────────────────────────────────────
   TREES  — varied, smaller, not obstructing
───────────────────────────────────────────── */
const TREE_SEED = [
  {x:-14,z:-2,s:0.55},{x:-13,z:-5,s:0.7},{x:-11,z:-8,s:0.5},
  {x:-7, z:-10,s:0.65},{x:-3,z:-11,s:0.6},{x:1,z:-11,s:0.72},
  {x:5,  z:-10,s:0.58},{x:9, z:-8, s:0.68},{x:12,z:-5,s:0.55},
  {x:13, z:-2, s:0.62},{x:14,z:2,  s:0.6}, {x:13,z:5, s:0.7},
  {x:11, z:8,  s:0.55},{x:7, z:10, s:0.65},{x:3, z:11,s:0.6},
  {x:-1, z:11, s:0.72},{x:-5,z:10, s:0.58},{x:-9,z:8, s:0.68},
  {x:-12,z:5,  s:0.55},{x:-13,z:2, s:0.62},
  // second ring, sparser
  {x:-17,z:0,  s:0.45},{x:-15,z:-9,s:0.5},{x:-8,z:-13,s:0.48},
  {x:0,  z:-14,s:0.52},{x:8,  z:-13,s:0.46},{x:15,z:-9,s:0.5},
  {x:17, z:0,  s:0.45},{x:15, z:9, s:0.5},{x:8, z:13, s:0.48},
  {x:0,  z:14, s:0.52},{x:-8, z:13,s:0.46},{x:-15,z:9,s:0.5},
]

function Tree({ x, z, s }: { x:number; z:number; s:number }) {
  const h = s * 1.2
  const cr = s * 0.55
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h*0.4, 0]} castShadow>
        <cylinderGeometry args={[0.07*s, 0.13*s, h*0.8, 5]} />
        <meshStandardMaterial color="#2e1a0a" roughness={0.95} />
      </mesh>
      <mesh position={[0, h*0.9, 0]} castShadow>
        <sphereGeometry args={[cr, 6, 5]} />
        <meshStandardMaterial color="#1a3e1e" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, h*1.25, 0]} castShadow>
        <sphereGeometry args={[cr*0.65, 5, 4]} />
        <meshStandardMaterial color="#204826" roughness={1} flatShading />
      </mesh>
    </group>
  )
}

function Trees() {
  return (
    <group>
      {TREE_SEED.map((t,i) => <Tree key={i} {...t} />)}
    </group>
  )
}

/* ─────────────────────────────────────────────
   GRANDSTAND
───────────────────────────────────────────── */
function Grandstand() {
  return (
    <group position={[0, 0, -11]}>
      {[0,1,2,3].map(i => (
        <mesh key={i} position={[0, 0.28+i*0.36, -i*0.32]} castShadow receiveShadow>
          <boxGeometry args={[8, 0.2, 1.3-i*0.07]} />
          <meshStandardMaterial color="#1a2a38" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 1.82, -1.1]}>
        <boxGeometry args={[8.4, 0.1, 0.55]} />
        <meshStandardMaterial color="#902818" roughness={0.5} />
      </mesh>
      {[-3,-1.5,0,1.5,3].map(x => (
        <mesh key={x} position={[x, 0.85, -0.95]} castShadow>
          <boxGeometry args={[0.08, 1.7, 0.08]} />
          <meshStandardMaterial color="#283848" roughness={0.8} />
        </mesh>
      ))}
      {Array.from({length:32},(_,i) => (
        <mesh key={i} position={[-3.5+(i%16)*0.48, 0.52+Math.floor(i/16)*0.36, -0.25-Math.floor(i/16)*0.32]}>
          <sphereGeometry args={[0.08,4,3]} />
          <meshStandardMaterial color={['#d04020','#2860b0','#d0b020','#28a040'][i%4]} />
        </mesh>
      ))}
    </group>
  )
}

/* ─────────────────────────────────────────────
   PIT BUILDING
───────────────────────────────────────────── */
function PitBuilding() {
  return (
    <group position={[-2, 0, 9.5]}>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 1.8, 1.8]} />
        <meshStandardMaterial color="#111c28" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.92, 0]}>
        <boxGeometry args={[3.7, 0.12, 2.0]} />
        <meshStandardMaterial color="#902818" roughness={0.55} />
      </mesh>
      {[-1,0,1].map(x => (
        <mesh key={x} position={[x, 1.05, 0.92]}>
          <boxGeometry args={[0.55, 0.42, 0.06]} />
          <meshStandardMaterial color="#1e5868" roughness={0.1} metalness={0.75} emissive="#082028" emissiveIntensity={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 1.58, 0.93]}>
        <boxGeometry args={[1.3, 0.28, 0.06]} />
        <meshStandardMaterial color="#030a0e" emissive="#00d4c8" emissiveIntensity={0.22} roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ─────────────────────────────────────────────
   LAMP POSTS  — proper motorsport circuit lights

   Structure per light:
     • Tapered main pole  (cylinder, 8-sided)
     • Base collar        (short wide cylinder)
     • Curved arm         (TubeGeometry along a
       QuadraticBezierCurve3 so it arcs inward
       over the track)
     • Arm-to-housing bracket (thin cylinder)
     • LED housing shell  (CylinderGeometry,
       flat-top, angled downward)
     • Diffuser lens      (slightly larger disc
       on the underside, emissive warm-white)
     • SpotLight aimed straight down from the
       lamp head — creates a visible pool on
       the asphalt
───────────────────────────────────────────── */

// Shared geometries — built once, reused for every post
const _poleGeo    = new THREE.CylinderGeometry(0.04, 0.09, 3.6, 8)
const _collarGeo  = new THREE.CylinderGeometry(0.13, 0.15, 0.18, 8)
const _bracketGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.28, 6)
const _housingGeo = new THREE.CylinderGeometry(0.22, 0.18, 0.14, 12, 1, false)
const _diffuserGeo= new THREE.CylinderGeometry(0.20, 0.20, 0.025, 12)

// Shared materials
const _metalMat = new THREE.MeshStandardMaterial({
  color: '#1e2830', roughness: 0.55, metalness: 0.75,
})
const _housingMat = new THREE.MeshStandardMaterial({
  color: '#2a3840', roughness: 0.4, metalness: 0.8,
})
const _diffuserMat = new THREE.MeshStandardMaterial({
  color: '#fff8e8',
  emissive: '#ffe8a0',
  emissiveIntensity: 1.4,
  roughness: 0.15,
  metalness: 0.0,
})

// Build the curved arm TubeGeometry for a given inward direction
function makeArmGeo(inwardDir: THREE.Vector3): THREE.TubeGeometry {
  // Bezier: starts at pole top, curves inward and slightly down
  const start  = new THREE.Vector3(0, 0, 0)
  const ctrl   = new THREE.Vector3(
    inwardDir.x * 0.55, 0.18, inwardDir.z * 0.55
  )
  const end    = new THREE.Vector3(
    inwardDir.x * 0.95, -0.22, inwardDir.z * 0.95
  )
  const curve  = new THREE.QuadraticBezierCurve3(start, ctrl, end)
  return new THREE.TubeGeometry(curve, 10, 0.028, 6, false)
}

// Lamp positions: [x, z, inwardAngle]
// inwardAngle = direction the arm points (toward track centre)
const LAMP_DEFS: [number, number, number][] = [
  [-10.5, -5.2,  0.55],  // left-front
  [ -5.5, -7.8,  0.85],  // front-left
  [  0,   -8.8,  Math.PI/2],  // front-centre
  [  5.5, -7.8,  Math.PI - 0.85],  // front-right
  [ 10.5, -5.2,  Math.PI - 0.55],  // right-front
  [ 10.5,  5.2,  Math.PI + 0.55],  // right-back
  [  5.5,  7.8,  Math.PI + 0.85],  // back-right
  [  0,    8.8, -Math.PI/2],  // back-centre
  [ -5.5,  7.8, -0.85],  // back-left
  [-10.5,  5.2, -0.55],  // left-back
]

function StreetLight({ x, z, angle }: { x: number; z: number; angle: number }) {
  const spotRef    = useRef<THREE.SpotLight>(null)
  const targetRef  = useRef<THREE.Object3D>(null)

  const inward = useMemo(() => new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle)), [angle])
  const armGeo = useMemo(() => makeArmGeo(inward), [inward])

  // lamp head sits at pole-top + arm-end offset
  const lx = inward.x * 0.95
  const ly = 3.6 - 0.22          // pole half-height (1.8) + half-height (1.8) - arm droop
  const lz = inward.z * 0.95

  // wire spot to its target once mounted
  useEffect(() => {
    if (spotRef.current && targetRef.current) {
      spotRef.current.target = targetRef.current
    }
  }, [])

  return (
    <group position={[x, 0, z]}>
      {/* base collar */}
      <mesh geometry={_collarGeo} material={_metalMat} position={[0, 0.09, 0]} castShadow />

      {/* main pole */}
      <mesh geometry={_poleGeo} material={_metalMat} position={[0, 1.8, 0]} castShadow />

      {/* curved arm at pole top */}
      <mesh geometry={armGeo} material={_metalMat} position={[0, 3.6, 0]} castShadow />

      {/* bracket: arm-tip to housing */}
      <mesh geometry={_bracketGeo} material={_metalMat}
        position={[lx, ly + 0.14, lz]} castShadow />

      {/* LED housing shell */}
      <mesh geometry={_housingGeo} material={_housingMat}
        position={[lx, ly, lz]} rotation={[0.14, 0, 0]} castShadow />

      {/* emissive diffuser disc — underside */}
      <mesh geometry={_diffuserGeo} material={_diffuserMat}
        position={[lx, ly - 0.075, lz]} />

      {/* SpotLight target — sits on the ground directly below the lamp */}
      <object3D ref={targetRef} position={[lx, -ly, lz]} />

      {/* SpotLight — downward cone, warm white, pools on asphalt */}
      <spotLight
        ref={spotRef}
        position={[lx, ly - 0.05, lz]}
        color="#fff4d6"
        intensity={32}
        distance={12}
        angle={0.40}
        penumbra={0.6}
        decay={2}
        castShadow={false}
      />

      {/* soft fill — ambient spill around fixture */}
      <pointLight
        position={[lx, ly - 0.1, lz]}
        color="#ffe8b0"
        intensity={1.2}
        distance={6}
        decay={2}
      />
    </group>
  )
}

function LampPosts() {
  return (
    <group>
      {LAMP_DEFS.map(([x, z, angle], i) => (
        <StreetLight key={i} x={x} z={z} angle={angle} />
      ))}
    </group>
  )
}

/* ─────────────────────────────────────────────
   CHECKPOINT MARKERS
───────────────────────────────────────────── */
const CP_COLORS = ['#78d5d0','#f5a66d','#c4e783','#d8b5f2']

function CheckpointMarkers({ nearestCp }: { nearestCp: number }) {
  const ringsRef = useRef<(THREE.Mesh|null)[]>([])
  const polesRef = useRef<(THREE.Mesh|null)[]>([])
  const cpPos = useMemo(() => CP_T.map(t => TRACK_CURVE.getPointAt(t)), [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ringsRef.current.forEach((ring, i) => {
      if (!ring) return
      const near = i === nearestCp
      const mat = ring.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = near ? 1.0 + Math.sin(t*3.5)*0.5 : 0.25 + Math.sin(t*1.2+i)*0.08
      ring.rotation.y = t * (near ? 1.2 : 0.4)
      ring.scale.setScalar(near ? 1 + Math.sin(t*3)*0.04 : 1)
    })
    polesRef.current.forEach((pole, i) => {
      if (!pole) return
      const mat = pole.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = i === nearestCp ? 0.7 : 0.2
    })
  })

  return (
    <group>
      {cpPos.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh ref={el => { polesRef.current[i] = el }} position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.09, 1.3, 7]} />
            <meshStandardMaterial color={CP_COLORS[i]} emissive={CP_COLORS[i]} emissiveIntensity={0.2} roughness={0.5} />
          </mesh>
          <mesh ref={el => { ringsRef.current[i] = el }} position={[0, 1.45, 0]}>
            <torusGeometry args={[0.32, 0.045, 8, 22]} />
            <meshStandardMaterial color={CP_COLORS[i]} emissive={CP_COLORS[i]} emissiveIntensity={0.25} roughness={0.4} />
          </mesh>
          <pointLight position={[0,1.6,0]} color={CP_COLORS[i]} intensity={i===nearestCp?3:1} distance={5} decay={2} />
        </group>
      ))}
    </group>
  )
}

/* ─────────────────────────────────────────────
   SPORTS CAR
───────────────────────────────────────────── */
interface CarState { t: number; speed: number; steer: number }

// Shared scratch objects — never recreated inside useFrame
const _carPos   = new THREE.Vector3()
const _carTan   = new THREE.Vector3()
const _wScale   = new THREE.Vector3()

function SportsCar({ carStateRef, brakingRef, onNearCp }: {
  carStateRef: React.MutableRefObject<CarState>
  brakingRef:  React.MutableRefObject<boolean>
  onNearCp:    (cp: number) => void
}) {
  const groupRef   = useRef<THREE.Group>(null)
  const wheelsRef  = useRef<(THREE.Group|null)[]>([])
  const brakeMats  = useRef<(THREE.MeshBasicMaterial|null)[]>([])
  const smoothAngle = useRef(0)
  const lastCp      = useRef(-1)
  const cpPos       = useMemo(() => CP_T.map(t => TRACK_CURVE.getPointAt(t)), [])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const s = carStateRef.current

    TRACK_CURVE.getPointAt(s.t, _carPos)
    TRACK_CURVE.getTangentAt(s.t, _carTan)
    const targetAngle = Math.atan2(_carTan.x, _carTan.z)

    // smooth position
    groupRef.current.position.lerp(_carPos, Math.min(1, delta * 14))

    // smooth angle
    let da = targetAngle - smoothAngle.current
    if (da >  Math.PI) da -= Math.PI*2
    if (da < -Math.PI) da += Math.PI*2
    smoothAngle.current += da * Math.min(1, delta * 9)
    groupRef.current.rotation.y = smoothAngle.current

    // body roll
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z, -s.steer * 0.055, delta * 8
    )

    // wheel spin
    const spin = s.speed * 55
    wheelsRef.current.forEach(w => { if (w) w.rotation.x += spin * delta })

    // brake lights
    const braking = brakingRef.current
    brakeMats.current.forEach(m => {
      if (m) m.color.set(braking ? '#ff1800' : '#3a0000')
    })

    // checkpoint proximity
    let nearest = -1, nearestD = 1.6
    cpPos.forEach((cp, i) => {
      const d = _carPos.distanceTo(cp)
      if (d < nearestD) { nearestD = d; nearest = i }
    })
    if (nearest !== -1 && nearest !== lastCp.current) { lastCp.current = nearest; onNearCp(nearest) }
    if (nearest === -1) lastCp.current = -1
  })

  return (
    <group ref={groupRef}>
      {/* main body */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[1.55, 0.24, 0.7]} />
        <meshStandardMaterial color="#c85820" roughness={0.18} metalness={0.45} />
      </mesh>
      {/* nose taper */}
      <mesh position={[0.82, 0.19, 0]} castShadow>
        <boxGeometry args={[0.38, 0.15, 0.56]} />
        <meshStandardMaterial color="#a84018" roughness={0.22} metalness={0.35} />
      </mesh>
      {/* cabin */}
      <mesh position={[-0.06, 0.5, 0]} castShadow>
        <boxGeometry args={[0.58, 0.21, 0.48]} />
        <meshStandardMaterial color="#0c1620" roughness={0.08} metalness={0.75} />
      </mesh>
      {/* windshield */}
      <mesh position={[0.14, 0.51, 0]}>
        <boxGeometry args={[0.46, 0.17, 0.42]} />
        <meshStandardMaterial color="#182e40" roughness={0.04} metalness={0.85} transparent opacity={0.72} />
      </mesh>
      {/* rear wing blade */}
      <mesh position={[-0.82, 0.52, 0]}>
        <boxGeometry args={[0.15, 0.045, 0.78]} />
        <meshStandardMaterial color="#801808" roughness={0.4} />
      </mesh>
      {[-0.28,0.28].map(z => (
        <mesh key={z} position={[-0.82, 0.42, z]}>
          <boxGeometry args={[0.045, 0.18, 0.045]} />
          <meshStandardMaterial color="#801808" roughness={0.4} />
        </mesh>
      ))}
      {/* sidepods */}
      {[-0.36,0.36].map(z => (
        <mesh key={z} position={[0.1, 0.19, z]} castShadow>
          <boxGeometry args={[0.88, 0.13, 0.19]} />
          <meshStandardMaterial color="#a84018" roughness={0.32} metalness={0.22} />
        </mesh>
      ))}
      {/* floor diffuser */}
      <mesh position={[-0.5, 0.07, 0]}>
        <boxGeometry args={[0.6, 0.04, 0.62]} />
        <meshStandardMaterial color="#080e14" roughness={0.9} />
      </mesh>
      {/* wheels */}
      {[[-0.48,-0.38],[-0.48,0.38],[0.48,-0.38],[0.48,0.38]].map(([xi,zi],i) => (
        <group key={i} ref={el=>{wheelsRef.current[i]=el}} position={[xi,0.16,zi]} rotation={[0,0,Math.PI/2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.16,0.16,0.13,14]} />
            <meshStandardMaterial color="#070c12" roughness={0.92} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.085,0.085,0.15,5]} />
            <meshStandardMaterial color="#a8a8a8" roughness={0.22} metalness={0.92} />
          </mesh>
        </group>
      ))}
      {/* headlights */}
      {[-0.22,0.22].map(z => (
        <mesh key={z} position={[0.74,0.25,z]}>
          <boxGeometry args={[0.035,0.065,0.11]} />
          <meshBasicMaterial color="#fff8e0" />
        </mesh>
      ))}
      <pointLight position={[1.3,0.28,0]} color="#ffe090" intensity={2.2} distance={6} decay={2} />
      {/* brake lights */}
      {[-0.2,0.2].map((z,i) => (
        <mesh key={z} position={[-0.8,0.25,z]}>
          <boxGeometry args={[0.035,0.065,0.09]} />
          <meshBasicMaterial ref={el=>{brakeMats.current[i]=el}} color="#3a0000" />
        </mesh>
      ))}
      {/* underglow */}
      <pointLight position={[0,0.06,0]} color="#e04010" intensity={0.4} distance={2.2} decay={2} />
    </group>
  )
}

/* ─────────────────────────────────────────────
   CINEMATIC FOLLOW CAMERA
   — sits 6 units behind, 3 units above
   — look-ahead 3 units in front of car
   — speed-adaptive distance & height
   — all lerp with separate rates so it feels
     weighty but never laggy
───────────────────────────────────────────── */
const _desiredCam  = new THREE.Vector3()
const _lookAhead   = new THREE.Vector3()
const _camTan      = new THREE.Vector3()
const _camCarPos   = new THREE.Vector3()

function FollowCamera({ carStateRef }: { carStateRef: React.MutableRefObject<CarState> }) {
  const { camera } = useThree()
  const smoothPos    = useRef(new THREE.Vector3(0, 5, 12))
  const smoothTarget = useRef(new THREE.Vector3(0, 0.5, 0))
  const smoothAngle  = useRef(0)

  useFrame((_, delta) => {
    const s = carStateRef.current
    TRACK_CURVE.getPointAt(s.t, _camCarPos)
    TRACK_CURVE.getTangentAt(s.t, _camTan)

    const angle = Math.atan2(_camTan.x, _camTan.z)

    // smooth the angle used for camera offset so it doesn't snap on tight corners
    let da = angle - smoothAngle.current
    if (da >  Math.PI) da -= Math.PI*2
    if (da < -Math.PI) da += Math.PI*2
    smoothAngle.current += da * Math.min(1, delta * 4)
    const sa = smoothAngle.current

    // distance & height scale with speed
    const spd = Math.abs(s.speed)
    const dist   = 5.5 + spd * 180
    const height = 2.8 + spd * 60

    _desiredCam.set(
      _camCarPos.x - Math.sin(sa) * dist,
      _camCarPos.y + height,
      _camCarPos.z - Math.cos(sa) * dist
    )

    // look slightly ahead of the car
    _lookAhead.set(
      _camCarPos.x + Math.sin(sa) * 2.5,
      _camCarPos.y + 0.45,
      _camCarPos.z + Math.cos(sa) * 2.5
    )

    // position: slower lerp = more cinematic weight
    smoothPos.current.lerp(_desiredCam, Math.min(1, delta * 3.2))
    camera.position.copy(smoothPos.current)

    // target: slightly faster so the car stays framed
    smoothTarget.current.lerp(_lookAhead, Math.min(1, delta * 5.5))
    camera.lookAt(smoothTarget.current)
  })
  return null
}

/* ─────────────────────────────────────────────
   DRIVING CONTROLLER
   — progressive accel / decel
   — speed-dependent steering sensitivity
   — steer auto-returns when key released
───────────────────────────────────────────── */
function DrivingController({ carStateRef, brakingRef, keysRef }: {
  carStateRef: React.MutableRefObject<CarState>
  brakingRef:  React.MutableRefObject<boolean>
  keysRef:     React.MutableRefObject<Set<string>>
}) {
  useFrame((_, delta) => {
    const keys  = keysRef.current
    const state = carStateRef.current
    const dt    = Math.min(delta, 0.05) // cap delta so physics don't explode on tab-switch

    const fwd   = keys.has('w') || keys.has('arrowup')
    const bwd   = keys.has('s') || keys.has('arrowdown')
    const left  = keys.has('a') || keys.has('arrowleft')
    const right = keys.has('d') || keys.has('arrowright')
    const brake = keys.has(' ')
    brakingRef.current = brake

    const MAX   = 0.0055
    const ACCEL = 0.22
    const FRIC  = 0.14
    const BFRIC = 0.55

    if (fwd)        state.speed = Math.min(state.speed + ACCEL * dt, MAX)
    else if (bwd)   state.speed = Math.max(state.speed - ACCEL * dt, -MAX * 0.45)
    else if (brake) state.speed *= Math.max(0, 1 - BFRIC * dt * 10)
    else            state.speed *= Math.max(0, 1 - FRIC  * dt * 6)

    // speed-dependent steer sensitivity: slower = more responsive
    const steerRate = 2.2 * (1 - Math.abs(state.speed) / MAX * 0.4)
    if (Math.abs(state.speed) > 0.0002) {
      const dir = state.speed > 0 ? 1 : -1
      if (left)       state.steer = Math.min(state.steer + steerRate * dt * dir, 1)
      else if (right) state.steer = Math.max(state.steer - steerRate * dt * dir, -1)
      else            state.steer *= Math.max(0, 1 - dt * 7)
      state.t = ((state.t + state.speed + state.steer * 0.00065) % 1 + 1) % 1
    } else {
      state.steer *= Math.max(0, 1 - dt * 10)
    }
  })
  return null
}

/* ─────────────────────────────────────────────
   ATMOSPHERE & LIGHTING
───────────────────────────────────────────── */
function Atmosphere() {
  return (
    <>
      <color attach="background" args={['#060c14']} />
      <fog attach="fog" args={['#060c14', 32, 90]} />
      {/* sky dome light — warm top, cool ground */}
      <hemisphereLight args={['#6080a8', '#0c1a10', 1.0]} />
      {/* key light — warm golden hour */}
      <directionalLight
        position={[-12, 18, 6]}
        intensity={2.2}
        color="#ffc870"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0015}
        shadow-normalBias={0.02}
      />
      {/* fill light — cool blue opposite side */}
      <directionalLight position={[14, 5, -12]} intensity={0.45} color="#2858a0" />
      {/* soft ambient */}
      <ambientLight intensity={0.28} color="#14202e" />
      {/* subtle cyan centre accent — very low so it doesn't over-glow */}
      <pointLight position={[0, 3, 0]} color="#00c8c0" intensity={0.25} distance={28} decay={2} />
    </>
  )
}

/* ─────────────────────────────────────────────
   CANVAS EXPORT
───────────────────────────────────────────── */
export interface SceneProps {
  carStateRef: React.MutableRefObject<CarState>
  brakingRef:  React.MutableRefObject<boolean>
  keysRef:     React.MutableRefObject<Set<string>>
  nearestCp:   number
  onNearCp:    (cp: number) => void
}

export default function ExperienceScene({ carStateRef, brakingRef, keysRef, nearestCp, onNearCp }: SceneProps) {
  return (
    <Canvas
      shadows
      gl={{
        antialias: window.innerWidth > 700,
        powerPreference: 'high-performance',
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      style={{ position: 'absolute', inset: 0 }}
      camera={{ fov: 50, near: 0.1, far: 130 }}
    >
      <PerspectiveCamera makeDefault fov={50} near={0.1} far={130} />
      <Atmosphere />
      <Ground />
      <Track />
      <Barriers />
      <Trees />
      <Grandstand />
      <PitBuilding />
      <LampPosts />
      <CheckpointMarkers nearestCp={nearestCp} />
      <SportsCar carStateRef={carStateRef} brakingRef={brakingRef} onNearCp={onNearCp} />
      <FollowCamera carStateRef={carStateRef} />
      <DrivingController carStateRef={carStateRef} brakingRef={brakingRef} keysRef={keysRef} />
      <Sparkles
        count={45}
        scale={[38, 7, 28]}
        size={0.9}
        speed={0.18}
        opacity={0.22}
        color="#00c8c0"
        position={[0, 3.5, 0]}
      />
    </Canvas>
  )
}
