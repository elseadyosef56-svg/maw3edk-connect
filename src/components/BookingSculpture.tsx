import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createBookingScene } from "./bookingScene";

/** Activity-specific miniature; no network assets or off-screen GPU work. */
export default function BookingSculpture({ category }: { category: string | null }) {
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
    camera.position.set(0, 2.3, 12);
    camera.lookAt(0, 0, 0);
    const model = createBookingScene(category, { primary: color("--primary"), accent: color("--accent"), surface: color("--card"), ink: color("--booking-ink") });
    const sculpture = model.group;
    scene.add(sculpture);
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
      const mobile = width < 640;
      sculpture.position.set(mobile ? 0 : -2.65, mobile ? 1.35 : 0, 0);
      sculpture.scale.setScalar(mobile ? 0.61 : 0.92);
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
      sculpture.rotation.y = reduced.matches ? -0.3 : -0.3 + targetY + Math.sin(time * 0.0004) * 0.1;
      sculpture.rotation.x = reduced.matches ? 0 : targetX * 0.35;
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
      model.dispose();
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [category]);
  return <div ref={host} className="booking-sculpture" data-category={category || "service"} aria-hidden="true" />;
}