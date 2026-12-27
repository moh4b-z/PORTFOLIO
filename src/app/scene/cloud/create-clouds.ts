import { Color, Mesh, Object3D, PlaneGeometry } from 'three';
import { Cloud, CloudBand } from './cloud';
import { CloudBolt } from './cloud-bolt';
import { CloudChargeMode } from './cloud-charge';
import { CloudColor } from './cloud-color';
import { CloudShape } from './cloud-shape';

const LAYOUTS: { x: number; y: number; z: number; scale: number; band: CloudBand }[] = [
  { x: -0.95, y: 0.16, z: 0.1, scale: 0.9, band: 'mid' },
  { x: 0.2, y: -0.08, z: 0.3, scale: 1.125, band: 'mid' },
  { x: 1.35, y: 0.12, z: -0.2, scale: 0.775, band: 'mid' },
  { x: -0.55, y: 0, z: 0.12, scale: 0.7, band: 'high' },
  { x: 0.85, y: 0, z: -0.08, scale: 0.6, band: 'high' },
  { x: -0.25, y: 0, z: 0.18, scale: 0.725, band: 'low' },
  { x: 1.05, y: 0, z: 0.02, scale: 0.575, band: 'low' },
];

export type CreateCloudsOptions = {
  color?: CloudColor;
  scatter?: boolean;
  charge?: CloudChargeMode;
  boltColor?: Color;
};

export type CloudBuild = {
  clouds: Cloud[];
  geometry: PlaneGeometry;
};

/** Monta as nuvens do campo, cada uma com uma forma do catálogo. */
export function createClouds(parent: Object3D, options: CreateCloudsOptions = {}): CloudBuild {
  const color = options.color ?? CloudColor.standard;
  const scatter = options.scatter ?? true;
  const charge = options.charge ?? 'off';
  const boltColor = options.boltColor ?? CloudBolt.standard;
  const geometry = new PlaneGeometry(5.2, 4.2);
  const clouds = LAYOUTS.map((layout, index) => {
    const shape = CloudShape.catalog[index % CloudShape.catalog.length];
    const puffs = shape.toPuffs();
    const material = shape.createMaterial(puffs, color);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(layout.x, layout.y, layout.z);
    mesh.scale.setScalar(layout.scale);
    mesh.visible = layout.band === 'mid';
    parent.add(mesh);
    return new Cloud(
      mesh,
      material,
      puffs,
      { ...layout, phase: index * 1.8 },
      scatter,
      charge,
      boltColor,
    );
  });
  return { clouds, geometry };
}
