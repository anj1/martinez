import { describe, expect, it } from "vitest";
import Queue from "tinyqueue";
import * as martinez from "../";
import SweepEvent from "../src/sweep_event";
import compareEvents from "../src/compare_events";
import divideSegment from "../src/divide_segment";
import type { PayloadPolygon, Position } from "../src/types";

function segmentKey(a: Position, b: Position): string {
  const points = [a, b].sort((p1, p2) => p1[0] - p2[0] || p1[1] - p2[1]);
  return points.map((p) => p.join(",")).join("|");
}

describe("payloads", () => {
  it("copies payload object references when segments split", () => {
    const payload = { id: "edge-a" };
    const left = new SweepEvent([0, 0], true, undefined, true);
    const right = new SweepEvent([4, 0], false, left, true);
    left.otherEvent = right;
    left.payload = right.payload = payload;

    const q = new Queue<SweepEvent>(undefined, compareEvents);
    divideSegment(left, [2, 0], q);

    expect(left.payload).toBe(payload);
    expect(left.otherEvent?.payload).toBe(payload);
    expect(right.payload).toBe(payload);
    expect(right.otherEvent?.payload).toBe(payload);
  });

  it("returns output payloads parallel to output edge coordinates", () => {
    const subject = [
      [
        [0, 0],
        [4, 0],
        [4, 4],
        [0, 4],
        [0, 0],
      ],
    ] as Position[][];
    const clipping = [
      [
        [2, -1],
        [5, -1],
        [5, 2],
        [2, 2],
        [2, -1],
      ],
    ] as Position[][];

    const subjectPayloads: PayloadPolygon = [[
      "subject-bottom",
      "subject-right",
      "subject-top",
      "subject-left",
    ]];
    const clippingPayloads: PayloadPolygon = [[
      "clipping-bottom",
      "clipping-right",
      "clipping-top",
      "clipping-left",
    ]];

    const result = martinez.intersection(subject, clipping, {
      subjectPayloads,
      clippingPayloads,
      includePayloads: true,
    });

    expect(result).not.toBeNull();
    const ring = result!.coordinates[0][0];
    const payloads = result!.payloads[0][0];

    expect(payloads).toHaveLength(ring.length - 1);

    const edgePayloads = new Map<string, unknown>();
    for (let i = 0; i < payloads.length; i++) {
      edgePayloads.set(segmentKey(ring[i], ring[i + 1]), payloads[i]);
    }

    expect(edgePayloads).toEqual(new Map([
      [segmentKey([2, 0], [4, 0]), "subject-bottom"],
      [segmentKey([4, 0], [4, 2]), "subject-right"],
      [segmentKey([2, 2], [4, 2]), "clipping-top"],
      [segmentKey([2, 0], [2, 2]), "clipping-left"],
    ]));
  });
});
