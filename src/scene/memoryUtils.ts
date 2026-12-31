import * as THREE from 'three';

type RenderableObject3D = THREE.Object3D & {
  geometry?: THREE.BufferGeometry;
  material?: THREE.Material | THREE.Material[];
};

/**
 * Reusable module-level scratch math helpers for zero-GC-allocation per-frame updates.
 */
export const SCRATCH_VEC3 = new THREE.Vector3();
export const SCRATCH_COLOR = new THREE.Color();

const KNOWN_TEXTURE_KEYS = [
  'map',
  'emissiveMap',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'alphaMap',
  'bumpMap',
  'displacementMap',
  'envMap',
  'lightMap',
  'specularMap',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatRoughnessMap',
  'transmissionMap',
  'thicknessMap',
  'sheenColorMap',
  'sheenRoughnessMap',
] as const;

function isTextureLike(value: unknown): value is THREE.Texture {
  return (
    value !== null &&
    typeof value === 'object' &&
    'isTexture' in value &&
    (value as { isTexture?: unknown }).isTexture === true &&
    typeof (value as { dispose?: unknown }).dispose === 'function'
  );
}

function isObject3DLike(value: unknown): value is THREE.Object3D {
  return (
    value !== null &&
    typeof value === 'object' &&
    'isObject3D' in value &&
    (value as { isObject3D?: unknown }).isObject3D === true
  );
}

function collectDynamicRefObjects(
  value: unknown,
  dynamicNodes: Set<THREE.Object3D>,
  visited: Set<unknown>,
  depth = 0,
): void {
  if (
    value === null ||
    typeof value !== 'object' ||
    depth > 5 ||
    visited.has(value)
  ) {
    return;
  }

  if (isObject3DLike(value)) {
    dynamicNodes.add(value);
    return;
  }

  if (
    isTextureLike(value) ||
    ('isMaterial' in value && (value as { isMaterial?: unknown }).isMaterial === true) ||
    ('isBufferGeometry' in value &&
      (value as { isBufferGeometry?: unknown }).isBufferGeometry === true) ||
    ArrayBuffer.isView(value)
  ) {
    return;
  }

  visited.add(value);

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectDynamicRefObjects(value[i], dynamicNodes, visited, depth + 1);
    }
    return;
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  for (let i = 0; i < keys.length; i += 1) {
    collectDynamicRefObjects(record[keys[i]], dynamicNodes, visited, depth + 1);
  }
}

/**
 * Traverses a Three.js Object3D hierarchy, freezes static meshes/nodes
 * (`userData.isStatic === true` or meshes without dynamic transform animation
 * referenced in `root.userData`), calls `updateMatrix()`, and sets
 * `matrixAutoUpdate = false` to eliminate redundant per-frame matrix math on mobile CPUs.
 */
export function freezeStaticTransforms(root: THREE.Object3D): void {
  const dynamicTransformNodes = new Set<THREE.Object3D>();
  const visited = new Set<unknown>();

  if (root.userData && typeof root.userData === 'object') {
    collectDynamicRefObjects(root.userData, dynamicTransformNodes, visited, 0);
  }

  root.traverse((node) => {
    node.updateMatrix();

    if (node === root) {
      return;
    }

    const userData = node.userData as
      | { isStatic?: boolean; isDynamic?: boolean }
      | undefined;

    if (userData?.isStatic === true) {
      node.matrixAutoUpdate = false;
      return;
    }

    if (
      userData?.isStatic === false ||
      userData?.isDynamic === true ||
      dynamicTransformNodes.has(node)
    ) {
      node.matrixAutoUpdate = true;
      return;
    }

    node.matrixAutoUpdate = false;
  });

  root.updateMatrixWorld(true);
}

function collectMaterialTextures(
  material: THREE.Material,
  textures: Set<THREE.Texture>,
): void {
  const record = material as unknown as Record<string, unknown>;

  for (const key of KNOWN_TEXTURE_KEYS) {
    const tex = record[key];
    if (isTextureLike(tex)) {
      textures.add(tex);
    }
  }

  for (const key of Object.keys(record)) {
    const value = record[key];
    if (isTextureLike(value)) {
      textures.add(value);
    }
  }

  // Also inspect ShaderMaterial / RawShaderMaterial uniforms for attached textures
  if (
    'uniforms' in record &&
    record.uniforms &&
    typeof record.uniforms === 'object'
  ) {
    const uniforms = record.uniforms as Record<
      string,
      { value?: unknown } | undefined
    >;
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
 * Material (single or array), and attached Texture (`map`, `emissiveMap`,
 * `normalMap`, etc.) to prevent WebGL VRAM leaks on mobile and desktop.
 */
export function disposeObject3D(obj: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const instancedMeshes: THREE.InstancedMesh[] = [];

  obj.traverse((node) => {
    const candidate = node as RenderableObject3D;

    if ((node as THREE.InstancedMesh).isInstancedMesh) {
      instancedMeshes.push(node as THREE.InstancedMesh);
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

  obj.clear();
}
