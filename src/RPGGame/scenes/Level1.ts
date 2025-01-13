import { SpriteComponent } from "../../ecs/components/Sprite/SpriteComponent";
import ECS from "../../ecs/ECS";
import { SpriteRender, Locator } from "../../ecs/systems/index";
import { GameEngine } from "../../lib/GameEngine";
import { Scene } from "../../lib/Scene";
import { Hero } from "../Entities/Hero/Hero";

export class Level1 extends Scene{
    private ecs = new ECS()

    constructor(game: GameEngine){
        super(game);
        this.ready()
    }

    ready(){
        const player = new Hero(0, 'player')
        player.getComponent(SpriteComponent).animations?.play('walkLeft')
        this.ecs.addEntity(player)
        this.ecs.addSystem(new SpriteRender(this.game))
        this.ecs.addSystem(new Locator())
    }
    
    public update(deltaTime: number): void {
        this.ecs.update()
    }
} 

export class Level2 extends Scene{
    public update(deltaTime: number): void {
        console.log("Cena 2")    
    }

    public render(): void {
        
    }
} 