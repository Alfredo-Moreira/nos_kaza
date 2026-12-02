// Image-based light from a sky dome made in code (nothing downloaded), shared by the site
// (HouseScene) and the dev-only model lab, so close-ups there reflect what the site does.
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";

/** A sky dome for image-based light: blue overhead, a pale horizon, warm sand below. */
function skyDome() {
  const scene = new THREE.Scene();
  const geometry = new THREE.SphereGeometry(10, 48, 24);
  // a pale sky: shade inside the opened floors stays neutral, only a little cool
  const stops: Array<[number, string]> = [[-1, "#7d705f"], [-0.12, "#c9b79b"], [0, "#efefeb"], [0.18, "#d4e0ea"], [1, "#94b4d4"]];
  const pos = geometry.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 10;
    const j = Math.max(1, stops.findIndex(([at]) => at >= y));
    const [a, ca] = stops[j - 1], [b, cb] = stops[j];
    c.set(ca).lerp(new THREE.Color(cb), Math.min(1, Math.max(0, (y - a) / (b - a))));
    c.toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  return scene;
}

/** Image-based light from a sky dome made here (nothing downloaded): shaded walls take the
 * sky's cool light and the sand's warm bounce, and glass, steel, mirrors and car paint
 * reflect a sky. Made once; moving the sun only changes its intensity. */
export function SkyLight({ intensity }: { intensity: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const dome = skyDome();
    const env = pmrem.fromScene(dome, 0.02).texture;
    dome.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
    });
    scene.environment = env;
    return () => {
      if (scene.environment === env) scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  useEffect(() => {
    scene.environmentIntensity = intensity;
  }, [scene, intensity]);
  return null;
}
