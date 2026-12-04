import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Sparkles } from '@react-three/drei'
import { useRef, useMemo } from 'react'
import * as THREE from 'three'

/* ── track path ── */
function buildTrackCurve() {
  const W = 14, H = 8, R = 2.5
  const shape = new THREE.Shape()
  shape.moveTo(-W / 2 + R, -H / 2)
  shape.lineTo(W / 2 - R, -H / 2)
  shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R)
  shape.lineTo(W / 2, H / 2 - R)
  shape.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2)
  shape.lineTo(-W / 2 + R, H / 2)
  shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R)
  shape.lineTo(-W / 2, -H / 2 + R)
  shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2)
  const pts = shape.getPoints(200).map(p => new THREE.Vector3(p.x, 0, p.y))
  return new THREE.CatmullRomCurve3(pts, true)
}

const TRACK_CURVE = buildTrackCurve()
const CP_T = [0.0, 0.25, 0.5, 0.75]

function getCarTransform(t: number) {
  const pos = TRACK_CURVE.getPointAt(t)
  const tan = TRACK_CURVE.getTangentAt(t)
  const angle = Math.atan2(tan.x, tan.z)
  return { pos, angle }
}

/* ── flat road surface using ExtrudeGeometry along path ── */
function Track() {
  const { roadGeo, kerbGeo, outerGeo, centerGeo } = useMemo(() => {
    const pts = TRACK_CURVE.getPoints(300)

    function makeRoadStrip(halfW: number, yOffset: number) {
      const verts: number[] = []
      const indices: number[] = []
      for (let i = 0; i <= pts.length; i++) {
        const cur = pts[i % pts.length]
        const next = pts[(i + 1) % pts.length]
        const tan = new THREE.Vector3().subVectors(next, cur).normalize()
        const right = new THREE.Vector3(-tan.z, 0, tan.x)
        const l = new THREE.Vector3().copy(cur).addScaledVector(right, -halfW)
        const r = new THREE.Vector3().copy(cur).addScaledVector(right, halfW)
        verts.push(l.x, yOffset, l.z, r.x, yOffset, r.z)
        if (i < pts.length) {
          const b = i * 2
          indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2)
        }
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      return geo
    }

    return {
      outerGeo: makeRoadStrip(2.8, 0.00),
      kerbGeo: makeRoadStrip(2.5, 0.01),
      roadGeo: makeRoadStrip(2.0, 0.02),
      centerGeo: makeRoadStrip(0.04, 0.04),
    }
  }, [])

  return (
    <group>
      <mesh geometry={outerGeo} receiveShadow>
        <meshStandardMaterial color="#8a7a58" roughness={1} />
      </mesh>
      <mesh geometry={kerbGeo} receiveShadow>
        <meshStandardMaterial color="#c03020" roughness={0.9} />
      </mesh>
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial color="#1e2830" roughness={0.92} metalness={0.08} />
      </mesh>
      <mesh geometry={centerGeo}>
        <meshStandardMaterial color="#c8c0a0" roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ── ground ── */
function Ground() {
  const infieldShape = useMemo(() => {
    const s = new THREE.Shape()
    const W = 10, H = 5.5, R = 2
    s.moveTo(-W / 2 + R, -H / 2)
    s.lineTo(W / 2 - R, -H / 2)
    s.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R)
    s.lineTo(W / 2, H / 2 - R)
    s.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2)
    s.lineTo(-W / 2 + R, H / 2)
    s.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R)
    s.lineTo(-W / 2, -H / 2 + R)
    s.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2)
    return s
  }, [])

  return (
    <>
      {/* outer ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[100, 70]} />
        <meshStandardMaterial color="#0e1a14" roughness={1} />
      </mesh>
      {/* infield grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <shapeGeometry args={[infieldShape]} />
        <meshStandardMaterial color="#162018" roughness={1} />
      </mesh>
    </>
  )
}

/* ── start/finish line ── */
function StartLine() {
  return (
    <group position={[-7.6, 0.03, 0]} rotation={[0, 0, 0]}>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[0, 0, -0.45 + i * 0.1]}>
          <boxGeometry args={[0.08, 0.02, 0.09]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#111' : '#eee'} />
        </mesh>
      ))}
    </group>
  )
}

/* ── barriers ── */
function Barriers() {
  const pts = useMemo(() => {
    const shape = new THREE.Shape()
    const W = 17, H = 10.5, R = 3.2
    shape.moveTo(-W / 2 + R, -H / 2)
    shape.lineTo(W / 2 - R, -H / 2)
    shape.quadraticCurveTo(W / 2, -H / 2, W / 2, -H / 2 + R)
    shape.lineTo(W / 2, H / 2 - R)
    shape.quadraticCurveTo(W / 2, H / 2, W / 2 - R, H / 2)
    shape.lineTo(-W / 2 + R, H / 2)
    shape.quadraticCurveTo(-W / 2, H / 2, -W / 2, H / 2 - R)
    shape.lineTo(-W / 2, -H / 2 + R)
    shape.quadraticCurveTo(-W / 2, -H / 2, -W / 2 + R, -H / 2)
    return shape.getPoints(90)
  }, [])

  return (
    <group>
      {pts.map((p, i) => {
        if (i % 3 !== 0) return null
        const isRed = Math.floor(i / 3) % 2 === 0
        return (
          <mesh key={i} position={[p.x, 0.18, p.y]} castShadow>
            <boxGeometry args={[0.22, 0.36, 0.22]} />
            <meshStandardMaterial color={isRed ? '#c02010' : '#ddd8cc'} roughness={0.9} />
          </mesh>
        )
      })}
    </group>
  )
}

/* ── trees ── */
function Trees() {
  const trees = useMemo(() =>
    Array.from({ length: 52 }, (_, i) => {
      const a = (i / 52) * Math.PI * 2
      const rx = 12.5 + (i % 3) * 0.8
      const rz = 7.5 + (i % 4) * 0.6
      return {
        x: Math.cos(a) * rx,
        z: Math.sin(a) * rz,
        h: 0.4 + (i % 5) * 0.14,
        ch: 1.4 + (i % 4) * 0.22,
        cr: 0.5 + (i % 3) * 0.1,
        col: ['#1e4a2c', '#284e34', '#2e5838', '#243e28', '#344a3c'][i % 5],
      }
    }), [])

  return (
    <group>
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.13, t.h, 5]} />
            <meshStandardMaterial color="#3a2818" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h + t.ch / 2, 0]} castShadow>
            <coneGeometry args={[t.cr, t.ch, 6]} />
            <meshStandardMaterial color={t.col} roughness={1} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ── grandstand ── */
function Grandstand() {
  return (
    <group position={[0, 0, -7.5]}>
      {[0, 1, 2, 3].map(i => (
        <mesh key={i} position={[0, 0.3 + i * 0.36, -i * 0.32]} castShadow receiveShadow>
          <boxGeometry args={[5.5, 0.2, 1.3 - i * 0.08]} />
          <meshStandardMaterial color="#263440" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 1.82, -1.05]}>
        <boxGeometry args={[5.9, 0.1, 0.5]} />
        <meshStandardMaterial color="#b05030" roughness={0.5} />
      </mesh>
      {[-2.2, -1.1, 0, 1.1, 2.2].map(x => (
        <mesh key={x} position={[x, 0.85, -0.9]} castShadow>
          <boxGeometry args={[0.09, 1.7, 0.09]} />
          <meshStandardMaterial color="#3a4a54" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

/* ── pit building ── */
function PitBuilding() {
  return (
    <group position={[-1, 0, 0.8]}>
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 1.7, 1.4]} />
        <meshStandardMaterial color="#182430" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <boxGeometry args={[3.0, 0.12, 1.6]} />
        <meshStandardMaterial color="#b05030" roughness={0.6} />
      </mesh>
      {[-0.8, 0, 0.8].map(x => (
        <mesh key={x} position={[x, 1.0, 0.72]}>
          <boxGeometry args={[0.4, 0.34, 0.05]} />
          <meshStandardMaterial color="#3a7888" roughness={0.1} metalness={0.6} emissive="#1a3a48" emissiveIntensity={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 1.48, 0.73]}>
        <boxGeometry args={[1.1, 0.28, 0.05]} />
        <meshStandardMaterial color="#060e14" emissive="#00d4c8" emissiveIntensity={0.25} roughness={0.9} />
      </mesh>
    </group>
  )
}

/* ── lamp posts ── */
function LampPosts() {
  const pos: [number, number][] = [
    [-7.5, -4.8], [-3.8, -5.4], [0, -5.7], [3.8, -5.4], [7.5, -4.8],
    [7.5, 4.8], [3.8, 5.4], [0, 5.7], [-3.8, 5.4], [-7.5, 4.8],
  ]
  return (
    <group>
      {pos.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.0, 0]} castShadow>
            <boxGeometry args={[0.06, 2.0, 0.06]} />
            <meshStandardMaterial color="#3a4a54" roughness={0.8} />
          </mesh>
          <mesh position={[0.28, 2.1, 0]}>
            <boxGeometry args={[0.55, 0.05, 0.05]} />
            <meshStandardMaterial color="#3a4a54" roughness={0.8} />
          </mesh>
          <mesh position={[0.55, 2.08, 0]}>
            <boxGeometry args={[0.2, 0.09, 0.12]} />
            <meshStandardMaterial color="#d0c090" roughness={0.5} emissive="#ffe090" emissiveIntensity={0.8} />
          </mesh>
          <pointLight position={[0.55, 2.0, 0]} color="#ffe090" intensity={1.2} distance={7} />
        </group>
      ))}
    </group>
  )
}

/* ── checkpoint markers ── */
const CP_POS = [
  new THREE.Vector3(-8.2, 0, 0),
  new THREE.Vector3(0, 0, -4.8),
  new THREE.Vector3(8.2, 0, 0),
  new THREE.Vector3(0, 0, 4.8),
]
const CP_COLORS = ['#78d5d0', '#f5a66d', '#c4e783', '#d8b5f2']

function CheckpointMarkers({ active }: { active: number }) {
  const ringsRef = useRef<(THREE.Mesh | null)[]>([])

  useFrame(({ clock }) => {
    ringsRef.current.forEach((ring, i) => {
      if (!ring) return
      const mat = ring.material as THREE.MeshStandardMaterial
      mat.emissiveIntensity = i === active
        ? 1.0 + Math.sin(clock.elapsedTime * 3.5) * 0.5
        : 0.25 + Math.sin(clock.elapsedTime * 1.2 + i) * 0.1
    })
  })

  return (
    <group>
      {CP_POS.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.09, 1.3, 8]} />
            <meshStandardMaterial color={CP_COLORS[i]} emissive={CP_COLORS[i]} emissiveIntensity={0.5} />
          </mesh>
          <mesh
            ref={el => { ringsRef.current[i] = el }}
            position={[0, 1.4, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.36, 0.05, 8, 24]} />
            <meshStandardMaterial color={CP_COLORS[i]} emissive={CP_COLORS[i]} emissiveIntensity={0.8} />
          </mesh>
          <pointLight
            position={[0, 1.5, 0]}
            color={CP_COLORS[i]}
            intensity={i === active ? 3 : 1.2}
            distance={5}
          />
        </group>
      ))}
    </group>
  )
}

/* ── sports car ── */
function SportsCar({ carPos, braking }: { carPos: number; braking: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const wheelsRef = useRef<(THREE.Mesh | null)[]>([])
  const currentAngle = useRef(0)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const { pos, angle } = getCarTransform(CP_T[carPos])

    groupRef.current.position.lerp(pos, delta * (braking ? 4 : 2.2))

    let da = angle - currentAngle.current
    if (da > Math.PI) da -= Math.PI * 2
    if (da < -Math.PI) da += Math.PI * 2
    currentAngle.current += da * delta * 5
    groupRef.current.rotation.y = currentAngle.current

    const dist = groupRef.current.position.distanceTo(pos)
    wheelsRef.current.forEach(w => { if (w) w.rotation.x += dist * 1.5 })

    const s = braking ? 0.94 : 1
    groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), delta * 7)
  })

  return (
    <group ref={groupRef} position={[...getCarTransform(0).pos.toArray()] as [number, number, number]}>
      {/* main body */}
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[1.5, 0.28, 0.7]} />
        <meshStandardMaterial color="#e07040" roughness={0.25} metalness={0.35} />
      </mesh>
      {/* nose */}
      <mesh position={[0.78, 0.22, 0]} castShadow>
        <boxGeometry args={[0.36, 0.18, 0.58]} />
        <meshStandardMaterial color="#c86030" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* cabin */}
      <mesh position={[-0.05, 0.54, 0]} castShadow>
        <boxGeometry args={[0.55, 0.24, 0.52]} />
        <meshStandardMaterial color="#141e24" roughness={0.15} metalness={0.6} />
      </mesh>
      {/* windshield */}
      <mesh position={[0.1, 0.55, 0]}>
        <boxGeometry args={[0.48, 0.2, 0.46]} />
        <meshStandardMaterial color="#1e3840" roughness={0.05} metalness={0.75} transparent opacity={0.8} />
      </mesh>
      {/* rear wing */}
      <mesh position={[-0.78, 0.56, 0]}>
        <boxGeometry args={[0.16, 0.05, 0.76]} />
        <meshStandardMaterial color="#a84820" roughness={0.4} />
      </mesh>
      {[-0.28, 0.28].map(z => (
        <mesh key={z} position={[-0.78, 0.46, z]}>
          <boxGeometry args={[0.05, 0.18, 0.05]} />
          <meshStandardMaterial color="#a84820" roughness={0.4} />
        </mesh>
      ))}
      {/* sidepods */}
      {[-0.37, 0.37].map(z => (
        <mesh key={z} position={[0.08, 0.22, z]} castShadow>
          <boxGeometry args={[0.85, 0.15, 0.18]} />
          <meshStandardMaterial color="#c86030" roughness={0.4} metalness={0.15} />
        </mesh>
      ))}
      {/* wheels */}
      {[[-0.46, -0.38], [-0.46, 0.38], [0.46, -0.38], [0.46, 0.38]].map(([xi, zi], i) => (
        <group key={i}>
          <mesh
            ref={el => { wheelsRef.current[i] = el }}
            position={[xi, 0.18, zi]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.18, 0.18, 0.13, 12]} />
            <meshStandardMaterial color="#0a1014" roughness={0.9} />
          </mesh>
          <mesh position={[xi, 0.18, zi]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.15, 5]} />
            <meshStandardMaterial color="#b8b8b8" roughness={0.3} metalness={0.85} />
          </mesh>
        </group>
      ))}
      {/* headlights */}
      {[-0.22, 0.22].map(z => (
        <mesh key={z} position={[0.7, 0.28, z]}>
          <boxGeometry args={[0.04, 0.06, 0.11]} />
          <meshBasicMaterial color="#fffae0" />
        </mesh>
      ))}
      {/* brake lights */}
      {[-0.2, 0.2].map(z => (
        <mesh key={z} position={[-0.75, 0.28, z]}>
          <boxGeometry args={[0.04, 0.06, 0.09]} />
          <meshBasicMaterial color={braking ? '#ff3300' : '#550000'} />
        </mesh>
      ))}
      {/* exhaust */}
      <mesh position={[-0.8, 0.24, 0.18]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.05, 0.1, 6]} />
        <meshBasicMaterial color="#ff5500" />
      </mesh>
      {/* glow under car */}
      <pointLight position={[0, 0.1, 0]} color="#ff6020" intensity={0.6} distance={2} />
    </group>
  )
}

/* ── cinematic camera — lower, more dramatic angle ── */
function CinematicCamera({ carPos }: { carPos: number }) {
  const { camera } = useThree()
  const camPos = useRef(new THREE.Vector3(2, 11, 16))
  const camTarget = useRef(new THREE.Vector3(0, 0, 0))

  useFrame((_, delta) => {
    const { pos, angle } = getCarTransform(CP_T[carPos])

    // orbit slightly around the car from above-behind
    const offX = -Math.sin(angle) * 3.5
    const offZ = -Math.cos(angle) * 3.5
    const desired = new THREE.Vector3(
      pos.x * 0.15 + offX,
      10,
      pos.z * 0.12 + offZ + 14
    )
    camPos.current.lerp(desired, delta * 1.0)
    camera.position.copy(camPos.current)

    const lookAt = new THREE.Vector3(
      pos.x * 0.08,
      0.5,
      pos.z * 0.08
    )
    camTarget.current.lerp(lookAt, delta * 1.5)
    camera.lookAt(camTarget.current)
  })

  return null
}

/* ── atmosphere ── */
function Atmosphere() {
  return (
    <>
      <color attach="background" args={['#060c12']} />
      <fog attach="fog" args={['#060c12', 25, 75]} />
      <hemisphereLight args={['#8ab0c8', '#0a1a10', 1.4]} />
      <directionalLight
        position={[-8, 14, 6]}
        intensity={2.8}
        color="#ffd090"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.002}
      />
      <directionalLight position={[10, 6, -8]} intensity={0.6} color="#4070a0" />
      <ambientLight intensity={0.35} color="#1a2830" />
      {/* cyan accent rim light */}
      <pointLight position={[0, 3, 0]} color="#00d4c8" intensity={0.4} distance={20} />
    </>
  )
}

/* ── main export ── */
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
        toneMappingExposure: 1.2,
      }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <PerspectiveCamera makeDefault fov={48} near={0.1} far={100} position={[2, 11, 16]} />
      <CinematicCamera carPos={carPos} />
      <Atmosphere />
      <Ground />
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
        count={50}
        scale={[36, 6, 26]}
        size={1.0}
        speed={0.25}
        opacity={0.35}
        color="#00d4c8"
        position={[0, 3, 0]}
      />
    </Canvas>
  )
}
