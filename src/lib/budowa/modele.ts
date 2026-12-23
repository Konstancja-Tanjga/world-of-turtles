import type * as THREE from 'three';
import type { IdModelu, Punkt, Warstwa } from './sceny';
import { zbudujZolwia } from './zolw';

/** A built model as the viewer (scena.ts) uses it. */
export type Model = {
  korzen: THREE.Group;
  czesci: Map<string, THREE.Mesh[]>;
  warstwy: Map<Warstwa, THREE.Object3D[]>;
  /** Moves the model's own parts for one of its sliders. */
  parametr?: (id: string, wartosc: number) => void;
  /** Where one of its sliders puts the camera. */
  kamera?: (id: string, wartosc: number) => { pozycja: Punkt; cel: Punkt } | null;
  krok?: (id: string, natychmiast: boolean) => void;
  animuj?: (dt: number) => boolean;
};

export function zbudujModel(id: IdModelu): Model {
  const { b, parametr } = zbudujZolwia(id);
  return { korzen: b.korzen, czesci: b.czesci, warstwy: b.warstwy, parametr };
}
