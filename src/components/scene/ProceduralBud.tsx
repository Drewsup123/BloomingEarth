import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

type ProceduralBudProps = {
  autoRotate?: boolean
  rotationSpeed?: number
}

function createCalyxGeometry() {
  const geo = new THREE.SphereGeometry(0.2, 20, 16)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const taper = 1 + Math.max(0, y) * 0.85
    const flatten = 1 - Math.abs(y) * 0.18
    pos.setXYZ(i, x * flatten * 1.05, y * taper, z * flatten * 0.95)
  }
  geo.computeVertexNormals()
  return geo
}

function createLeafShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.45)
  shape.bezierCurveTo(0.08, -0.2, 0.22, 0.05, 0.18, 0.35)
  shape.bezierCurveTo(0.12, 0.55, 0.04, 0.7, 0, 0.85)
  shape.bezierCurveTo(-0.04, 0.7, -0.12, 0.55, -0.18, 0.35)
  shape.bezierCurveTo(-0.22, 0.05, -0.08, -0.2, 0, -0.45)
  const geo = new THREE.ShapeGeometry(shape, 12)
  geo.center()
  return geo
}

function SugarLeaf({
  position,
  rotation,
  scale = 1,
  color,
  geometry,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  scale?: number
  color: string
  geometry: THREE.ShapeGeometry
}) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} geometry={geometry}>
      <meshStandardMaterial
        color={color}
        side={THREE.DoubleSide}
        roughness={0.48}
        metalness={0.04}
        emissive="#0a2418"
        emissiveIntensity={0.12}
      />
    </mesh>
  )
}

export function ProceduralBud({ autoRotate = false, rotationSpeed = 0.15 }: ProceduralBudProps) {
  const group = useRef<THREE.Group>(null)
  const calyxGeo = useMemo(() => createCalyxGeometry(), [])
  const leafGeo = useMemo(() => createLeafShape(), [])

  const clusters = useMemo(() => {
    const items: Array<{
      position: [number, number, number]
      scale: number
      color: string
      rot: [number, number, number]
    }> = []
    const colors = ['#1a4d32', '#246b45', '#2f7a4f', '#1f5c3a', '#3d8f5c', '#164a30']
    for (let i = 0; i < 56; i += 1) {
      const t = i / 56
      const y = -0.62 + t * 1.45
      const radius = 0.12 + Math.sin(t * Math.PI) * 0.48
      const angle = i * 2.399
      const scaleJitter = 0.48 + ((i * 37) % 50) / 100
      items.push({
        position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        scale: scaleJitter,
        color: colors[i % colors.length],
        rot: [((i * 17) % 20) / 40, angle, ((i * 11) % 20) / 50],
      })
    }
    return items
  }, [])

  const trichomes = useMemo(() => {
    const points: number[] = []
    for (let i = 0; i < 260; i += 1) {
      const y = -0.5 + ((i * 47) % 130) / 100
      const radius =
        0.16 + Math.sin(((y + 0.5) / 1.3) * Math.PI) * 0.52 + ((i * 13) % 8) / 100
      const angle = ((i * 2.399) % (Math.PI * 2)) + i * 0.13
      points.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    return geo
  }, [])

  useFrame((_, delta) => {
    if (!autoRotate || !group.current) return
    group.current.rotation.y += delta * rotationSpeed
  })

  return (
    <group ref={group} dispose={null}>
      <mesh castShadow position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.035, 0.06, 1.55, 12]} />
        <meshStandardMaterial color="#24382a" roughness={0.9} />
      </mesh>

      {clusters.map((cluster, index) => (
        <mesh
          key={index}
          geometry={calyxGeo}
          position={cluster.position}
          rotation={cluster.rot}
          scale={cluster.scale}
          castShadow
        >
          <meshStandardMaterial
            color={cluster.color}
            roughness={0.38}
            metalness={0.12}
            emissive="#082016"
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}

      <SugarLeaf
        geometry={leafGeo}
        position={[0.62, 0.05, 0.12]}
        rotation={[0.35, 0.35, -1.05]}
        color="#3f8f5a"
        scale={1.05}
      />
      <SugarLeaf
        geometry={leafGeo}
        position={[-0.58, -0.05, 0.18]}
        rotation={[-0.25, 0.55, 1.15]}
        color="#2f6b45"
        scale={0.92}
      />
      <SugarLeaf
        geometry={leafGeo}
        position={[0.12, 0.42, -0.58]}
        rotation={[0.75, -0.35, 0.15]}
        color="#4a9a62"
        scale={0.78}
      />
      <SugarLeaf
        geometry={leafGeo}
        position={[-0.22, -0.28, 0.58]}
        rotation={[-0.55, 0.25, 0.45]}
        color="#357a4c"
        scale={0.82}
      />
      <SugarLeaf
        geometry={leafGeo}
        position={[0.35, 0.55, 0.25]}
        rotation={[0.2, -0.6, -0.5]}
        color="#458a58"
        scale={0.55}
      />

      <points geometry={trichomes}>
        <pointsMaterial
          color="#eef8ef"
          size={0.016}
          sizeAttenuation
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </points>
    </group>
  )
}
