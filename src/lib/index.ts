/** Barrel principal da lib (ECS, engine, inputs). `Vector2` em `@lib/math`. Systems em `@lib/systems` ou no barrel do level (`../Systems`). */

export { default as ECS } from "./engine/ecs/ECS";
export { default as System, type SystemContext } from "./engine/ecs/System";
export { default as Entity, type ComponentClass, type IEntity } from "./engine/ecs/Entity";
export type { default as Component } from "./engine/ecs/Component";

export { GameEngine } from "./engine/GameEngine";
export { Scene } from "./engine/Scene";
export { Action } from "./engine/Inputs/Action";
export { InputEvent } from "./engine/Inputs/events";

export { eventBus } from "./managers/EventBus";
