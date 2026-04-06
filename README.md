# 🎮 ECS Game Engine

A **personal project** built to explore the fundamentals of game engine architecture, **Entity-Component-System (ECS)** patterns, and 2D rendering with **TypeScript** and **HTML5 Canvas**.

> [!NOTE]
> This is a project created for personal learning and exploration. It is not intended for production-grade use as a standalone library, but rather as a playground to understand how game engines work under the hood.

---

## 🌟 Key Features

### 🧩 **ECS Architecture (Entity-Component-System)**
A custom, **component-based architecture** that decouples game state from processing logic to ensure a flexible development workflow.

- **Entities (Identity)**:
  - Lightweight containers identified by a unique ID.
  - Entities do not contain logic; they act as a "glue" for various data components.
- **Components (Data Structures)**:
  - Simple classes containing properties with no methods (e.g., `Position`, `Health`, `RigidBody`).
  - Can be added or removed at runtime to dynamically change an entity's nature (e.g., stopping a render by removing its `Sprite` component).
- **Systems (Logic & Processors)**:
  - Independent modules that run on every frame update.
  - Each system defines a "Component Requirement Set" (e.g., `PhysicsSystem` needs `Transform` + `RigidBody`).
  - High efficiency by filtering only relevant entities and processing them in isolated loops.
- **Engine Lifecycle**:
  - Implementation of **defer-to-sync** updates: new entities and destructions are processed at the end of frames to avoid concurrent modification errors during iteration.
  - Built-in **Event Bus** for inter-system communication (e.g., handling collision events or entity deaths).

### 🧠 **Advanced AI & Steering**
- **Utility AI (UtilitySystem)**: Implement complex decision-making NPCs that evaluate world states to choose the best action.
- **Steering Behaviors Suite**: Built-in support for:
  - `Arrive`, `Flee`, `Pursue`, `Wander`
  - `Separation`, `Avoidance`, `Evade`, `Follow`
- **Context Steering**: Sophisticated multi-vector steering for complex obstacle avoidance and group navigation.
- **Sensors & Vision**: Integrated `RaycastComponent` and `MultiSensorComponent` for entity perception.

### ⚡ **Physics & Grid**
- **Spatial Grid Partitioning**: Spatial partitioning for entity management and proximity checks.
- **Collision Detection**: Box-collider based systems with spatial grid support.
- **Rigid Body Mechanics**: Built-in physics integration for movement, gravity, and force application.

### 🎮 **Input & Rendering**
- **Multi-Input Support**: Ready-to-use boilerplate for **Keyboard**, **Mouse**, and **Gamepad**.
- **Sprite Animation System**: Support for sprite sheets, frame-based animations, and dynamic rendering.
- **Scene Management**: Easily switch between levels, menus, and game states.

## 🎯 Learning Goals

This project was built to understand and implement:
- **ECS (Entity-Component-System)** patterns from the ground up.
- **Steering Behaviors** for complex NPC movement.
- **Utility AI** for advanced decision-making.
- **Spatial Partitioning** using grids to optimize entity proximity checks.
- **Physics and Collision** detection in a 2D environment.

## 🛠️ Build & Run

1. **Install dependencies**: `npm install`
2. **Start the dev environment**: `npm run dev`
3. **Build**: `npm run build`

## 🕹️ Simple Usage Example

```typescript
import { GameEngine, KeyboardInput, MouseInput } from "./src/lib"
import { MyGameScene } from "./src/games/MyGame/scenes/Level"

const engine = new GameEngine({
    canvas_id: '#canvas',
    fps: 60,
    current_scene: {
        name: 'Introduction',
        scene: (game) => new MyGameScene(game)
    }
})

new KeyboardInput((raw) => engine.handleInput(raw));
new MouseInput(document.querySelector('#canvas')!, (raw) => engine.handleInput(raw));

engine.start();
```

---

## 📂 Project Structure
- `src/lib/engine`: Core logic (Entities, Systems, Game loop).
- `src/lib/components`: AI, Physics, and Transform data structures.
- `src/lib/systems`: Render, Collision, and AI logic implementations.
- `src/games`: Experiments and small demos built with the engine.

---

*Made for the love of game dev and learning.*
