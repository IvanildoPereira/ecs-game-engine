import { Action } from "@lib/engine/Inputs/Action";

class KeyBoardEvent {
   constructor(public action: Action) {}
}

class MouseInputEvent {
   constructor(public action: Action) {}
}

export { KeyBoardEvent, MouseInputEvent };