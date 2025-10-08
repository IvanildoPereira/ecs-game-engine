import { TransformComponent } from "../../ecs/components/index";
import { SpriteComponent } from "../../ecs/components/Sprite/SpriteComponent";
import ECS from "../../ecs/ECS";
import Entity from "../../ecs/Entity";
import { SpriteRender, Locator } from "../../ecs/systems/index";
import { GameEngine } from "../../lib/GameEngine";
import { Action } from "../../lib/Inputs/Action";
import { Scene } from "../../lib/Scene";
import Vector2 from "../../lib/Vector2";
import { Hero } from "../Entities/Hero/Hero";

export class Level1 extends Scene{
    private ecs = new ECS()
    private player: Entity;

    constructor(game: GameEngine){
        super(game);
        this.player = new Hero(0, 'player')
        this.ready()
    }

    ready(){
        this.ecs.addEntity(this.player)
        this.ecs.addSystem(new SpriteRender(this.game))
        //this.ecs.addSystem(new Locator())

        this.registerAction('w', 'UP')
        this.registerAction('ArrowUp', 'UP')
        this.registerAction('a', 'LEFT')
        this.registerAction('s', 'DOWN')
        this.registerAction('d', 'RIGHT')
        this.registerAction(' ', 'JUMP')
    }
    
    public update(deltaTime: number): void {
        this.ecs.update()
    }

    public doAction(action: Action): void {
        const transform = this.player.getComponent(TransformComponent)
        const sprite = this.player.getComponent(SpriteComponent)
       
        if(action.type === "END") {
            if(action.name === 'UP') {
                sprite.animations?.play('standUp')
            }
            if(action.name === 'DOWN') {
                sprite.animations?.play('standDown')
            }
            if(action.name === 'LEFT') {
                sprite.animations?.play('standLeft')
            }
            if(action.name === 'RIGHT') {
                sprite.animations?.play('standRight')
            }
            return;
        };



        if(action.name === 'UP') {
            transform.position.add(new Vector2(0,-3))
            sprite.animations?.play('walkUp')
        }
        if(action.name === 'DOWN') {
            transform.position.add(new Vector2(0,3))
            sprite.animations?.play('walkDown')
        }
        if(action.name === 'LEFT') {
            transform.position.add(new Vector2(-3,0))
            sprite.animations?.play('walkLeft')
        }
        if(action.name === 'RIGHT') {
            transform.position.add(new Vector2(3,0))
            sprite.animations?.play('walkRight')
        }
    }
} 