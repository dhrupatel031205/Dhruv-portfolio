import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Sparkles } from '@react-three/drei'
import { Fragment, useRef, useMemo, useEffect } from 'react'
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

function createCarBodyGeometry() {
  const profile = [
    [-1.1, 0.38, 0.28, 0.09], [-0.96, 0.58, 0.31, 0.16],
    [-0.68, 0.72, 0.33, 0.18], [-0.28, 0.77, 0.34, 0.17],
    [0.22, 0.72, 0.34, 0.16], [0.62, 0.63, 0.31, 0.14],
    [0.94, 0.49, 0.27, 0.11], [1.1, 0.25, 0.23, 0.07],
  ]
  const shapeCurve = new THREE.CatmullRomCurve3(
    profile.map(([z, width, centerY]) => new THREE.Vector3(z, width, centerY)),
    false,
    'centripetal'
  )
  const heightCurve = new THREE.CatmullRomCurve3(
    profile.map(([z, , , height]) => new THREE.Vector3(z, height, 0)),
    false,
    'centripetal'
  )
  const longitudinalSegments = 36
  const radialSegments = 24
  const positions: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= longitudinalSegments; i++) {
    const t = i / longitudinalSegments
    const section = shapeCurve.getPoint(t)
    const height = heightCurve.getPoint(t).y
    for (let j = 0; j < radialSegments; j++) {
      const angle = j / radialSegments * Math.PI * 2
      positions.push(
        Math.cos(angle) * section.y,
        section.z + Math.sin(angle) * height,
        section.x
      )
    }
  }

  for (let i = 0; i < longitudinalSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const next = (j + 1) % radialSegments
      const a = i * radialSegments + j
      const b = i * radialSegments + next
      const c = (i + 1) * radialSegments + j
      const d = (i + 1) * radialSegments + next
      indices.push(a, b, c, b, d, c)
    }
  }

  const rearCenter = positions.length / 3
  positions.push(0, profile[0][2], profile[0][0])
  const frontCenter = positions.length / 3
  positions.push(0, profile[profile.length - 1][2], profile[profile.length - 1][0])
  const lastRing = longitudinalSegments * radialSegments
  for (let j = 0; j < radialSegments; j++) {
    const next = (j + 1) % radialSegments
    indices.push(rearCenter, next, j)
    indices.push(frontCenter, lastRing + j, lastRing + next)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function createCanopyGeometry() {
  const vertices = [
    [-0.31, 0.44, 0.5], [0.31, 0.44, 0.5],
    [-0.33, 0.42, -0.62], [0.33, 0.42, -0.62],
    [-0.23, 0.81, 0.24], [0.23, 0.81, 0.24],
    [-0.22, 0.81, -0.31], [0.22, 0.81, -0.31],
  ]
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(), 3))
  geometry.setIndex([
    0, 4, 6, 0, 6, 2, 1, 3, 7, 1, 7, 5,
    0, 1, 5, 0, 5, 4, 2, 6, 7, 2, 7, 3,
    4, 5, 7, 4, 7, 6, 0, 2, 3, 0, 3, 1,
  ])
  geometry.computeVertexNormals()
  return geometry
}

function SportsCar({ carStateRef, brakingRef, onNearCp }: {
  carStateRef: React.MutableRefObject<CarState>
  brakingRef:  React.MutableRefObject<boolean>
  onNearCp:    (cp: number) => void
}) {
  const groupRef   = useRef<THREE.Group>(null)
  const bodyRef    = useRef<THREE.Group>(null)
  const wheelSteerRefs = useRef<(THREE.Group|null)[]>([])
  const wheelSpinRefs  = useRef<(THREE.Group|null)[]>([])
  const brakeMats  = useRef<(THREE.MeshStandardMaterial|null)[]>([])
  const wheelPhase = useRef(0)
  const lastCp      = useRef(-1)
  const cpPos       = useMemo(() => CP_T.map(t => TRACK_CURVE.getPointAt(t)), [])
  const materials = useMemo(() => ({
    paint: new THREE.MeshPhysicalMaterial({
      color: '#f36b14', metalness: 0.72, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.16,
    }),
    paintDark: new THREE.MeshPhysicalMaterial({
      color: '#a9360d', metalness: 0.62, roughness: 0.25, clearcoat: 0.85,
    }),
    carbon: new THREE.MeshStandardMaterial({ color: '#090e14', roughness: 0.42, metalness: 0.48 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#080b10', roughness: 0.94 }),
    alloy: new THREE.MeshStandardMaterial({ color: '#aeb8c2', roughness: 0.2, metalness: 0.94 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#07131d', roughness: 0.12, metalness: 0.55, clearcoat: 1,
      transparent: true, opacity: 0.94, side: THREE.DoubleSide,
    }),
    lamp: new THREE.MeshStandardMaterial({
      color: '#eaf7ff', emissive: '#d8f1ff', emissiveIntensity: 2.4, roughness: 0.16,
    }),
  }), [])
  const geometry = useMemo(() => ({
    body: createCarBodyGeometry(),
    canopy: createCanopyGeometry(),
    tire: new THREE.CylinderGeometry(0.235, 0.235, 0.19, 24, 1),
    rim: new THREE.CylinderGeometry(0.15, 0.15, 0.014, 20, 1),
    hub: new THREE.CylinderGeometry(0.055, 0.055, 0.024, 16, 1),
    spoke: new THREE.BoxGeometry(0.014, 0.13, 0.018),
    arch: new THREE.TorusGeometry(0.27, 0.018, 6, 28),
    doorLines: [-1, 1].map(side => new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.72, 0.39, 0.38),
        new THREE.Vector3(side * 0.75, 0.35, 0.2),
        new THREE.Vector3(side * 0.76, 0.34, -0.12),
        new THREE.Vector3(side * 0.71, 0.37, -0.46),
      ]),
      18, 0.006, 5, false
    )),
  }), [])
  const headlightTargets = useMemo(() => [-1, 1].map(side => {
    const target = new THREE.Object3D()
    target.position.set(side * 0.49, 0.08, 12)
    return target
  }), [])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const s = carStateRef.current

    TRACK_CURVE.getPointAt(s.t, _carPos)
    TRACK_CURVE.getTangentAt(s.t, _carTan)
    const targetAngle = Math.atan2(_carTan.x, _carTan.z) + (s.speed < -0.00001 ? Math.PI : 0)

    groupRef.current.position.copy(_carPos)
    groupRef.current.rotation.y = targetAngle

    if (bodyRef.current) {
      const bodyAlpha = 1 - Math.exp(-7 * delta)
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, -s.steer * 0.035, bodyAlpha)
      bodyRef.current.position.y = 0.003 * Math.sin(wheelPhase.current * 0.08)
    }

    // Keep wheel rotation in sync with distance travelled along the track.
    const spin = s.speed * TRACK_CURVE.getLength() * 60 / 0.235 * delta
    wheelPhase.current += spin
    wheelSpinRefs.current.forEach(w => { if (w) w.rotation.x += spin })
    wheelSteerRefs.current.forEach((w, i) => {
      if (w) w.rotation.y = i < 2 ? s.steer * 0.38 : 0
    })

    // brake lights
    const braking = brakingRef.current
    brakeMats.current.forEach(m => {
      if (m) {
        m.color.set(braking ? '#ff493b' : '#56130f')
        m.emissiveIntensity = braking ? 3.2 : 0.38
      }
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
      <group ref={bodyRef}>
        <mesh geometry={geometry.body} material={materials.paint} castShadow receiveShadow />
        <mesh geometry={geometry.canopy} material={materials.glass} castShadow />
        <mesh position={[0, 0.817, -0.035]} rotation={[-0.025, 0, 0]} castShadow>
          <boxGeometry args={[0.43, 0.025, 0.43]} />
          <meshPhysicalMaterial color="#d84c0d" metalness={0.7} roughness={0.24} clearcoat={1} />
        </mesh>

        {/* Front splitter, grille and sculpted intakes */}
        <mesh position={[0, 0.14, 1.01]} material={materials.carbon} castShadow>
          <boxGeometry args={[1.3, 0.055, 0.18]} />
        </mesh>
        <mesh position={[0, 0.265, 1.064]} material={materials.carbon}>
          <boxGeometry args={[0.56, 0.115, 0.035]} />
        </mesh>
        {[-0.47, 0.47].map(side => (
          <mesh key={side} position={[side, 0.245, 1.035]} material={materials.carbon}>
            <boxGeometry args={[0.27, 0.11, 0.045]} />
          </mesh>
        ))}
        {[-1, 1].map(side => (
          <mesh key={side} position={[side * 0.25, 0.443, 0.68]} material={materials.carbon}>
            <boxGeometry args={[0.055, 0.012, 0.2]} />
          </mesh>
        ))}

        {/* Headlight housings and white LED strips, all forward-facing (+Z) */}
        {[-1, 1].map(side => (
          <group key={side} position={[side * 0.49, 0.392, 0.91]}>
            <mesh scale={[0.25, 0.055, 0.105]} material={materials.carbon}>
              <sphereGeometry args={[1, 18, 10]} />
            </mesh>
            <mesh position={[0, 0.012, 0.038]} scale={[0.18, 0.014, 0.025]} material={materials.lamp}>
              <sphereGeometry args={[1, 16, 8]} />
            </mesh>
          </group>
        ))}
        {headlightTargets.map((target, i) => (
          <Fragment key={i}>
            <primitive object={target} />
            <spotLight
              position={[(i === 0 ? -1 : 1) * 0.49, 0.3, 0.99]}
              target={target}
              color="#e8f4ff"
              intensity={5}
              distance={15}
              angle={0.22}
              penumbra={0.65}
              decay={2}
            />
          </Fragment>
        ))}

        {/* Sculpted side skirts, vents, mirror pods and door shut-lines */}
        {[-1, 1].map(side => (
          <Fragment key={side}>
            <mesh position={[side * 0.7, 0.19, -0.02]} material={materials.carbon}>
              <boxGeometry args={[0.12, 0.085, 0.82]} />
            </mesh>
            <mesh position={[side * 0.728, 0.36, 0.03]} material={materials.carbon}>
              <boxGeometry args={[0.025, 0.09, 0.26]} />
            </mesh>
            <mesh position={[side * 0.405, 0.59, 0.29]} material={materials.paintDark}>
              <boxGeometry args={[0.035, 0.12, 0.055]} />
            </mesh>
            <mesh position={[side * 0.44, 0.65, 0.31]} scale={[0.12, 0.055, 0.085]} material={materials.carbon}>
              <sphereGeometry args={[1, 14, 8]} />
            </mesh>
          </Fragment>
        ))}
        {geometry.doorLines.map((line, i) => (
          <mesh key={i} geometry={line} material={materials.carbon} />
        ))}

        {/* Rear light bar, plate, diffuser and twin exhaust outlets */}
        <mesh position={[0, 0.43, -1.005]} material={materials.carbon}>
          <boxGeometry args={[1.08, 0.105, 0.05]} />
        </mesh>
        {[-1, 1].map(side => (
          <mesh
            key={side}
            position={[side * 0.34, 0.44, -1.036]}
            ref={(el: THREE.Mesh | null) => {
              const material = el?.material
              brakeMats.current[side === -1 ? 0 : 1] =
                material instanceof THREE.MeshStandardMaterial ? material : null
            }}
          >
            <boxGeometry args={[0.34, 0.028, 0.018]} />
            <meshStandardMaterial
              color="#56130f"
              emissive="#ff1808"
              emissiveIntensity={0.38}
              roughness={0.22}
            />
          </mesh>
        ))}
        <mesh position={[0, 0.28, -1.055]} material={materials.carbon}>
          <boxGeometry args={[0.42, 0.13, 0.035]} />
        </mesh>
        <mesh position={[0, 0.135, -1.005]} material={materials.carbon}>
          <boxGeometry args={[1.18, 0.105, 0.22]} />
        </mesh>
        {[-0.45, -0.23, 0, 0.23, 0.45].map(x => (
          <mesh key={x} position={[x, 0.145, -0.96]} material={materials.carbon}>
            <boxGeometry args={[0.025, 0.13, 0.17]} />
          </mesh>
        ))}
        {[-1, 1].map(side => (
          <mesh key={side} position={[side * 0.43, 0.18, -1.115]} rotation={[-Math.PI / 2, 0, 0]} material={materials.alloy}>
            <cylinderGeometry args={[0.055, 0.055, 0.045, 14]} />
          </mesh>
        ))}

        {/* Raised aerofoil and two carbon supports */}
        <mesh position={[0, 0.79, -0.91]} material={materials.carbon} castShadow>
          <boxGeometry args={[1.22, 0.055, 0.18]} />
        </mesh>
        {[-1, 1].map(side => (
          <mesh key={side} position={[side * 0.34, 0.67, -0.84]} rotation={[0.18, 0, side * -0.08]} material={materials.carbon}>
            <boxGeometry args={[0.045, 0.24, 0.075]} />
          </mesh>
        ))}
        <pointLight position={[0, 0.2, 0]} color="#e34b12" intensity={0.24} distance={2.5} decay={2} />
      </group>

      {/* Four performance tires with shared alloy geometry; front pair steer */}
      {[
        { x: -0.76, z: 0.67 }, { x: 0.76, z: 0.67 },
        { x: -0.76, z: -0.67 }, { x: 0.76, z: -0.67 },
      ].map(({ x, z }, i) => (
        <group key={i} ref={(el: THREE.Group | null) => { wheelSteerRefs.current[i] = el }} position={[x, 0.235, z]}>
          <group ref={(el: THREE.Group | null) => { wheelSpinRefs.current[i] = el }}>
            <mesh geometry={geometry.tire} material={materials.rubber} rotation={[0, 0, Math.PI / 2]} castShadow />
            {[-1, 1].map(side => (
              <group key={side} position={[side * 0.099, 0, 0]}>
                <mesh geometry={geometry.rim} material={materials.alloy} rotation={[0, 0, Math.PI / 2]} />
                <mesh geometry={geometry.hub} material={materials.alloy} rotation={[0, 0, Math.PI / 2]} />
                {Array.from({ length: 5 }, (_, spoke) => (
                  <mesh
                    key={spoke}
                    geometry={geometry.spoke}
                    material={materials.alloy}
                    rotation={[spoke * Math.PI * 2 / 5, 0, 0]}
                  />
                ))}
              </group>
            ))}
          </group>
        </group>
      ))}
      {/* Painted wheel-arch lips */}
      {[-1, 1].flatMap(side => [-1, 1].map(end => (
        <mesh
          key={`${side}-${end}`}
          geometry={geometry.arch}
          material={materials.paintDark}
          position={[side * 0.76, 0.29, end * 0.67]}
          rotation={[0, Math.PI / 2, 0]}
        />
      )))}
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

  useFrame(() => {
    const s = carStateRef.current
    TRACK_CURVE.getPointAt(s.t, _camCarPos)
    TRACK_CURVE.getTangentAt(s.t, _camTan)

    const direction = s.speed < -0.00001 ? -1 : 1
    const forwardX = _camTan.x * direction
    const forwardZ = _camTan.z * direction

    // distance & height scale with speed
    const spd = Math.abs(s.speed)
    const dist   = 5.5 + spd * 180
    const height = 2.8 + spd * 60

    _desiredCam.set(_camCarPos.x - forwardX * dist, _camCarPos.y + height, _camCarPos.z - forwardZ * dist)

    // look slightly ahead of the car
    _lookAhead.set(
      _camCarPos.x + forwardX * 2.5,
      _camCarPos.y + 0.45,
      _camCarPos.z + forwardZ * 2.5
    )

    camera.position.copy(_desiredCam)
    camera.lookAt(_lookAhead)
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
      state.t = ((state.t + (state.speed + state.steer * 0.00065) * dt * 60) % 1 + 1) % 1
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
