import * as THREE from "three";

/** Stylized activity models, never a representation of an actual business interior. */
export function createBookingScene(category: string | null, colors: { primary: THREE.Color; accent: THREE.Color; surface: THREE.Color; ink: THREE.Color }) {
  const group = new THREE.Group();
  const materials = {
    primary: new THREE.MeshStandardMaterial({ color: colors.primary, metalness: 0.3, roughness: 0.32 }),
    accent: new THREE.MeshStandardMaterial({ color: colors.accent, metalness: 0.45, roughness: 0.3 }),
    surface: new THREE.MeshStandardMaterial({ color: colors.surface, roughness: 0.48 }),
    ink: new THREE.MeshStandardMaterial({ color: colors.ink, metalness: 0.35, roughness: 0.3 }),
  };
  type Material = keyof typeof materials;
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, material: Material = "surface") => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials[material]);
    mesh.position.set(x, y, z); group.add(mesh); return mesh;
  };
  const cylinder = (r: number, h: number, x: number, y: number, z: number, material: Material = "surface", top = r) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, r, h, 40), materials[material]);
    mesh.position.set(x, y, z); group.add(mesh); return mesh;
  };
  const sphere = (r: number, x: number, y: number, z: number, material: Material) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), materials[material]);
    mesh.position.set(x, y, z); group.add(mesh); return mesh;
  };
  const plant = (x: number, z: number) => {
    cylinder(0.16, 0.3, x, -0.48, z, "accent", 0.2);
    cylinder(0.025, 0.6, x, -0.08, z, "ink");
    for (const [dx, dy] of [[-0.13, 0.12], [0.12, 0.27], [0, 0.43]]) {
      const leaf = sphere(0.17, x + dx, dy, z, "primary"); leaf.scale.set(0.65, 1.25, 0.55); leaf.rotation.z = dx * -4;
    }
  };
  // Architectural plinth, not a decorative frame: every object sits on the same floor.
  cylinder(2, 0.16, 0, -0.8, 0, "surface");
  cylinder(2.02, 0.05, 0, -0.9, 0, "accent");
  if (category === "home_bakery") {
    cylinder(1.12, 0.08, 0, -0.65, 0, "accent");
    cylinder(0.9, 0.75, 0, -0.23, 0, "primary");
    cylinder(0.68, 0.65, 0, 0.46, 0, "surface");
    cylinder(0.48, 0.48, 0, 1.03, 0, "primary");
    for (let tier = 0; tier < 3; tier++) {
      const radius = [0.85, 0.63, 0.43][tier];
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        sphere(0.09, Math.sin(angle) * radius, [0.15, 0.79, 1.28][tier], Math.cos(angle) * radius, "accent");
      }
    }
    cylinder(0.035, 0.4, 0, 1.47, 0, "accent");
    const flame = sphere(0.075, 0, 1.72, 0, "accent"); flame.scale.y = 1.6;
    for (const x of [-1.4, 1.4]) { cylinder(0.23, 0.24, x, -0.52, 0.4, "primary", 0.3); sphere(0.27, x, -0.31, 0.4, "surface"); }
  } else if (category === "resort") {
    box(2.1, 1.7, 0.7, 0, 0.1, -0.6);
    box(2.3, 0.14, 0.9, 0, 1.02, -0.6, "accent");
    for (const x of [-0.7, 0, 0.7]) for (const y of [0, 0.6]) box(0.36, 0.38, 0.04, x, y, -0.23, "primary");
    box(0.4, 0.5, 0.06, 0, -0.46, -0.21, "ink");
    box(1.6, 0.07, 0.9, 0, -0.68, 0.75, "primary");
    plant(-1.5, 0.3); plant(1.5, 0.3);
  } else if (category === "company") {
    box(2.3, 0.15, 1, 0, 0, 0, "accent");
    for (const x of [-0.9, 0.9]) box(0.12, 0.7, 0.7, x, -0.4, 0, "ink");
    box(1.1, 0.72, 0.09, 0, 0.65, -0.22, "ink");
    box(0.97, 0.59, 0.015, 0, 0.65, -0.165, "primary");
    box(0.08, 0.2, 0.1, 0, 0.19, -0.22, "ink");
    box(0.9, 0.035, 0.33, 0, 0.1, 0.23, "surface");
    plant(1.4, -0.4);
  } else if (["salon", "barbershop", "beauty_center"].includes(category || "")) {
    box(1.65, 2.1, 0.15, 0, 0.35, -0.8, "accent");
    box(1.4, 1.8, 0.03, 0, 0.35, -0.7, "ink");
    box(1.15, 1.52, 0.02, 0, 0.38, -0.67, "surface");
    cylinder(0.47, 0.08, 0, -0.66, 0.45, "accent");
    cylinder(0.09, 0.45, 0, -0.4, 0.45, "ink");
    box(0.9, 0.2, 0.8, 0, -0.08, 0.45, "primary");
    const back = box(0.9, 0.95, 0.18, 0, 0.38, 0.08, "primary"); back.rotation.x = -0.1;
    for (const x of [-0.52, 0.52]) box(0.13, 0.12, 0.6, x, 0.22, 0.45, "accent");
    plant(1.35, -0.2);
    if (category === "barbershop") {
      cylinder(0.13, 1.1, -1.3, 0.15, -0.3, "surface");
      for (let i = 0; i < 5; i++) cylinder(0.135, 0.09, -1.3, -0.25 + i * 0.2, -0.3, i % 2 ? "accent" : "primary");
    }
  } else if (category === "clinic" || category === "spa") {
    box(2.5, 1.9, 0.12, 0, 0.25, -0.85);
    box(1.3, 0.35, 1.6, -0.25, -0.08, 0.2, "primary");
    box(1.3, 0.12, 1.6, -0.25, 0.15, 0.2);
    box(0.9, 0.14, 0.38, -0.25, 0.28, -0.3, "accent");
    for (const x of [-0.72, 0.22]) for (const z of [-0.25, 0.7]) box(0.09, 0.5, 0.09, x, -0.5, z, "ink");
    if (category === "clinic") {
      box(0.18, 0.7, 0.08, 0, 0.65, -0.72, "primary");
      box(0.7, 0.18, 0.08, 0, 0.65, -0.71, "primary");
      box(0.5, 0.48, 0.08, 1, 0.5, -0.25, "ink");
      box(0.4, 0.35, 0.02, 1, 0.5, -0.19, "primary");
      cylinder(0.03, 0.9, 1, -0.15, -0.25, "accent");
    } else {
      for (const x of [0.8, 1.12]) { cylinder(0.13, 0.25, x, -0.48, 0.7, "accent"); sphere(0.04, x, -0.3, 0.7, "accent"); }
    }
    plant(-1.5, 0);
  } else {
    cylinder(1, 0.2, 0, 0.15, 0, "primary");
    const clock = cylinder(0.82, 0.1, 0, 0.3, 0, "surface"); clock.rotation.x = Math.PI / 2;
    box(0.07, 0.6, 0.05, 0, 0.58, 0.45, "ink");
    box(0.4, 0.07, 0.05, 0.17, 0.3, 0.46, "accent");
    plant(-1.35, 0); plant(1.35, 0);
  }
  return { group, dispose: () => {
    const geometries = new Set<THREE.BufferGeometry>();
    group.traverse(object => { if (object instanceof THREE.Mesh) geometries.add(object.geometry); });
    geometries.forEach(geometry => geometry.dispose());
    Object.values(materials).forEach(material => material.dispose());
  } };
}