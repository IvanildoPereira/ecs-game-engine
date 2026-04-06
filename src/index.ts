import { GameEngine } from "@lib/engine/GameEngine"
import { Level1 } from "./games/WildLifeSimulator/scenes/Level1"
import { GamepadInput, KeyboardInput, MouseInput } from "@lib/engine/Inputs";
import '../style.css'



const WildLifeSimulator = new GameEngine({
    canvas_id: '#canvas',
    fps: 60,
    current_scene: {
        name: 'teste',
        scene: (game) => new Level1(game)
    }
})

new KeyboardInput((raw) => WildLifeSimulator.handleInput(raw));
new MouseInput(document.querySelector('#canvas')!, (raw) => WildLifeSimulator.handleInput(raw));
new GamepadInput((raw) => WildLifeSimulator.handleInput(raw));

WildLifeSimulator.start()