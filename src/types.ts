export type Position = [number, number];
export type Ring = Position[];
export type Polygon = Ring[];
export type MultiPolygon = Polygon[];
export type Geometry = Polygon | MultiPolygon;

export type BBox = [number, number, number, number]; // [minX, minY, maxX, maxY]

export type Payload = unknown;
export type PayloadRing = Payload[];
export type PayloadPolygon = PayloadRing[];
export type PayloadMultiPolygon = PayloadPolygon[];
export type GeometryPayloads = PayloadPolygon | PayloadMultiPolygon;

export interface BooleanOptions {
  subjectPayloads?: GeometryPayloads;
  clippingPayloads?: GeometryPayloads;
  includePayloads?: boolean;
}

export interface BooleanResultWithPayloads {
  coordinates: MultiPolygon;
  payloads: PayloadMultiPolygon;
}
