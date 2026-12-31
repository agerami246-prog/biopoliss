import * as THREE from 'three';

type RenderableObject3D = THREE.Object3D & {
  geometry?: THREE.BufferGeometry;
  material?: THREE.Material | THREE.Material[];
};

function isTextureLike(value: unknown): value is THREE.Texture {
  return (
    value !== null &&
    typeof value === 'object' &&
    'isTexture' in value &&
    (value as { isTexture?: unknown }).isTexture === true &&
    typeof (value as { dispose?: unknown }).dispose === 'function'
  );
}

function collectMaterialTextures(
  material: THREE.Material,
  textures: Set<THREE.Texture>,
): void {
  const record = material as unknown as Record<string, unknown>;

  for (const key of Object.keys(record)) {
    const value = record[key];
    if (isTextureLike(value)) {
      textures.add(value);
    }
  }

  // Also inspect ShaderMaterial uniforms for attached textures
  if ('uniforms' in record && record.uniforms && typeof record.uniforms === 'object') {
    const uniforms = record.uniforms as Record<string, { value?: unknown } | undefined>;
    for (const key of Object.keys(uniforms)) {
      const uniformValue = uniforms[key]?.value;
      if (isTextureLike(uniformValue)) {
        textures.add(uniformValue);
      } else if (Array.isArray(uniformValue)) {
        for (const item of uniformValue) {
          if (isTextureLike(item)) {
            textures.add(item);
          }
        }
      }
    }
  }
}

/**
 * Recursively traverses a Three.js Object3D subtree (Mesh, InstancedMesh,
 * Line, Points, Sprite) and cleanly disposes every unique BufferGeometry,
 * Material (single or array), and attached Texture to prevent WebGL memory leaks.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const instancedMeshes: THREE.InstancedMesh[] = [];

  root.traverse((obj) => {
    const candidate = obj as RenderableObject3D;

    if ((obj as THREE.InstancedMesh).isInstancedMesh) {
      instancedMeshes.push(obj as THREE.InstancedMesh);
    }

    if (
      candidate.geometry &&
      typeof candidate.geometry.dispose === 'function'
    ) {
      geometries.add(candidate.geometry);
    }

    if (candidate.material) {
      if (Array.isArray(candidate.material)) {
        for (const mat of candidate.material) {
          if (mat) {
            materials.add(mat);
            collectMaterialTextures(mat, textures);
          }
        }
      } else {
        materials.add(candidate.material);
        collectMaterialTextures(candidate.material, textures);
      }
    }
  });

  // Dispose in safe dependency order: textures -> materials -> instanced buffers -> geometries
  textures.forEach((texture) => {
    texture.dispose();
  });

  materials.forEach((material) => {
    material.dispose();
  });

  for (const instancedMesh of instancedMeshes) {
    if (typeof instancedMesh.dispose === 'function') {
      instancedMesh.dispose();
    }
  }

  geometries.forEach((geometry) => {
    geometry.dispose();
  });

  root.clear();
}
