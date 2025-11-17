import {World} from '../world/world.class';
import {Coordinates} from '../world/coordinates.class';

export class Player {
  position: { x: number; y: number; };
  velocity: {x: number, y: number};
  isJumping: boolean;
  isMoving: boolean;
  movingDirection: PlayerDirection;
  movingSpeed: number = 5;
  jumpForce: number = 1;
  height: number = 48;
  width: number = 48;

  playerImageTiles = {
    "standing": [
      'images/player/player_standing.png',
    ],
    "moving": [
      'images/player/player_moving_1.png',
      'images/player/player_moving_2.png'
    ]
  };

  movingPictures: number = this.playerImageTiles["moving"].length;
  currentMovingPicture: number = 1;

  activeImageTile: string = this.playerImageTiles["standing"][0];

  world!: World;

  constructor(position: { x: number; y: number; }, velocity: {x: number, y: number}, world: World) {
    this.position = position;
    this.velocity = velocity;
    this.isJumping = false;
    this.isMoving = false;
    this.movingDirection = PlayerDirection.Standing;
    this.world = world;
  }

  getCurrentMovingPicture():number{
    this.currentMovingPicture = (this.currentMovingPicture++ % this.movingPictures == 0) ? 1 : 2;
    return this.currentMovingPicture;
  }

  updatePosition(world: World){
    // Horizontale Bewegung
    if(this.isMoving){
      this.position.x += this.movingDirection == PlayerDirection.Right
        ? this.movingSpeed
        : -this.movingSpeed;
    }

    // Vertikale Bewegung
    this.velocity.y -= this.world.gravity;
    this.position.y += this.velocity.y;

    if (this.position.y === world.groundHeight) {
      this.position.y -= this.world.gravity;
      this.velocity.y = 0;
      this.isJumping = false;
    } else if(this.position.y < this.world.groundHeight){
      this.isJumping = false;
      this.position.y = this.world.groundHeight;
    }
  }
  jump() {
    // if (this.isJumping) return;

    this.isJumping = true;
    this.velocity.y = this.jumpForce * this.movingSpeed;
  }

  updateActivePlayerImage(){
    this.activeImageTile = this.isMoving
      ? this.playerImageTiles["moving"][this.getCurrentMovingPicture() - 1]
      : this.playerImageTiles["standing"][0];
  }
}

export enum PlayerDirection{
  Standing,
  Right,
  Left,
}
