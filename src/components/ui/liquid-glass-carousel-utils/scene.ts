import * as THREE from "three";

/** Una tarjeta de la fila: el plano y la textura que tiene puesta. */
export interface PoolItem {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  srcIndex: number;
  boundTex: THREE.Texture | null;
}

/** Lienzo WebGL a pantalla completa dentro de `mount`; `null` si el navegador no tiene WebGL. */
export function createRenderer(
  mount: HTMLElement,
  width: number,
  height: number,
  background: THREE.Color,
  pixelRatio: number,
): THREE.WebGLRenderer | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  } catch {
    return null;
  }
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height);
  renderer.setClearColor(background, 1);
  Object.assign(renderer.domElement.style, {
    display: "block",
    width: "100%",
    height: "100%",
    touchAction: "none",
    userSelect: "none",
  });
  renderer.domElement.setAttribute("aria-hidden", "true");
  mount.appendChild(renderer.domElement);
  return renderer;
}

/** Cámara ortográfica en px, con el origen en el centro del lienzo. */
export function createPixelCamera(width: number, height: number): THREE.OrthographicCamera {
  const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, -100, 100);
  camera.position.z = 10;
  return camera;
}

export function resizePixelCamera(camera: THREE.OrthographicCamera, width: number, height: number) {
  camera.left = -width / 2;
  camera.right = width / 2;
  camera.top = height / 2;
  camera.bottom = -height / 2;
  camera.updateProjectionMatrix();
}

/** `repeats` copias de cada tarjeta, para que la fila se vea infinita; todas comparten las esquinas redondeadas. */
export function createCardPool(
  scene: THREE.Scene,
  count: number,
  repeats: number,
  alphaMap: THREE.Texture,
): PoolItem[] {
  const pool: PoolItem[] = [];
  for (let r = 0; r < repeats; r++) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, alphaMap });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), mat);
      mesh.visible = false;
      scene.add(mesh);
      pool.push({ mesh, mat, srcIndex: i, boundTex: null });
    }
  }
  return pool;
}

export function disposeCardPool(pool: readonly PoolItem[]) {
  for (const item of pool) {
    item.mesh.geometry.dispose();
    item.mat.dispose();
  }
}
