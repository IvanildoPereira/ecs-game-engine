import { Scene } from "../../lib/Scene";

export class Level1 extends Scene{
    public update(deltaTime: number): void {
        console.log("Cena 1")    
        this.game.changeScene('name', new Level2(this.game))
    }

    public render(): void {
        
    }
} 

export class Level2 extends Scene{
    public update(deltaTime: number): void {
        console.log("Cena 2")    
    }

    public render(): void {
        
    }
} 