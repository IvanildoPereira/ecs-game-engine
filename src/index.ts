import { GameEngine } from "./lib/GameEngine"
import { Level1 } from "./RPGGame/scenes/Level1"

const engine = new GameEngine({
    canvas_id: '#canvas',
    fps: 60,
    current_scene:{
        name: 'teste',
        scene: (game) => new Level1(game)
    }
})

engine.start()