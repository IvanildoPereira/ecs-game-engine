import Component from "./Component";
import ECS from "./ECS";
import Entity from "./Entity";
import System from "./System";

let ecs = new ECS();
let player = new Entity(1, "player")
ecs.addEntity(player);

class Position extends Component {
    constructor(public x: number, public y: number) { super(); }
}

ecs.update();

/*let position = new Position(5, 5);
//player.addComponent(position);

class Locator extends System {
    componentsRequired = new Set<Function>([Position]);
    update(entities: Set<Entity>): void { 
        console.log("Locator Runing")
    }
}

let locator = new Locator();
ecs.addSystem(locator);
ecs.update();
*/