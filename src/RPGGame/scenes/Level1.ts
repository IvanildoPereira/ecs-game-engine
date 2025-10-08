import ECS from "../../ecs/ECS";
import { SpriteRender } from "../../ecs/systems/index";
import { GameEngine } from "../../lib/GameEngine";
import { Scene } from "../../lib/Scene";
import { Hero } from "../Entities/Hero/Hero";
import { KeyboardControlSystem } from "../System/KeyboardControlSystem";

export class Level1 extends Scene{
    private ecs = new ECS()

    constructor(game: GameEngine){
        super(game);
        this.ready()
    }

    ready(){
        this.ecs.addEntity(new Hero(0, 'Hero'))
        this.ecs.addSystem(new SpriteRender())
        this.ecs.addSystem(new KeyboardControlSystem())

        this.registerAction('w', 'UP')
        this.registerAction('ArrowUp', 'UP')
        this.registerAction('a', 'LEFT')
        this.registerAction('s', 'DOWN')
        this.registerAction('d', 'RIGHT')
        this.registerAction(' ', 'JUMP')
    }
    
    public update(deltaTime: number): void {
        this.ecs.update()
        this.ecs.getSystem(SpriteRender)?.update(this.game.ctx, deltaTime)
        this.ecs.getSystem(KeyboardControlSystem)
    }
} 