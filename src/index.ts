import { GameEngine } from "./lib/engine/GameEngine"
import { Level1 } from "./WildLifeSimulator/scenes/Level1"
import { KeyboardInput } from "@lib/engine/Inputs/KeyboardInput";
import { GamepadInput } from "@lib/engine/Inputs/GamepadInput";
import { MouseInput } from "@lib/engine/Inputs/MouseInput";
import '../style.css'


const WildLifeSimulator = new GameEngine({
    canvas_id: '#canvas',
    fps: 60,
    current_scene:{
        name: 'teste',
        scene: (game) => new Level1(game)
    }
})

new KeyboardInput((raw) => WildLifeSimulator.handleInput(raw));
new MouseInput(document.querySelector('#canvas')!, (raw) => WildLifeSimulator.handleInput(raw));
new GamepadInput((raw) => WildLifeSimulator.handleInput(raw));

WildLifeSimulator.start()