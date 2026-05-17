import boolean from "./src/";
import { INTERSECTION, DIFFERENCE, UNION, XOR } from "./src/operation";
import type { BooleanOptions, BooleanResultWithPayloads, Geometry } from "./src/types";

export type {
  Position,
  Ring,
  Polygon,
  MultiPolygon,
  Geometry,
  Payload,
  PayloadRing,
  PayloadPolygon,
  PayloadMultiPolygon,
  GeometryPayloads,
  BooleanOptions,
  BooleanResultWithPayloads,
} from "./src/types";

export function union(subject: Geometry, clipping: Geometry): Geometry | null;
export function union(
  subject: Geometry,
  clipping: Geometry,
  options: BooleanOptions & { includePayloads: true }
): BooleanResultWithPayloads | null;
export function union(
  subject: Geometry,
  clipping: Geometry,
  options?: BooleanOptions
): Geometry | BooleanResultWithPayloads | null {
  return boolean(subject, clipping, UNION, options);
}

export function diff(subject: Geometry, clipping: Geometry): Geometry | null;
export function diff(
  subject: Geometry,
  clipping: Geometry,
  options: BooleanOptions & { includePayloads: true }
): BooleanResultWithPayloads | null;
export function diff(
  subject: Geometry,
  clipping: Geometry,
  options?: BooleanOptions
): Geometry | BooleanResultWithPayloads | null {
  return boolean(subject, clipping, DIFFERENCE, options);
}

export function xor(subject: Geometry, clipping: Geometry): Geometry | null;
export function xor(
  subject: Geometry,
  clipping: Geometry,
  options: BooleanOptions & { includePayloads: true }
): BooleanResultWithPayloads | null;
export function xor(
  subject: Geometry,
  clipping: Geometry,
  options?: BooleanOptions
): Geometry | BooleanResultWithPayloads | null {
  return boolean(subject, clipping, XOR, options);
}

export function intersection(
  subject: Geometry,
  clipping: Geometry
): Geometry | null;
export function intersection(
  subject: Geometry,
  clipping: Geometry,
  options: BooleanOptions & { includePayloads: true }
): BooleanResultWithPayloads | null;
export function intersection(
  subject: Geometry,
  clipping: Geometry,
  options?: BooleanOptions
): Geometry | BooleanResultWithPayloads | null {
  return boolean(subject, clipping, INTERSECTION, options);
}

/**
 * @enum {Number}
 */
export const operations = { UNION, DIFFERENCE, INTERSECTION, XOR };
