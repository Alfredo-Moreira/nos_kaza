// Room names over an isolated floor, as plain DOM labels that follow the 3D model.
//
// Not drei's <Html>: each of those owns a separate React root on its own <div>, and
// re-creates that root on the same <div> whenever its effect re-runs (its DOM target
// changing as R3F connects events, or StrictMode's re-mount). The old root's unmount is
// deferred while React is rendering, the new root's first commit clears the shared <div>,
// and the old root's later unmount then fails: "NotFoundError: Failed to execute
// 'removeChild' on 'Node'" when the 3D view closed (3D -> Plan, or "All designs").
// These labels are created and removed imperatively, so there is no root to race.
//
// Sizing and stacking match the drei settings they replace: centred, distanceFactor 14,
// z-index from 20 (near) to 0 (far). The CSS for .room-label lives in styles.css.
// With `onPick`, each label is a button that opens its room's card (viewer/RoomInfo.tsx).
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { type Group, type PerspectiveCamera, Vector3 } from "three";

export interface RoomLabel {
  id: string;
  text: string;
  /** Position in the floor's own coordinates (metres). */
  at: [number, number, number];
}

const DISTANCE_FACTOR = 14;
const Z_NEAR = 20;
const Z_FAR = 0;

const world = new Vector3();
const cam = new Vector3();

interface Props {
  labels: RoomLabel[];
  onPick?: (id: string) => void;
  /** The room whose card is open: its label is marked pressed. */
  active?: string;
}

export function RoomLabels({ labels, onPick, active }: Props) {
  const anchor = useRef<Group>(null);
  const gl = useThree((s) => s.gl);
  const nodes = useRef<{ el: HTMLDivElement; local: Vector3; id: string; label: HTMLElement }[]>([]);
  // Rebuild only when the labels themselves change (ids, names or places), or turn into buttons.
  const key = JSON.stringify(labels) + (onPick ? "+pick" : "");
  const pick = useRef(onPick);
  pick.current = onPick;

  useLayoutEffect(() => {
    const host = gl.domElement.parentElement;
    if (!host) return;
    const layer = document.createElement("div");
    layer.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden;";
    nodes.current = labels.map(({ id, text, at }) => {
      const el = document.createElement("div");
      el.style.cssText = "position:absolute;top:0;left:0;transform-origin:0 0;visibility:hidden;";
      const label = document.createElement(onPick ? "button" : "span");
      label.className = onPick ? "room-label room-label--pick" : "room-label";
      label.style.cssText = "display:inline-block;transform:translate(-50%,-50%);";
      label.textContent = text;
      if (label instanceof HTMLButtonElement) {
        label.type = "button";
        label.addEventListener("click", () => pick.current?.(id));
      }
      el.appendChild(label);
      layer.appendChild(el);
      return { el, local: new Vector3(...at), id, label };
    });
    host.appendChild(layer);
    return () => {
      nodes.current = [];
      layer.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, gl]);

  useLayoutEffect(() => {
    for (const { id, label } of nodes.current) if (label instanceof HTMLButtonElement) label.setAttribute("aria-pressed", String(id === active));
  }, [active, key]);

  useFrame(({ camera, size }) => {
    const group = anchor.current;
    if (!group || nodes.current.length === 0) return;
    const persp = camera as PerspectiveCamera;
    // Current matrices (floors and camera may be mid-tween), so labels never trail a frame.
    camera.updateMatrixWorld();
    group.updateWorldMatrix(true, false);
    cam.setFromMatrixPosition(camera.matrixWorld);
    const fovScale = 2 * Math.tan((persp.fov * Math.PI) / 360);
    const zA = (Z_FAR - Z_NEAR) / (persp.far - persp.near);
    const zB = Z_FAR - zA * persp.far;
    for (const { el, local } of nodes.current) {
      world.copy(local).applyMatrix4(group.matrixWorld);
      const dist = world.distanceTo(cam);
      world.project(camera);
      if (world.z > 1) { // behind the camera
        el.style.visibility = "hidden";
        continue;
      }
      const x = (world.x + 1) * (size.width / 2);
      const y = (1 - world.y) * (size.height / 2);
      const scale = DISTANCE_FACTOR / (fovScale * dist);
      el.style.visibility = "visible";
      el.style.zIndex = String(Math.round(zA * dist + zB));
      el.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
    }
  });

  return <group ref={anchor} />;
}
