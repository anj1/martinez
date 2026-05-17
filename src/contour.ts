import { Payload, Position } from './types';

export default class Contour {
  public points: Position[];
  public payloads: Payload[];
  public holeIds: number[];
  public holeOf: Contour | null;
  public depth: number | null;

  /**
   * Contour
   *
   * @class {Contour}
   */
  constructor() {
    this.points = [];
    this.payloads = [];
    this.holeIds = [];
    this.holeOf = null;
    this.depth = null;
  }

  isExterior(): boolean {
    return this.holeOf == null;
  }

}
