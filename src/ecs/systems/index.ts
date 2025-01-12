import { Position } from "../components/index";
import Entity from "../Entity";
import System from "../System";

export class Locator extends System {
    componentsRequired = new Set<Function>([Position]);
    update(entities: Set<Entity>): void { 
        console.log(entities)
    }
}