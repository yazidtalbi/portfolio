export function Desk() {
  return (
    <group>
      <mesh receiveShadow castShadow position={[0, -1.32, -0.06]}>
        <boxGeometry args={[8.5, 0.42, 3.15]} />
        <meshStandardMaterial color="#775337" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, -1.76, -0.25]}>
        <boxGeometry args={[9.4, 0.52, 3.65]} />
        <meshStandardMaterial color="#5b3d2a" roughness={0.98} />
      </mesh>
    </group>
  )
}
