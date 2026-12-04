import * as THREE from 'three'

export function buildTrackCurve() {
  const W = 16, H = 9, R = 3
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
  const pts = shape.getPoints(240).map(p => new THREE.Vector3(p.x, 0, p.y))
  return new THREE.CatmullRomCurve3(pts, true)
}

export const TRACK = buildTrackCurve()
export const TRACK_LEN = TRACK.getLength()

export function makeRoadStrip(
  curve: THREE.CatmullRomCurve3,
  halfW: number,
  yOff: number,
  segments = 320
) {
  const pts = curve.getPoints(segments)
  const verts: number[] = []
  const indices: number[] = []
  const uvs: number[] = []

  for (let i = 0; i <= pts.length; i++) {
    const cur = pts[i % pts.length]
    const next = pts[(i + 1) % pts.length]
    const tan = new THREE.Vector3().subVectors(next, cur).normalize()
    const right = new THREE.Vector3(-tan.z, 0, tan.x)
    const l = new THREE.Vector3().copy(cur).addScaledVector(right, -halfW)
    const r = new THREE.Vector3().copy(cur).addScaledVector(right, halfW)
    const u = i / pts.length
    verts.push(l.x, yOff, l.z, r.x, yOff, r.z)
    uvs.push(0, u * 20, 1, u * 20)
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

export interface CarState {
  t: number
  speed: number
  steer: number
  angle: number
  pos: THREE.Vector3
  wheelRot: number
}

export function createCarState(): CarState {
  const pos = TRACK.getPointAt(0)
  return { t: 0, speed: 0, steer: 0, angle: 0, pos: pos.clone(), wheelRot: 0 }
}

export function updateCar(
  state: CarState,
  keys: { fwd: boolean; back: boolean; left: boolean; right: boolean; brake: boolean },
  delta: number
): CarState {
  const MAX_SPEED = 5.5
  const ACCEL = 3.5
  const BRAKE_FORCE = 7.0
  const FRICTION = 2.0
  const STEER_SPEED = 3.2
  const STEER_RETURN = 4.5

  let { t, speed, steer, angle, wheelRot } = state

  if (keys.fwd) speed = Math.min(speed + ACCEL * delta, MAX_SPEED)
  else if (keys.back) speed = Math.max(speed - ACCEL * delta, -MAX_SPEED * 0.45)
  else speed *= Math.max(0, 1 - FRICTION * delta)

  if (keys.brake) speed *= Math.max(0, 1 - BRAKE_FORCE * delta)

  if (keys.left) steer = Math.max(steer - STEER_SPEED * delta, -1)
  else if (keys.right) steer = Math.min(steer + STEER_SPEED * delta, 1)
  else steer *= Math.max(0, 1 - STEER_RETURN * delta)

  t = ((t + (speed * delta) / TRACK_LEN) % 1 + 1) % 1

  const pos = TRACK.getPointAt(t)
  const tan = TRACK.getTangentAt(t)
  const baseAngle = Math.atan2(tan.x, tan.z)
  const right = new THREE.Vector3(-tan.z, 0, tan.x)
  const lateralOffset = steer * 0.85 * Math.min(Math.abs(speed) / MAX_SPEED, 1)
  pos.addScaledVector(right, lateralOffset)

  angle = baseAngle + steer * 0.2 * Math.sign(speed)
  wheelRot += speed * delta * 3.5

  return { t, speed, steer, angle, pos, wheelRot }
}
