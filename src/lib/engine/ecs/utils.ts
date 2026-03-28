import { IEntity } from "./Entity";

// utils/entityUtils.ts
export const isDestroyed = (entity?: IEntity): boolean => !entity || (entity.destroyed);