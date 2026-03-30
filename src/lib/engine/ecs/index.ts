export { default as ECS } from "./ECS";
export { default as Entity, type ComponentClass, type IEntity } from "./Entity";
export { default as System, type SystemContext } from "./System";
export type { default as Component } from "./Component";
export { onEntityDestroyedEvent } from "./events";
export { isDestroyed } from "./utils";
