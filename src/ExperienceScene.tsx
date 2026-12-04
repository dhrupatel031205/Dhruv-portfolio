import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, MeshReflectorMaterial, PerspectiveCamera, Sparkles } from '@react-three/drei'
import { useRef, useMemo, useEffect } from 'react'
import * as THREE from 'three'

/* ── track path (rounded rectangle) ── */
function buildTrackCurve() {
  const W = 16, H = 9, R = 3
  const shape = new THREE.Shape()
  shape.moveTo(-W / 2 + R, -H / 2)
  shape.lineTo(W / 2 - R, -H / 2); shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R)
  shape.lineTo(W / 2, H / 2 - R); shape.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2)
  shape.lineTo(-W / 2 + R, H / 2); shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R)
  shape.lineTo(-W / 2, -H / 2 + R); shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2)
  const pts = shape.getPoints(160).map(p => new THREE.Vector3(p.x, 0, p.y))
  return new THREE.CatmullRomCurve3(pts, true)
}

const TRACK_CURVE = buildTrackCurve()

/* car positions at checkpoints */
const CP_T = [0.0, 0.25, 0.5, 0.75]

function getCarTransform(t: number) {
  const pos = TRACK_CURVE.getPointAt(t)
  const tan = TRACK_CURVE.getTangentAt(t)
  const angle = Math.atan2(tan.x, tan.z)
  return { pos, angle }
}

/* ── Ground ── */
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
      <planeGeometry args={[120, 80]} />
      <MeshReflectorMaterial
        blur={[300, 100]}
        resolution={512}
        mixBlur={0.8}
        mixStrength={20}
        roughness={1}
        depthScale={1.2}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#0d1a22"
        metalness={0.5}
        mirror={0}
      />
    </mesh>
  )
}

/* ── Infield grass ── */
function Infield() {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(-11, -4); s.lineTo(11, -4); s.quadraticCurveTo(13, 0, 11, 4)
    s.lineTo(-11, 4); s.quadraticCurveTo(-13, 0, -11, -4)
    return s
  }, [])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
      <shapeGeometry args={[shape]} />
      <meshStandardMaterial color="#1a3020" roughness={1} />
    </mesh>
  )
}

/* ── Track surface ── */
function Track() {
  const asphalt = useMemo(() => {
    const geo = new THREE.TubeGeometry(TRACK_CURVE, 300, 2.1, 12, true)
    return geo
  }, [])
  const kerb = useMemo(() => new THREE.TubeGeometry(TRACK_CURVE, 300, 2.35, 8, true), [])
  const outer = useMemo(() => new THREE.TubeGeometry(TRACK_CURVE, 300, 2.6, 8, true), [])
  const center = useMemo(() => new THREE.TubeGeometry(TRACK_CURVE, 300, 0.03, 6, true), [])

  return (
    <group>
      {/* outer verge */}
      <mesh geometry={outer} receiveShadow castShadow>
        <meshStandardMaterial color="#b0a070" roughness={0.95} />
      </mesh>
      {/* kerb */}
      <mesh geometry={kerb} receiveShadow>
        <meshStandardMaterial color="#cc3322" roughness={0.9} />
      </mesh>
      {/* asphalt */}
      <mesh geometry={asphalt} receiveShadow>
        <meshStandardMaterial color="#2a3540" roughness={0.88} metalness={0.05} />
      </mesh>
      {/* center dashes */}
      <mesh geometry={center} position={[0, 0.05, 0]}>
        <meshStandardMaterial color="#c8c0a8" roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ── Start/Finish line ── */
function StartLine() {
  return (
    <group position={[-8.8, 0.08, 0]}>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[0, 0, -0.35 + i * 0.1]}>
          <boxGeometry args={[1.6, 0.04, 0.09]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#111' : '#eee'} />
        </mesh>
      ))}
    </group>
  )
}

/* ── Barriers ── */
function Barriers() {
  const pts = useMemo(() => {
    const shape = new THREE.Shape()
    const W = 19.5, H = 11.5, R = 3.5
    shape.moveTo(-W / 2 + R, -H / 2)
    shape.lineTo(W / 2 - R, -H / 2); shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R)
    shape.lineTo(W / 2, H / 2 - R); shape.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2)
    shape.lineTo(-W / 2 + R, H / 2); shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R)
    shape.lineTo(-W / 2, -H / 2 + R); shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2)
    return shape.getPoints(100)
  }, [])

  return (
    <group>
      {pts.map((p, i) => {
        if (i % 3 !== 0) return null
        const isRed = Math.floor(i / 3) % 2 === 0
        return (
          <mesh key={i} position={[p.x, 0.2, p.y]} castShadow>
            <boxGeometry args={[0.24, 0.42, 0.24]} />
            <meshStandardMaterial color={isRed ? '#cc2a1a' : '#e8e0d0'} roughness={0.9} />
          </mesh>
        )
      })}
    </group>
  )
}

/* ── Trees ── */
function Trees() {
  const trees = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2
      const rx = 14 + (i % 3) * 0.7
      const rz = 8.5 + (i % 4) * 0.5
      return {
        x: Math.cos(a) * rx,
        z: Math.sin(a) * rz,
        h: 0.5 + (i % 5) * 0.15,
        crownH: 1.5 + (i % 4) * 0.2,
        crownR: 0.55 + (i % 3) * 0.12,
        color: ['#2a5a38', '#345e40', '#3a6845', '#2e5235', '#446050'][i % 5],
      }
    })
  }, [])

  return (
    <group>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.14, t.h, 6]} />
            <meshStandardMaterial color="#4a3828" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h + t.crownH / 2, 0]} castShadow>
            <coneGeometry args={[t.crownR, t.crownH, 6]} />
            <meshStandardMaterial color={t.color} roughness={1} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ── Grandstand ── */
function Grandstand() {
  return (
    <group position={[0, 0, -8]}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[6, 0.3, 2]} />
        <meshStandardMaterial color="#3a4a50" roughness={0.85} />
      </mesh>
      {[0, 1, 2, 3].map(i => (
        <mesh key={i} position={[0, 0.42 + i * 0.38, -i * 0.35]} castShadow>
          <boxGeometry args={[5.6, 0.22, 1.4 - i * 0.1]} />
          <meshStandardMaterial color="#2e3d44" roughness={0.9} />
        </mesh>
      ))}
      {/* roof */}
      <mesh position={[0, 1.95, -1.1]}>
        <boxGeometry args={[6.2, 0.12, 0.55]} />
        <meshStandardMaterial color="#c06040" roughness={0.5} />
      </mesh>
      {/* banner */}
      <mesh position={[0, 1.5, -0.95]}>
        <boxGeometry args={[5.2, 0.6, 0.05]} />
        <meshStandardMaterial color="#0a1a28" roughness={0.9} emissive="#0a1a28" />
      </mesh>
      {/* columns */}
      {[-2.4, -1.2, 0, 1.2, 2.4].map(x => (
        <mesh key={x} position={[x, 0.9, -0.95]} castShadow>
          <boxGeometry args={[0.1, 1.8, 0.1]} />
          <meshStandardMaterial color="#4a5a60" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

/* ── Pit Building ── */
function PitBuilding() {
  return (
    <group position={[-1.2, 0, 0.5]}>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 1.8, 1.5]} />
        <meshStandardMaterial color="#1e2e38" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.88, 0]}>
        <boxGeometry args={[3.2, 0.14, 1.7]} />
        <meshStandardMaterial color="#c06040" roughness={0.6} />
      </mesh>
      {/* windows */}
      {[-0.9, 0, 0.9].map(x => (
        <mesh key={x} position={[x, 1.1, 0.78]}>
          <boxGeometry args={[0.44, 0.38, 0.05]} />
          <meshStandardMaterial color="#4a8a9a" roughness={0.1} metalness={0.6} emissive="#1a4a5a" emissiveIntensity={0.4} />
        </mesh>
      ))}
      {/* DP sign */}
      <mesh position={[0, 1.55, 0.79]}>
        <boxGeometry args={[1.2, 0.32, 0.06]} />
        <meshStandardMaterial color="#0a1a22" roughness={0.9} emissive="#00d4c8" emissiveIntensity={0.15} />
      </mesh>
    </group>
  )
}

/* ── Lamp posts ── */
function LampPosts() {
  const positions: [number, number][] = [
    [-8, -5], [-4, -5.5], [0, -5.8], [4, -5.5], [8, -5],
    [8, 5], [4, 5.5], [0, 5.8], [-4, 5.5], [-8, 5],
  ]
  return (
    <group>
      {positions.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <boxGeometry args={[0.07, 2.2, 0.07]} />
            <meshStandardMaterial color="#4a5a60" roughness={0.8} />
          </mesh>
          <mesh position={[0.3, 2.25, 0]}>
            <boxGeometry args={[0.6, 0.05, 0.05]} />
            <meshStandardMaterial color="#4a5a60" roughness={0.8} />
          </mesh>
          <mesh position={[0.6, 2.22, 0]}>
            <boxGeometry args={[0.22, 0.1, 0.14]} />
            <meshStandardMaterial color="#d4c89a" roughness={0.5} emissive="#ffe8b0" emissiveIntensity={0.6} />
          </mesh>
          <pointLight position={[0.6, 2.1, 0]} color="#ffe8b0" intensity={0.8} distance={6} />
        </group>
      ))}
    </group>
  )
}

/* ── Checkpoint markers ── */
const CP_POSITIONS = [
  new THREE.Vector3(-9, 0, 0),
  new THREE.Vector3(0, 0, -5),
  new THREE.Vector3(9, 0, 0),
  new THREE.Vector3(0, 0, 5),
]
const CP_COLORS = ['#78d5d0', '#f5a66d', '#c4e783', '#d8b5f2']

function CheckpointMarkers({ active }: { active: number }) {
  const ringsRef = useRef<THREE.Mesh[]>([])

  useFrame(({ clock }) => {
    ringsRef.current.forEach((ring, i) => {
      if (!ring) return
      const mat = ring.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = i === active
        ? 0.8 + Math.sin(clock.elapsedTime * 3) * 0.4
        : 0.3 + Math.sin(clock.elapsedTime * 1.5 + i) * 0.15
    })
  })

  return (
    <group>
      {CP_POSITIONS.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.7, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 1.4, 8]} />
            <meshStandardMaterial color={CP_COLORS[i]} emissive={CP_COLORS[i]} emissiveIntensity={0.4} />
          </mesh>
          <mesh
            ref={el => { if (el) ringsRef.current[i] = el }}
            position={[0, 1.5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.38, 0.055, 8, 24]} />
            <meshStandardMaterial color={CP_COLORS[i]} emissive={CP_COLORS[i]} emissiveIntensity={0.8} />
          </mesh>
          <pointLight position={[0, 1.6, 0]} color={CP_COLORS[i]} intensity={i === active ? 2.5 : 1.0} distance={5} />
        </group>
      ))}
    </group>
  )
}

/* ── Sports Car ── */
function SportsCar({ carPos, braking }: { carPos: number; braking: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const wheelsRef = useRef<THREE.Mesh[]>([])
  const targetPos = useRef(new THREE.Vector3())
  const targetAngle = useRef(0)
  const currentAngle = useRef(0)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const { pos, angle } = getCarTransform(CP_T[carPos])
    targetPos.current.copy(pos)
    targetAngle.current = angle

    const lerpSpeed = braking ? 3.5 : 2.0
    groupRef.current.position.lerp(targetPos.current, delta * lerpSpeed)

    // smooth angle
    let da = targetAngle.current - currentAngle.current
    if (da > Math.PI) da -= Math.PI * 2
    if (da < -Math.PI) da += Math.PI * 2
    currentAngle.current += da * delta * 4
    groupRef.current.rotation.y = currentAngle.current

    // wheel spin
    const dist = groupRef.current.position.distanceTo(targetPos.current)
    wheelsRef.current.forEach(w => { if (w) w.rotation.x += dist * 1.2 })

    // brake squish
    const s = braking ? 0.93 : 1
    groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), delta * 6)
  })

  return (
    <group ref={groupRef}>
      {/* body */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.6, 0.34, 0.76]} />
        <meshStandardMaterial color="#e8794e" roughness={0.28} metalness={0.3} />
      </mesh>
      {/* nose */}
      <mesh position={[0.84, 0.36, 0]} castShadow>
        <boxGeometry args={[0.4, 0.22, 0.64]} />
        <meshStandardMaterial color="#d96a3e" roughness={0.32} metalness={0.2} />
      </mesh>
      {/* cabin */}
      <mesh position={[-0.06, 0.73, 0]} castShadow>
        <boxGeometry args={[0.6, 0.28, 0.58]} />
        <meshStandardMaterial color="#1a2e35" roughness={0.18} metalness={0.55} />
      </mesh>
      {/* windshield */}
      <mesh position={[0.1, 0.74, 0]}>
        <boxGeometry args={[0.54, 0.22, 0.52]} />
        <meshStandardMaterial color="#2a4a55" roughness={0.08} metalness={0.7} transparent opacity={0.85} />
      </mesh>
      {/* rear wing */}
      <mesh position={[-0.84, 0.72, 0]}>
        <boxGeometry args={[0.18, 0.06, 0.84]} />
        <meshStandardMaterial color="#c05a2e" roughness={0.4} />
      </mesh>
      {[-0.3, 0.3].map(z => (
        <mesh key={z} position={[-0.84, 0.6, z]}>
          <boxGeometry args={[0.06, 0.22, 0.06]} />
          <meshStandardMaterial color="#c05a2e" roughness={0.4} />
        </mesh>
      ))}
      {/* sidepods */}
      {[-0.4, 0.4].map(z => (
        <mesh key={z} position={[0.1, 0.34, z]} castShadow>
          <boxGeometry args={[0.92, 0.18, 0.2]} />
          <meshStandardMaterial color="#d06840" roughness={0.4} metalness={0.15} />
        </mesh>
      ))}
      {/* wheels */}
      {[[-0.5, -0.42], [-0.5, 0.42], [0.5, -0.42], [0.5, 0.42]].map(([xi, zi], i) => (
        <group key={i}>
          <mesh
            ref={el => { if (el) wheelsRef.current[i] = el }}
            position={[xi, 0.21, zi]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.21, 0.21, 0.15, 14]} />
            <meshStandardMaterial color="#0e1518" roughness={0.9} />
          </mesh>
          <mesh position={[xi, 0.21, zi]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.17, 5]} />
            <meshStandardMaterial color="#c8c8c8" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      ))}
      {/* headlights */}
      {[-0.25, 0.25].map(z => (
        <mesh key={z} position={[0.76, 0.42, z]}>
          <boxGeometry args={[0.05, 0.07, 0.13]} />
          <meshBasicMaterial color="#fff5d0" />
        </mesh>
      ))}
      {/* brake lights */}
      {[-0.23, 0.23].map(z => (
        <mesh key={z} position={[-0.81, 0.42, z]}>
          <boxGeometry args={[0.04, 0.07, 0.1]} />
          <meshBasicMaterial color={braking ? '#ff4400' : '#660000'} />
        </mesh>
      ))}
      {/* exhaust glow */}
      <mesh position={[-0.86, 0.38, 0.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.06, 0.12, 6]} />
        <meshBasicMaterial color="#ff6600" />
      </mesh>
      {/* car spotlight */}
      <spotLight
        position={[0, 2.5, 0]}
        angle={Math.PI / 6}
        penumbra={0.5}
        intensity={2}
        color="#ffe8b0"
        distance={8}
        castShadow={false}
      />
    </group>
  )
}

/* ── Cinematic Camera ── */
function CinematicCamera({ carPos, braking }: { carPos: number; braking: boolean }) {
  const { camera } = useThree()
  const camPos = useRef(new THREE.Vector3(0, 18, 22))
  const camTarget = useRef(new THREE.Vector3())
  const carWorldPos = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    const { pos, angle } = getCarTransform(CP_T[carPos])
    carWorldPos.current.copy(pos)

    const lerpSpeed = braking ? 3 : 1.8
    carWorldPos.current.lerp(pos, delta * lerpSpeed)

    const offX = -Math.sin(angle) * 4
    const offZ = -Math.cos(angle) * 4
    const desired = new THREE.Vector3(
      pos.x * 0.1 + offX,
      17 + pos.y * 0.05,
      20 + pos.z * 0.08 + offZ
    )
    camPos.current.lerp(desired, delta * 1.2)
    camera.position.copy(camPos.current)

    const lookAhead = new THREE.Vector3(
      pos.x * 0.05 + Math.sin(angle) * 2,
      0,
      pos.z * 0.05 + Math.cos(angle) * 2
    )
    camTarget.current.lerp(lookAhead, delta * 1.8)
    camera.lookAt(camTarget.current)
  })

  return null
}

/* ── Atmosphere ── */
function Atmosphere() {
  return (
    <>
      <fog attach="fog" args={['#0a1520', 30, 90]} />
      <hemisphereLight args={['#b8d8e8', '#1a2a1a', 1.6]} />
      <directionalLight
        position={[-10, 18, 8]}
        intensity={3.5}
        color="#ffd8a0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.001}
      />
      <directionalLight position={[12, 8, -6]} intensity={0.8} color="#6090c0" />
      <ambientLight intensity={0.5} color="#203040" />
    </>
  )
}

/* ── Main exported component ── */
type Props = { carPos: number; braking: boolean }

export default function ExperienceScene({ carPos, braking }: Props) {
  return (
    <Canvas
      shadows
      gl={{
        antialias: window.innerWidth > 700,
        powerPreference: 'high-performance',
        outputColorSpace: THREE.SRGBColorSpace,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.35,
      }}
      style={{ position: 'absolute', inset: 0 }}
      aria-label="Interactive 3D racing circuit"
    >
      <PerspectiveCamera makeDefault fov={42} near={0.1} far={120} position={[0, 18, 22]} />
      <CinematicCamera carPos={carPos} braking={braking} />
      <Atmosphere />

      <Ground />
      <Infield />
      <Track />
      <StartLine />
      <Barriers />
      <Trees />
      <Grandstand />
      <PitBuilding />
      <LampPosts />
      <CheckpointMarkers active={carPos} />
      <SportsCar carPos={carPos} braking={braking} />

      <Sparkles
        count={60}
        scale={[40, 8, 30]}
        size={1.2}
        speed={0.3}
        opacity={0.4}
        color="#00d4c8"
        position={[0, 4, 0]}
      />
    </Canvas>
  )
}
