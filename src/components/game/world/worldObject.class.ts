import {Coordinates} from './coordinates.class';

export class WorldObject {
  position: Coordinates;
  size: {width: number, height: number};
  spriteKey: string;
  parallaxFactor: number; // 0 = Background; 1 = Foreground
  collisions: boolean = false;

  constructor(
    position: Coordinates,
    size: {width: number, height: number},
    spriteKey: string, parallaxFactor:
    number = 0,
    collisions=false
  ) {
    this.position = position;
    this.size = size;
    this.spriteKey = spriteKey;
    this.parallaxFactor = parallaxFactor;
    this.collisions = collisions;
  }
}
