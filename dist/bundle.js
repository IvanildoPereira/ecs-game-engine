/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/Player.ts":
/*!***********************!*\
  !*** ./src/Player.ts ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ Player)
/* harmony export */ });
/* harmony import */ var _state__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./state */ "./src/state.ts");

class Player {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.states = [
            new _state__WEBPACK_IMPORTED_MODULE_0__.StandingLeft(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.StandingRight(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.SittingLeft(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.SittingRight(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.RunningLeft(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.RunningRight(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.JumpingLeft(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.JumpingRight(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.FallingLeft(this),
            new _state__WEBPACK_IMPORTED_MODULE_0__.FallingRight(this)
        ];
        this.currentState = this.states[1];
        this.image = document.getElementById("dogImage");
        this.width = 200; // Width of each tile
        this.height = 181.83; // Height of each tile
        this.x = this.gameWidth / 2 - this.width / 2; // Putting the player in the middle - horizontally
        this.y = this.gameHeight - this.height; // Putting player down - vertically
        this.frameX = 0;
        this.frameY = 0;
        this.speed = 0;
        this.maxSpeed = 10;
        this.vy = 0;
        this.weight = 1.5;
        this.maxFrame = 6;
        this.fps = 30;
        this.frameTimer = 0;
        this.frameInterval = 1000 / this.fps;
    }
    draw(context, deltaTime) {
        if (this.frameTimer > this.frameInterval) {
            if (this.frameX < this.maxFrame)
                this.frameX++;
            else
                this.frameX = 0;
            this.frameTimer = 0;
        }
        else {
            this.frameTimer += deltaTime;
        }
        context.drawImage(this.image, this.width * this.frameX, this.height * this.frameY, this.width, this.height, this.x, this.y, this.width, this.height);
    }
    update(input) {
        this.currentState.handleInput(input);
        // Horizontal Movement
        this.x += this.speed;
        if (this.x <= 0)
            this.x = 0;
        else if (this.x >= this.gameWidth - this.width)
            this.x = this.gameWidth - this.width;
        // Vertical movement
        this.y += this.vy;
        if (!this.onGround()) {
            this.vy += this.weight;
        }
        else {
            this.vy = 0;
        }
        if (this.y > this.gameHeight - this.height)
            this.y = this.gameHeight - this.height; // prevent to player moving below ground level
    }
    setState(state) {
        this.currentState = this.states[state];
        this.currentState.enter();
    }
    onGround() {
        return this.y >= this.gameHeight - this.height;
    }
}


/***/ }),

/***/ "./src/input.ts":
/*!**********************!*\
  !*** ./src/input.ts ***!
  \**********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ inputHandler)
/* harmony export */ });
class inputHandler {
    constructor() {
        this.lastKey = "";
        window.addEventListener('keydown', (event) => {
            switch (event.key) {
                case "ArrowUp":
                    this.lastKey = "PRESS up";
                    break;
                case "ArrowLeft":
                    this.lastKey = "PRESS left";
                    break;
                case "ArrowRight":
                    this.lastKey = "PRESS right";
                    break;
                case "ArrowDown":
                    this.lastKey = "PRESS down";
                    break;
            }
        });
        window.addEventListener('keyup', (event) => {
            switch (event.key) {
                case "ArrowUp":
                    this.lastKey = "RELEASE up";
                    break;
                case "ArrowLeft":
                    this.lastKey = "RELEASE left";
                    break;
                case "ArrowRight":
                    this.lastKey = "RELEASE right";
                    break;
                case "ArrowDown":
                    this.lastKey = "RELEASE down";
                    break;
            }
        });
    }
}


/***/ }),

/***/ "./src/state.ts":
/*!**********************!*\
  !*** ./src/state.ts ***!
  \**********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "FallingLeft": () => (/* binding */ FallingLeft),
/* harmony export */   "FallingRight": () => (/* binding */ FallingRight),
/* harmony export */   "JumpingLeft": () => (/* binding */ JumpingLeft),
/* harmony export */   "JumpingRight": () => (/* binding */ JumpingRight),
/* harmony export */   "RunningLeft": () => (/* binding */ RunningLeft),
/* harmony export */   "RunningRight": () => (/* binding */ RunningRight),
/* harmony export */   "SittingLeft": () => (/* binding */ SittingLeft),
/* harmony export */   "SittingRight": () => (/* binding */ SittingRight),
/* harmony export */   "StandingLeft": () => (/* binding */ StandingLeft),
/* harmony export */   "StandingRight": () => (/* binding */ StandingRight),
/* harmony export */   "states": () => (/* binding */ states)
/* harmony export */ });
var states;
(function (states) {
    states[states["STADING_LEFT"] = 0] = "STADING_LEFT";
    states[states["STADING_RIGHT"] = 1] = "STADING_RIGHT";
    states[states["SITTING_LEFT"] = 2] = "SITTING_LEFT";
    states[states["SITTING_RIGHT"] = 3] = "SITTING_RIGHT";
    states[states["RUNNING_LEFT"] = 4] = "RUNNING_LEFT";
    states[states["RUNNING_RIGHT"] = 5] = "RUNNING_RIGHT";
    states[states["JUMPING_LEFT"] = 6] = "JUMPING_LEFT";
    states[states["JUMPING_RIGHT"] = 7] = "JUMPING_RIGHT";
    states[states["FALLING_LEFT"] = 8] = "FALLING_LEFT";
    states[states["FALLING_RIGHT"] = 9] = "FALLING_RIGHT";
})(states || (states = {}));
class State {
    constructor(state) {
        this.state = state;
    }
}
class StandingLeft extends State {
    constructor(player) {
        super("STANDING_LEFT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 1;
        this.player.speed = 0;
        this.player.maxFrame = 6;
    }
    handleInput(input) {
        if (input === "PRESS right")
            this.player.setState(states.RUNNING_RIGHT);
        else if (input === "PRESS left")
            this.player.setState(states.RUNNING_LEFT);
        else if (input === "PRESS down")
            this.player.setState(states.SITTING_LEFT);
        else if (input === "PRESS up")
            this.player.setState(states.JUMPING_LEFT);
    }
}
class StandingRight extends State {
    constructor(player) {
        super("STANDING_RIGHT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 0;
        this.player.speed = 0;
        this.player.maxFrame = 6;
    }
    handleInput(input) {
        if (input === "PRESS left")
            this.player.setState(states.RUNNING_LEFT);
        else if (input === "PRESS right")
            this.player.setState(states.RUNNING_RIGHT);
        else if (input === "PRESS down")
            this.player.setState(states.SITTING_RIGHT);
        else if (input === "PRESS up")
            this.player.setState(states.JUMPING_RIGHT);
    }
}
class SittingLeft extends State {
    constructor(player) {
        super("SITTING LEFT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 9;
        this.player.maxFrame = 4;
    }
    handleInput(input) {
        if (input === "PRESS right")
            this.player.setState(states.SITTING_RIGHT);
        //else if(input === "PRESS up") this.player.setState(states.STADING_LEFT);
        else if (input === "RELEASE down")
            this.player.setState(states.STADING_LEFT);
    }
}
class SittingRight extends State {
    constructor(player) {
        super("SITTING RIGHT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 8;
        this.player.maxFrame = 4;
    }
    handleInput(input) {
        if (input === "PRESS left")
            this.player.setState(states.SITTING_LEFT);
        //else if(input === "PRESS up") this.player.setState(states.STADING_RIGHT);
        else if (input === "RELEASE down")
            this.player.setState(states.STADING_RIGHT);
    }
}
class RunningLeft extends State {
    constructor(player) {
        super("RUNNING_LEFT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 7;
        this.player.speed = -this.player.maxSpeed;
        this.player.maxFrame = 8;
    }
    handleInput(input) {
        if (input === "PRESS right")
            this.player.setState(states.RUNNING_RIGHT);
        else if (input === "RELEASE left")
            this.player.setState(states.STADING_LEFT);
        else if (input === "PRESS down")
            this.player.setState(states.SITTING_LEFT);
    }
}
class RunningRight extends State {
    constructor(player) {
        super("RUNNING_RIGHT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 6;
        this.player.speed = this.player.maxSpeed;
        this.player.maxFrame = 8;
    }
    handleInput(input) {
        if (input === "PRESS left")
            this.player.setState(states.RUNNING_LEFT);
        else if (input === "RELEASE right")
            this.player.setState(states.STADING_RIGHT);
        else if (input === "PRESS down")
            this.player.setState(states.SITTING_RIGHT);
    }
}
class JumpingLeft extends State {
    constructor(player) {
        super("JUMPING LEFT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 3;
        if (this.player.onGround())
            this.player.vy -= 40;
        this.player.speed = -this.player.maxSpeed * 0.5;
        this.player.maxFrame = 6;
    }
    handleInput(input) {
        if (input === "PRESS right")
            this.player.setState(states.JUMPING_RIGHT);
        else if (this.player.onGround())
            this.player.setState(states.STADING_LEFT);
        else if (this.player.vy > 0)
            this.player.setState(states.FALLING_LEFT);
    }
}
class JumpingRight extends State {
    constructor(player) {
        super("JUMPING RIGHT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 2;
        if (this.player.onGround())
            this.player.vy -= 40;
        this.player.speed = this.player.maxSpeed * 0.5;
        this.player.maxFrame = 6;
    }
    handleInput(input) {
        if (input === "PRESS left")
            this.player.setState(states.JUMPING_LEFT);
        else if (this.player.onGround())
            this.player.setState(states.STADING_RIGHT);
        else if (this.player.vy > 0)
            this.player.setState(states.FALLING_RIGHT);
    }
}
class FallingLeft extends State {
    constructor(player) {
        super("FALLING LEFT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 5;
        this.player.maxFrame = 6;
    }
    handleInput(input) {
        if (input === "PRESS right")
            this.player.setState(states.FALLING_RIGHT);
        else if (this.player.onGround())
            this.player.setState(states.STADING_LEFT);
    }
}
class FallingRight extends State {
    constructor(player) {
        super("FALLING RIGHT");
        this.player = player;
    }
    enter() {
        this.player.frameY = 4;
        this.player.maxFrame = 6;
    }
    handleInput(input) {
        if (input === "PRESS left")
            this.player.setState(states.FALLING_LEFT);
        else if (this.player.onGround())
            this.player.setState(states.STADING_RIGHT);
    }
}


/***/ }),

/***/ "./src/utils.ts":
/*!**********************!*\
  !*** ./src/utils.ts ***!
  \**********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "drawStatusText": () => (/* binding */ drawStatusText)
/* harmony export */ });
const drawStatusText = (context, input, player) => {
    context.font = "28px Helvetica";
    context.fillText("Last Input: " + input.lastKey, 20, 40);
    context.fillText("Active state: " + player.currentState.state, 20, 80);
};


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be isolated against other modules in the chunk.
(() => {
/*!*********************!*\
  !*** ./src/init.ts ***!
  \*********************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _input__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./input */ "./src/input.ts");
/* harmony import */ var _Player__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./Player */ "./src/Player.ts");
/* harmony import */ var _utils__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./utils */ "./src/utils.ts");



window.addEventListener('load', () => {
    const loading = document.getElementById('loading');
    loading.style.display = 'none';
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const player = new _Player__WEBPACK_IMPORTED_MODULE_1__["default"](canvas.width, canvas.height);
    const input = new _input__WEBPACK_IMPORTED_MODULE_0__["default"]();
    let lastTime = 0;
    const animate = (timeStamp) => {
        const deltaTime = timeStamp - lastTime;
        lastTime = timeStamp;
        ctx.clearRect(0, 0, canvas.width, canvas.height); // Clean canvas between each frames
        player.update(input.lastKey);
        player.draw(ctx, deltaTime);
        (0,_utils__WEBPACK_IMPORTED_MODULE_2__.drawStatusText)(ctx, input, player);
        requestAnimationFrame(animate);
    };
    animate(0);
});

})();

/******/ })()
;
//# sourceMappingURL=bundle.js.map