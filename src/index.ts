import subdivideSegments from "./subdivide_segments";
import connectEdges from "./connect_edges";
import fillQueue from "./fill_queue";
import { INTERSECTION, DIFFERENCE, UNION, XOR } from "./operation";
import {
  BooleanOptions,
  BooleanResultWithPayloads,
  Geometry,
  GeometryPayloads,
  PayloadMultiPolygon,
  PayloadPolygon,
  Polygon,
  MultiPolygon,
  BBox,
} from "./types";

const EMPTY = [];

function trivialOperation(
  subject: MultiPolygon,
  clipping: MultiPolygon,
  operation: number
): MultiPolygon | null {
  let result: MultiPolygon | null = null;
  if (subject.length * clipping.length === 0) {
    if (operation === INTERSECTION) {
      result = EMPTY;
    } else if (operation === DIFFERENCE) {
      result = subject;
    } else if (operation === UNION || operation === XOR) {
      result = subject.length === 0 ? clipping : subject;
    }
  }
  return result;
}

function trivialPayloads(
  subjectPayloads: PayloadMultiPolygon | undefined,
  clippingPayloads: PayloadMultiPolygon | undefined,
  operation: number
): PayloadMultiPolygon | null {
  if (operation === INTERSECTION) {
    return null;
  }
  if (operation === DIFFERENCE) {
    return subjectPayloads ?? [];
  }
  if (operation === UNION || operation === XOR) {
    return (subjectPayloads ?? []).concat(clippingPayloads ?? []);
  }
  return null;
}

function compareBBoxes(
  subject: MultiPolygon,
  clipping: MultiPolygon,
  sbbox: BBox,
  cbbox: BBox,
  operation: number
): MultiPolygon | null {
  let result: MultiPolygon | null = null;
  if (
    sbbox[0] > cbbox[2] ||
    cbbox[0] > sbbox[2] ||
    sbbox[1] > cbbox[3] ||
    cbbox[1] > sbbox[3]
  ) {
    if (operation === INTERSECTION) {
      result = EMPTY;
    } else if (operation === DIFFERENCE) {
      result = subject;
    } else if (operation === UNION || operation === XOR) {
      result = subject.concat(clipping);
    }
  }
  return result;
}

function normalizePayloads(
  payloads: GeometryPayloads | undefined,
  isPolygon: boolean
): PayloadMultiPolygon | undefined {
  if (!payloads) {
    return undefined;
  }
  return isPolygon
    ? [payloads as PayloadPolygon]
    : payloads as PayloadMultiPolygon;
}

function withPayloads(
  coordinates: MultiPolygon | null,
  payloads: PayloadMultiPolygon | null
): BooleanResultWithPayloads | null {
  if (coordinates == null) {
    return null;
  }
  return {
    coordinates,
    payloads: payloads ?? [],
  };
}

export default function boolean(
  subject: Geometry,
  clipping: Geometry,
  operation: number,
  options: BooleanOptions = {}
): MultiPolygon | BooleanResultWithPayloads | null {
  let subjectMP: MultiPolygon = subject as MultiPolygon;
  let clippingMP: MultiPolygon = clipping as MultiPolygon;
  let subjectIsPolygon = false;
  let clippingIsPolygon = false;

  if (typeof subject[0][0][0] === "number") {
    subjectMP = [subject as Polygon];
    subjectIsPolygon = true;
  }
  if (typeof clipping[0][0][0] === "number") {
    clippingMP = [clipping as Polygon];
    clippingIsPolygon = true;
  }

  const subjectPayloads = normalizePayloads(
    options.subjectPayloads,
    subjectIsPolygon
  );
  const clippingPayloads = normalizePayloads(
    options.clippingPayloads,
    clippingIsPolygon
  );
  const includePayloads =
    options.includePayloads ||
    subjectPayloads !== undefined ||
    clippingPayloads !== undefined;

  let trivial = trivialOperation(subjectMP, clippingMP, operation);
  if (trivial) {
    const result = trivial === EMPTY ? null : trivial;
    return includePayloads
      ? withPayloads(
          result,
          trivialPayloads(subjectPayloads, clippingPayloads, operation)
        )
      : result;
  }

  const sbbox: BBox = [Infinity, Infinity, -Infinity, -Infinity];
  const cbbox: BBox = [Infinity, Infinity, -Infinity, -Infinity];

  // console.time('fill queue');
  const eventQueue = fillQueue(
    subjectMP,
    clippingMP,
    sbbox,
    cbbox,
    operation,
    subjectPayloads,
    clippingPayloads
  );
  //console.timeEnd('fill queue');

  trivial = compareBBoxes(subjectMP, clippingMP, sbbox, cbbox, operation);
  if (trivial) {
    const result = trivial === EMPTY ? null : trivial;
    return includePayloads
      ? withPayloads(
          result,
          trivialPayloads(subjectPayloads, clippingPayloads, operation)
        )
      : result;
  }
  // console.time('subdivide edges');
  const sortedEvents = subdivideSegments(
    eventQueue,
    subjectMP,
    clippingMP,
    sbbox,
    cbbox,
    operation
  );
  //console.timeEnd('subdivide edges');

  // console.time('connect vertices');
  const contours = connectEdges(sortedEvents);
  //console.timeEnd('connect vertices');

  // Convert contours to polygons
  const polygons = [];
  const polygonPayloads = [];
  for (let i = 0; i < contours.length; i++) {
    let contour = contours[i];
    if (contour.isExterior()) {
      // The exterior ring goes first
      let rings = [contour.points];
      let ringPayloads = [contour.payloads];
      // Followed by holes if any
      for (let j = 0; j < contour.holeIds.length; j++) {
        let holeId = contour.holeIds[j];
        rings.push(contours[holeId].points);
        ringPayloads.push(contours[holeId].payloads);
      }
      polygons.push(rings);
      polygonPayloads.push(ringPayloads);
    }
  }

  return includePayloads
    ? { coordinates: polygons, payloads: polygonPayloads }
    : polygons;
}
