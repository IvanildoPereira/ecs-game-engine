import { Action } from "../../lib/Inputs/Action";

class KeyBoardEvent {
   constructor(public action: Action) {}
}

class MouseInputEvent {
   constructor(public action: Action) {}
}

export { KeyBoardEvent, MouseInputEvent };