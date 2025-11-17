import {Chunk} from './chunk.type';

export class World {
  tileSize = 48;
  chunks: Map<string, Chunk> = new Map();

  gravity = 0.2;

  groundHeight:number = 0;
  worldHeight:number = 0;

  constructor(groundHeight:number = 0, worldHeight:number = 0) {
    this.groundHeight = groundHeight + this.tileSize;
    this.worldHeight = worldHeight;
  }
}
