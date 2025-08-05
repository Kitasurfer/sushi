'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import * as THREE from 'three';

export const Sushi3D = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Maki Roll */}
      <group position={[-2, 0, 0]}>
        {/* Rice (white cylinder) */}
        <mesh>
          <cylinderGeometry args={[0.8, 0.8, 0.5, 32]} />
          <meshStandardMaterial color="#f5f5f5" />
        </mesh>
        
        {/* Nori (black wrapper) */}
        <mesh>
          <cylinderGeometry args={[0.82, 0.82, 0.52, 32]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        
        {/* Center filling (salmon) */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.48, 16]} />
          <meshStandardMaterial color="#ff6b4a" />
        </mesh>
      </group>

      {/* Nigiri */}
      <group position={[0, 0, 0]}>
        {/* Rice base */}
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[1.2, 0.4, 0.6]} />
          <meshStandardMaterial color="#f5f5f5" />
        </mesh>
        
        {/* Salmon on top */}
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[1.3, 0.2, 0.7]} />
          <meshStandardMaterial color="#ff6b4a" />
        </mesh>
      </group>

      {/* California Roll */}
      <group position={[2, 0, 0]}>
        {/* Rice outside */}
        <mesh>
          <cylinderGeometry args={[0.8, 0.8, 0.5, 32]} />
          <meshStandardMaterial color="#f5f5f5" />
        </mesh>
        
        {/* Orange topping (masago) */}
        <mesh>
          <cylinderGeometry args={[0.81, 0.81, 0.51, 32]} />
          <meshStandardMaterial 
            color="#ff8c00" 
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
        
        {/* Inner nori */}
        <mesh>
          <cylinderGeometry args={[0.6, 0.6, 0.48, 32]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        
        {/* Center filling */}
        <mesh>
          <cylinderGeometry args={[0.4, 0.4, 0.46, 16]} />
          <meshStandardMaterial color="#90EE90" />
        </mesh>
      </group>
    </group>
  );
};
