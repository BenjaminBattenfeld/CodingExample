import {Coordinates} from './coordinates.class';
import {Tile} from './tile.type';

export type Chunk = {
  coordinates: Coordinates;
  tiles: Tile[][] // tiles[x][y]
}
