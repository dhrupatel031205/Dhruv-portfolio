import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Sparkles } from '@react-three/drei'
import { useRef, useMemo } from 'react'
import * as THREE from 'three'

/* ── Track path: figure-8 inspired oval with varied curves ── */
function buildTrackCurve() {
  const pts = [
    new THREE.Vector3(-9, 0, 0),
    new THREE.Vector3(-8, 0, -3.5),
    new THREE.Vector3(-5, 0, -5.5),
    new THREE.Vector3(0, 0, -6),
    new THREE.Vector3(5, 0, -5.5),
    new THREE.Vector3(8, 0, -3.5),
    new THREE.Vector3(9, 0, 0),
    new THREE.Vector3(8, 0, 3.5),
    new THREE.Vector3(5, 0, 5.5),
    new THREE.Vector3(0, 0, 6),
    new THREE.Vector3(-5, 0, 5.5),
    new THREE.Vector3(-8, 0, 3.5),
  ]
  return new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5)
}

export const TRACK_CURVE = buildTrackCurve()
export const CP_T = [0.0, 0.25, 0.5, 0.75]

/* ── Road strip geometry builder ── */
function makeRoadStrip(curve: THREE.CatmullRomCurve3, halfW: number, yOff: number, segments = 300) {
  const pts = curve.getPoints(segments)
  const verts: number[] = []
  const indices: number[] = []
  const uvs: number[] = []
  let totalLen = 0
  const lens: number[] = [0]
  for (let i = 1; i < pts.length; i++) {
    totalLen += pts[i].distanceTo(pts[i - 1])
    lens.push(totalLen)
  }
  for (let i = 0; i <= pts.length; i++) {
    const cur = pts[i % pts.length]
    const next = pts[(i + 1) % pts.length]
    const tan = new THREE.Vector3().subVectors(next, cur).normalize()
    const right = new THREE.Vector3(-tan.z, 0, tan.x)
    const l = new THREE.Vector3().copy(cur).addScaledVector(right, -halfW)
    const r = new THREE.Vector3().copy(cur).addScaledVector(right, halfW)
    const u = lens[i % pts.length] / totalLen
    verts.push(l.x, yOff, l.z, r.x, yOff, r.z)
    uvs.push(0, u, 1, u)
    if (i < pts.length) {
      const b = i * 2
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/* ── Track ── */
function Track() {
  const geos = useMemo(() => ({
    outer: makeRoadStrip(TRACK_CURVE, 3.2, 0.00),
    kerb: makeRoadStrip(TRACK_CURVE, 2.8, 0.01),
    road: makeRoadStrip(TRACK_CURVE, 2.2, 0.02),
    dash: makeRoadStrip(TRACK_CURVE, 0.05, 0.04),
  }), [])

  return (
    <group>
      <mesh geometry={geos.outer} receiveShadow>
        <meshStandardMaterial color="#6b5c3e" roughness={1} />
      </mesh>
      <mesh geometry={geos.kerb} receiveShadow>
        <meshStandardMaterial color="#cc2211" roughness={0.85} />
      </mesh>
      <mesh geometry={geos.road} receiveShadow>
        <meshStandardMaterial color="#1a2028" roughness={0.88} metalness={0.12} />
      </mesh>
      <mesh geometry={geos.dash}>
        <meshStandardMaterial color="#d0c890" roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ── Ground ── */
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
      <planeGeometry args={[120, 80]} />
      <meshStandardMaterial color="#0d1a10" roughness={1} />
    </mesh>
  )
}

/* ── Infield grass ── */
function Infield() {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    const pts = TRACK_CURVE.getPoints(80).map(p => new THREE.Vector2(p.x, p.z))
    s.setFromPoints(pts)
    return s
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
      <shapeGeometry args={[shape]} />
      <meshStandardMaterial color="#142018" roughness={1} />
    </mesh>
  )
}

/* ── Barriers ── */
function Barriers() {
  const outerPts = useMemo(() => {
    const scale = 1.38
    return TRACK_CURVE.getPoints(120).map(p =>
      new THREE.Vector3(p.x * scale, 0, p.z * scale)
    )
  }, [])

  return (
    <group>
      {outerPts.map((p, i) => {
        if (i % 2 !== 0) return null
        const isRed = Math.floor(i / 2) % 2 === 0
        return (
          <mesh key={i} position={[p.x, 0.2, p.z]} castShadow>
            <boxGeometry args={[0.28, 0.4, 0.28]} />
            <meshStandardMaterial color={isRed ? '#bb1a0a' : '#ddd5c5'} roughness={0.85} />
          </mesh>
        )
      })}
    </group>
  )
}

/* ── Stylized tree ── */
function Tree({ x, z, scale = 1 }: { x: number; z: number; scale?: number }) {
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.18, 1.0, 6]} />
        <meshStandardMaterial color="#3a2010" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.9, 0]} castShadow>
        <sphereGeometry args={[0.7, 7, 5]} />
        <meshStandardMaterial color="#1a4020" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, 2.5, 0]} castShadow>
        <sphereGeometry args={[0.45, 6, 4]} />
        <meshStandardMaterial color="#224828" roughness={1} flatShading />
      </mesh>
    </group>
  )
}

/* ── Trees ring ── */
function Trees() {
  const trees = useMemo(() => {
    const result = []
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2
      const rx = 13.5 + (i % 4) * 0.9
      const rz = 9.5 + (i % 3) * 0.7
      result.push({ x: Math.cos(a) * rx, z: Math.sin(a) * rz, s: 0.7 + (i % 5) * 0.12 })
    }
    return result
  }, [])
  return (
    <group>
      {trees.map((t, i) => <Tree key={i} x={t.x} z={t.z} scale={t.s} />)}
    </group>
  )
}

/* ── Grandstand ── */
function Grandstand() {
  return (
    <group position={[0, 0, -9.5]}>
      {[0, 1, 2, 3].map(i => (
        <mesh key={i} position={[0, 0.3 + i * 0.38, -i * 0.35]} castShadow receiveShadow>
          <boxGeometry args={[7, 0.22, 1.4 - i * 0.08]} />
          <meshStandardMaterial color="#1e2e3c" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 1.9, -1.2]}>
        <boxGeometry args={[7.4, 0.12, 0.6]} />
        <meshStandardMaterial color="#a04020" roughness={0.5} />
      </mesh>
      {[-2.8, -1.4, 0, 1.4, 2.8].map(x => (
        <mesh key={x} position={[x, 0.9, -1.0]} castShadow>
          <boxGeometry args={[0.1, 1.8, 0.1]} />
          <meshStandardMaterial color="#2a3a44" roughness={0.8} />
        </mesh>
      ))}
      {/* crowd dots */}
      {Array.from({ length: 28 }, (_, i) => (
        <mesh key={i} position={[-3 + (i % 14) * 0.46, 0.55 + Math.floor(i / 14) * 0.38, -0.3 - Math.floor(i / 14) * 0.35]}>
          <sphereGeometry args={[0.09, 4, 3]} />
          <meshStandardMaterial color={['#e05030', '#3070c0', '#e0c030', '#30a050'][i % 4]} />
        </mesh>
      ))}
    </group>
  )
}

/* ── Pit building ── */
function PitBuilding() {
  return (
    <group position={[-1.5, 0, 8.5]}>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 1.8, 1.6]} />
        <meshStandardMaterial color="#141e28" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.88, 0]}>
        <boxGeometry args={[3.4, 0.14, 1.8]} />
        <meshStandardMaterial color="#a04020" roughness={0.6} />
      </mesh>
      {[-0.9, 0, 0.9].map(x => (
        <mesh key={x} position={[x, 1.05, 0.82]}>
          <boxGeometry args={[0.5, 0.4, 0.06]} />
          <meshStandardMaterial color="#2a6878" roughness={0.1} metalness={0.7} emissive="#0a2830" emissiveIntensity={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 1.55, 0.83]}>
        <boxGeometry args={[1.2, 0.3, 0.06]} />
        <meshStandardMaterial color="#040c10" emissive="#00d4c8" emissiveIntensity={0.3} roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ── Lamp posts ── */
function LampPosts() {
  const positions: [number, number][] = [
    [-9, -5.5], [-4.5, -6.5], [0, -7], [4.5, -6.5], [9, -5.5],
    [9, 5.5], [4.5, 6.5], [0, 7], [-4.5, 6.5], [-9, 5.5],
  ]
  return (
    <group>
      {positions.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.08, 2.2, 6]} />
            <meshStandardMaterial color="#2a3840" roughness={0.8} metalness={0.4} />
          </mesh>
          <mesh position={[0.32, 2.3, 0]}>
            <boxGeometry args={[0.6, 0.05, 0.05]} />
            <meshStandardMaterial color="#2a3840" roughness={0.8} />
          </mesh>
          <mesh position={[0.62, 2.28, 0]}>
            <boxGeometry args={[0.22, 0.1, 0.14]} />
            <meshStandardMaterial color="#c8b870" roughness={0.4} emissive="#ffe080" emissiveIntensity={1.0} />
          </mesh>
          <pointLight position={[0.62, 2.1, 0]} color="#ffe090" intensity={1.5} distance={8} />
        </group>
      ))}
    </group>
  )
}

/* ── Checkpoint markers ── */
const CP_COLORS = ['#78d5d0', '#f5a66d', '#c4e783', '#d8b5f2']
const CP_LABELS = ['About Me', 'Projects', 'Skills', 'Contact']

function CheckpointMarkers({ nearestCp }: { nearestCp: number }) {
  const ringsRef = useRef<(THREE.Mesh | null)[]>([])

  const cpPositions = useMemo(() =>
    CP_T.map(t => TRACK_CURVE.getPointAt(t)), [])

  useFrame(({ clock }) => {
    ringsRef.current.forEach((ring, i) => {
      if (!ring) return
      const mat = ring.material as THREE.MeshStandardMaterial
      const isNear = i === nearestCp
      mat.emissiveIntensity = isNear
        ? 1.2 + Math.sin(clock.elapsedTime * 4) * 0.6
        : 0.3 + Math.sin(clock.elapsedTime * 1.5 + i) * 0.1
      ring.rotation.y = clock.elapsedTime * (isNear ? 1.5 : 0.5)
    })
  })

  return (
    <group>
      {cpPositions.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.12, 1.4, 8]} />
            <meshStandardMaterial color={CP_COLORS[i]} emissive={CP_COLORS[i]} emissiveIntensity={0.6} />
          </mesh>
          <mesh ref={el => { ringsRef.current[i] = el }} position={[0, 1.6, 0]}>
            <torusGeometry args={[0.4, 0.06, 8, 24]} />
            <meshStandardMaterial color={CP_COLORS[i]} emissive={CP_COLORS[i]} emissiveIntensity={0.8} />
          </mesh>
          <pointLight position={[0, 1.8, 0]} color={CP_COLORS[i]} intensity={i === nearestCp ? 4 : 1.5} distance={6} />
        </group>
      ))}
    </group>
  )
}

/* ── Sports car ── */
interface CarState {
  t: number
  speed: number
  steer: number
}

function SportsCar({ carStateRef, brakingRef, onNearCp }: {
  carStateRef: React.MutableRefObject<CarState>
  brakingRef: React.MutableRefObject<boolean>
  onNearCp: (cp: number) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const wheelsRef = useRef<(THREE.Group | null)[]>([])
  const smoothAngle = useRef(0)
  const lastCp = useRef(-1)

  const cpPositions = useMemo(() => CP_T.map(t => TRACK_CURVE.getPointAt(t)), [])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const state = carStateRef.current
    const pos = TRACK_CURVE.getPointAt(state.t)
    const tan = TRACK_CURVE.getTangentAt(state.t)
    const targetAngle = Math.atan2(tan.x, tan.z)

    groupRef.current.position.lerp(pos, Math.min(1, delta * 12))

    let da = targetAngle - smoothAngle.current
    if (da > Math.PI) da -= Math.PI * 2
    if (da < -Math.PI) da += Math.PI * 2
    smoothAngle.current += da * Math.min(1, delta * 8)
    groupRef.current.rotation.y = smoothAngle.current

    const wheelSpeed = state.speed * 60
    wheelsRef.current.forEach(w => { if (w) w.rotation.x += wheelSpeed * delta })

    // body tilt on steer
    groupRef.current.rotation.z = -state.steer * 0.06

    // check proximity to checkpoints
    let nearest = -1
    let nearestDist = 1.8
    cpPositions.forEach((cp, i) => {
      const d = pos.distanceTo(cp)
      if (d < nearestDist) { nearestDist = d; nearest = i }
    })
    if (nearest !== -1 && nearest !== lastCp.current) {
      lastCp.current = nearest
      onNearCp(nearest)
    }
    if (nearest === -1) lastCp.current = -1
  })

  const braking = brakingRef.current

  return (
    <group ref={groupRef}>
      {/* body */}
      <mesh position={[0, 0.26, 0]} castShadow>
        <boxGeometry args={[1.6, 0.26, 0.72]} />
        <meshStandardMaterial color="#d06030" roughness={0.2} metalness={0.4} />
      </mesh>
      {/* nose */}
      <mesh position={[0.85, 0.2, 0]} castShadow>
        <boxGeometry args={[0.4, 0.16, 0.58]} />
        <meshStandardMaterial color="#b84820" roughness={0.25} metalness={0.3} />
      </mesh>
      {/* cabin */}
      <mesh position={[-0.08, 0.52, 0]} castShadow>
        <boxGeometry args={[0.6, 0.22, 0.5]} />
        <meshStandardMaterial color="#0e1820" roughness={0.1} metalness={0.7} />
      </mesh>
      {/* windshield */}
      <mesh position={[0.12, 0.53, 0]}>
        <boxGeometry args={[0.5, 0.18, 0.44]} />
        <meshStandardMaterial color="#1a3040" roughness={0.05} metalness={0.8} transparent opacity={0.75} />
      </mesh>
      {/* rear wing */}
      <mesh position={[-0.85, 0.54, 0]}>
        <boxGeometry args={[0.18, 0.05, 0.82]} />
        <meshStandardMaterial color="#902010" roughness={0.4} />
      </mesh>
      {[-0.3, 0.3].map(z => (
        <mesh key={z} position={[-0.85, 0.44, z]}>
          <boxGeometry args={[0.05, 0.2, 0.05]} />
          <meshStandardMaterial color="#902010" roughness={0.4} />
        </mesh>
      ))}
      {/* sidepods */}
      {[-0.38, 0.38].map(z => (
        <mesh key={z} position={[0.1, 0.2, z]} castShadow>
          <boxGeometry args={[0.9, 0.14, 0.2]} />
          <meshStandardMaterial color="#b84820" roughness={0.35} metalness={0.2} />
        </mesh>
      ))}
      {/* wheels */}
      {[[-0.5, -0.4], [-0.5, 0.4], [0.5, -0.4], [0.5, 0.4]].map(([xi, zi], i) => (
        <group key={i} ref={el => { wheelsRef.current[i] = el }} position={[xi, 0.17, zi]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.14, 14]} />
            <meshStandardMaterial color="#080e14" roughness={0.9} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.09, 0.09, 0.16, 5]} />
            <meshStandardMaterial color="#b0b0b0" roughness={0.25} metalness={0.9} />
          </mesh>
        </group>
      ))}
      {/* headlights */}
      {[-0.24, 0.24].map(z => (
        <mesh key={z} position={[0.76, 0.26, z]}>
          <boxGeometry args={[0.04, 0.07, 0.12]} />
          <meshBasicMaterial color="#fffae8" />
        </mesh>
      ))}
      <pointLight position={[1.2, 0.3, 0]} color="#ffe8a0" intensity={2} distance={5} />
      {/* brake lights */}
      {[-0.22, 0.22].map(z => (
        <mesh key={z} position={[-0.82, 0.26, z]}>
          <boxGeometry args={[0.04, 0.07, 0.1]} />
          <meshBasicMaterial color={braking ? '#ff2200' : '#440000'} />
        </mesh>
      ))}
      {braking && <pointLight position={[-1.0, 0.3, 0]} color="#ff2200" intensity={1.5} distance={3} />}
      {/* underglow */}
      <pointLight position={[0, 0.08, 0]} color="#ff5010" intensity={0.5} distance={2.5} />
    </group>
  )
}

/* ── Cinematic follow camera ── */
function FollowCamera({ carStateRef }: { carStateRef: React.MutableRefObject<CarState> }) {
  const { camera } = useThree()
  const camPos = useRef(new THREE.Vector3(0, 8, 14))
  const camTarget = useRef(new THREE.Vector3(0, 0, 0))

  useFrame((_, delta) => {
    const state = carStateRef.current
    const carPos = TRACK_CURVE.getPointAt(state.t)
    const tan = TRACK_CURVE.getTangentAt(state.t)
    const angle = Math.atan2(tan.x, tan.z)

    // behind and above the car
    const dist = 4.5 + Math.abs(state.speed) * 2
    const height = 2.8 + Math.abs(state.speed) * 0.5
    const desired = new THREE.Vector3(
      carPos.x - Math.sin(angle) * dist,
      carPos.y + height,
      carPos.z - Math.cos(angle) * dist
    )
    camPos.current.lerp(desired, delta * 3.5)
    camera.position.copy(camPos.current)

    const lookTarget = new THREE.Vector3(
      carPos.x + Math.sin(angle) * 1.5,
      carPos.y + 0.5,
      carPos.z + Math.cos(angle) * 1.5
    )
    camTarget.current.lerp(lookTarget, delta * 5)
    camera.lookAt(camTarget.current)
  })
  return null
}

/* ── Driving controller ── */
function DrivingController({ carStateRef, brakingRef, keysRef }: {
  carStateRef: React.MutableRefObject<CarState>
  brakingRef: React.MutableRefObject<boolean>
  keysRef: React.MutableRefObject<Set<string>>
}) {
  useFrame((_, delta) => {
    const keys = keysRef.current
    const state = carStateRef.current
    const fwd = keys.has('w') || keys.has('arrowup')
    const bwd = keys.has('s') || keys.has('arrowdown')
    const left = keys.has('a') || keys.has('arrowleft')
    const right = keys.has('d') || keys.has('arrowright')
    const brake = keys.has(' ')
    brakingRef.current = brake

    const accel = 0.28
    const decel = 0.18
    const maxSpeed = 0.006
    const steerSpeed = 2.5

    if (fwd) state.speed = Math.min(state.speed + accel * delta, maxSpeed)
    else if (bwd) state.speed = Math.max(state.speed - accel * delta, -maxSpeed * 0.5)
    else if (brake) state.speed *= (1 - decel * delta * 8)
    else state.speed *= (1 - decel * delta * 3)

    if (Math.abs(state.speed) > 0.0001) {
      const steerAmt = steerSpeed * delta * (state.speed > 0 ? 1 : -1)
      if (left) state.steer = Math.min(state.steer + steerAmt, 1)
      else if (right) state.steer = Math.max(state.steer - steerAmt, -1)
      else state.steer *= (1 - delta * 6)
      state.t = ((state.t + state.speed + state.steer * 0.0008) % 1 + 1) % 1
    } else {
      state.steer *= (1 - delta * 8)
    }
  })
  return null
}

/* ── Atmosphere ── */
function Atmosphere() {
  return (
    <>
      <color attach="background" args={['#050a10']} />
      <fog attach="fog" args={['#050a10', 28, 80]} />
      <hemisphereLight args={['#7090b0', '#0a1810', 1.2]} />
      <directionalLight
        position={[-10, 16, 8]}
        intensity={2.5}
        color="#ffd080"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.002}
      />
      <directionalLight position={[12, 6, -10]} intensity={0.5} color="#3060a0" />
      <ambientLight intensity={0.3} color="#182030" />
      <pointLight position={[0, 4, 0]} color="#00d4c8" intensity={0.35} distance={22} />
    </>
  )
}

/* ── Main export ── */
export interface SceneProps {
  carStateRef: React.MutableRefObject<CarState>
  brakingRef: React.MutableRefObject<boolean>
  keysRef: React.MutableRefObject<Set<string>>
  nearestCp: number
  onNearCp: (cp: number) => void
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
        toneMappingExposure: 1.15,
      }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <PerspectiveCamera makeDefault fov={52} near={0.1} far={120} />
      <Atmosphere />
      <Ground />
      <Infield />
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
      <Sparkles count={60} scale={[40, 8, 30]} size={1.2} speed={0.2} opacity={0.3} color="#00d4c8" position={[0, 4, 0]} />
    </Canvas>
  )
}
