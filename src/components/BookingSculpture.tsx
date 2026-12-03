import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Abstract booking seal; no network assets or continuous off-screen rendering. */
export default function BookingSculpture() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); }
    catch { element.dataset.sceneReady = "fallback"; return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    element.appendChild(renderer.domElement);
    const css = getComputedStyle(element);
    const color = (token: string) => new THREE.Color(`hsl(${css.getPropertyValue(token).trim().split(/\s+/).join(", ")})`);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0, 12);
    const sculpture = new THREE.Group();
    scene.add(sculpture);
    const emerald = new THREE.MeshStandardMaterial({ color: color("--primary"), metalness: 0.55, roughness: 0.28 });
    const gold = new THREE.MeshStandardMaterial({ color: color("--accent"), metalness: 0.68, roughness: 0.25 });
    const ivory = new THREE.MeshStandardMaterial({ color: color("--card"), metalness: 0.18, roughness: 0.4 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.075, 12, 80), gold);
    ring.rotation.x = 0.28;
    sculpture.add(ring);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.035, 10, 72), ivory);
    inner.rotation.x = 0.28;
    sculpture.add(inner);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.24, 64), emerald);
    seal.rotation.x = Math.PI / 2;
    sculpture.add(seal);
    const check = new THREE.Shape();
    check.moveTo(-0.6, 0); check.lineTo(-0.38, 0.2); check.lineTo(-0.08, -0.1);
    check.lineTo(0.5, 0.48); check.lineTo(0.69, 0.28); check.lineTo(-0.08, -0.49); check.closePath();
    const glyph = new THREE.Mesh(new THREE.ExtrudeGeometry(check, { depth: 0.07, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.035, bevelThickness: 0.035 }), ivory);
    glyph.position.z = 0.14;
    sculpture.add(glyph);
    // Fine radial engraving gives the seal a deliberate, tactile surface.
    const tickGeometry = new THREE.BoxGeometry(0.02, 0.08, 0.015);
    for (let i = 0; i < 32; i++) {
      const angle = i * Math.PI / 16;
      const tick = new THREE.Mesh(tickGeometry, gold);
      tick.position.set(Math.sin(angle) * 0.95, Math.cos(angle) * 0.95, 0.135);
      tick.rotation.z = -angle;
      sculpture.add(tick);
    }
    scene.add(new THREE.HemisphereLight(color("--card"), color("--primary-deep"), 2.5));
    const light = new THREE.DirectionalLight(color("--card"), 4);
    light.position.set(-3, 4, 6); scene.add(light);
    const fill = new THREE.DirectionalLight(color("--accent"), 2);
    fill.position.set(4, -2, 3); scene.add(fill);
    let visible = true;
    let frame = 0;
    let last = 0;
    let targetX = 0, targetY = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height; camera.updateProjectionMatrix();
      sculpture.position.set(width < 640 ? 0 : -2.6, width < 640 ? 1.7 : 0, 0);
      sculpture.scale.setScalar(width < 640 ? 0.72 : 1);
    };
    const pointer = (event: PointerEvent) => {
      const bounds = element.getBoundingClientRect();
      targetY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.5;
      targetX = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.3;
    };
    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      if (!visible || document.hidden || time - last < 33) return;
      last = time;
      sculpture.rotation.y = reduced.matches ? -0.18 : -0.18 + targetY + Math.sin(time * 0.0004) * 0.12;
      sculpture.rotation.x = reduced.matches ? 0.1 : 0.1 + targetX;
      renderer.render(scene, camera);
      element.dataset.sceneReady = "true";
    };
    const observer = new ResizeObserver(resize); observer.observe(element);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }); intersection.observe(element);
    element.parentElement?.addEventListener("pointermove", pointer);
    resize(); frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect();
      element.parentElement?.removeEventListener("pointermove", pointer);
      const geometries = new Set<THREE.BufferGeometry>();
      scene.traverse(object => { if (object instanceof THREE.Mesh) geometries.add(object.geometry); });
      geometries.forEach(geometry => geometry.dispose());
      [emerald, gold, ivory].forEach(material => material.dispose());
      renderer.dispose(); renderer.domElement.remove();
    };
  }, []);
  return <div ref={host} className="booking-sculpture" aria-hidden="true" />;
}