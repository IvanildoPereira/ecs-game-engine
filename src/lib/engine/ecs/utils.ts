import { IEntity } from "./Entity";

// utils/entityUtils.ts
export const isAlive = (entity?: IEntity): boolean => !!entity && !entity.destroyed;