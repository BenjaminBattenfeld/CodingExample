import {Component, ViewChild, ElementRef, AfterViewInit, HostListener} from '@angular/core';
import {UiComponent} from '../ui/ui.component';
import {postcss} from '@angular-devkit/build-angular/src/tools/webpack/plugins/postcss-cli-resources';
import {Player, PlayerDirection} from './player/player.class';
import {Camera} from './camera/camera.class';
import {WorldObject} from './world/worldObject.class';
import {World} from './world/world.class';
import {Coordinates} from './world/coordinates.class';

@Component({
  selector: 'game',
  imports: [UiComponent],
  templateUrl: './game.component.html',
  styleUrl: './game.component.css'
})

export class GameComponent {

  @ViewChild('canvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private player!: Player;
  private camera!: Camera;
  private world!: World;
  private GameRunning!: boolean;
  private images: { [key: string]: HTMLImageElement } = {};

  async ngAfterViewInit() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    this.world = new World( 0, this.ctx.canvas.height - 96);
    this.player = new Player({x: 0, y: 0}, {x: 0, y: 0}, this.world);
    this.camera = new Camera({x: 0, y: 0});


    await this.preloadImages([
      'images/world/chunks/grass/grass_top.png',
      'images/world/chunks/mine/assembly_line_border_bottom.png',
      'images/world/objects/bush/bush_1.png',
      'images/world/objects/bush/bush_2.png',
      'images/world/objects/rocket/rocket_1.png',
      ...this.player.playerImageTiles["standing"],
      ...this.player.playerImageTiles["moving"],
    ]);

    this.startGame()
  }

  async preloadImages(srcs: string[]) {
    const promises = srcs.map(src => GameComponent.loadImage(src).then(img => this.images[src] = img));
    await Promise.all(promises);
  }

  startGame() {
    this.GameRunning = true;
    const loop = async () => {
      if (!this.GameRunning) return;


      this.player.updatePosition(this.world)
      this.updateCamera()
      this.draw();


      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  draw() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.drawBorders(this.ctx);



    // Objects
    this.drawObject(this.ctx, new WorldObject(new Coordinates(200,0), {width: 96, height: 48}, 'images/world/objects/bush/bush_1.png'))
    this.drawObject(this.ctx, new WorldObject(new Coordinates(1000,0), {width: 48, height: 48}, 'images/world/objects/bush/bush_2.png'))
    this.drawObject(this.ctx, new WorldObject(new Coordinates(1500,60), {width: 48, height: 48}, 'images/world/objects/rocket/rocket_1.png'))

    this.drawPlayer(this.ctx);
  }

  drawObject(ctx: CanvasRenderingContext2D, object: WorldObject) {
    const objectImage = object?.spriteKey ? this.images[object.spriteKey] : this.images['images/world/objects/bush/bush_1.png'];
    const screenX = object.position.x - this.camera.offset.x;
    const screenY = ctx.canvas.height - this.world.groundHeight - object.size.height - object.position.y;
    ctx.drawImage(objectImage, screenX, screenY, objectImage.width, objectImage.height);
  }
  drawBorders(ctx: CanvasRenderingContext2D) {
    const borderTop     = this.images['images/world/chunks/mine/assembly_line_border_bottom.png'];
    const borderBottom  = this.images['images/world/chunks/grass/grass_top.png'];
    const imgWidth = borderTop.width;

    // nur die sichtbaren Tiles/Chunks zeichnen
    const startIndex = Math.floor(this.camera.offset.x / imgWidth) - 1;
    const endIndex = Math.ceil((this.camera.offset.x + ctx.canvas.width) / imgWidth) + 1;

    for (let i = startIndex; i <= endIndex; i++) {
      const worldX = i * imgWidth;
      const screenX = worldX - this.camera.offset.x;
      ctx.drawImage(borderTop, screenX, 0);
      ctx.drawImage(borderBottom, screenX, ctx.canvas.height - borderBottom.height);
    }
  }

  drawPlayer(ctx: CanvasRenderingContext2D){
    this.player.updateActivePlayerImage();

    const playerImage = this.images[this.player.activeImageTile];

    const screenX = this.player.position.x - this.camera.offset.x;
    const screenY = this.ctx.canvas.height - this.world.groundHeight - this.player.position.y;

    if(this.player.isMoving && this.player.movingDirection == PlayerDirection.Left){
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(playerImage, -screenX - playerImage.width, screenY);
      ctx.restore();
    } else
      ctx.drawImage(playerImage, screenX, screenY);
  }

  updateCamera(){
    const canvas = this.canvasRef.nativeElement;
    const playerScreenX = this.player.position.x - this.camera.offset.x;
    const rightThreshold = canvas.width * 0.8; // 80% rechts
    const leftThreshold = canvas.width * 0.2;  // 20% links

    if (playerScreenX > rightThreshold) {
      // Kamera nach rechts schieben (glatt oder direkt)
      this.camera.offset.x += playerScreenX - rightThreshold;
    } else if (playerScreenX < leftThreshold) {
      this.camera.offset.x -= leftThreshold - playerScreenX;
      if (this.camera.offset.x < 0) this.camera.offset.x = 0; // nicht negativ werden lassen
    }
  }

  @HostListener('window:keydown', ['$event'])
  moving(event: KeyboardEvent) {
    console.log(event.key)
    switch(event.key) {
      case "d":
        this.player.isMoving = true;
        this.player.movingDirection = PlayerDirection.Right;
        break;
      case "a":
        this.player.isMoving = true;
        this.player.movingDirection = PlayerDirection.Left;
        break;
      case " ":
        this.player.jump();
        break;
    }
  }

  @HostListener('window:keyup', ['$event'])
  standing(event: KeyboardEvent) {
    switch(event.key) {
      case "d":
        this.player.isMoving = false;
        this.player.movingDirection = PlayerDirection.Standing;
        break;
      case "a":
        this.player.isMoving = false;
        this.player.movingDirection = PlayerDirection.Standing;
        break;
    }
  }


  // region Static Methods
  static loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = src;
      img.onload = () => resolve(img);
      img.onerror = reject;
    });
  }
  // endregion
}
