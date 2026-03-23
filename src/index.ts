import { GameEngine } from "./lib/engine/GameEngine"
import { Level1 } from "./RPGGame/scenes/Level1"
import '../style.css'

const engine = new GameEngine({
    canvas_id: '#canvas',
    fps: 60,
    current_scene:{
        name: 'teste',
        scene: (game) => new Level1(game)
    }
})

engine.start()