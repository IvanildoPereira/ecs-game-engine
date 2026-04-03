import Vector2 from "@lib/math/Vector2";

export class ContextMap {
    numDirections: number;
    interest: Float32Array;
    danger: Float32Array;
    directions: Vector2[];

    constructor(numDirections: number = 16) {
        this.numDirections = numDirections;
        this.interest = new Float32Array(numDirections);
        this.danger = new Float32Array(numDirections);
        this.directions = [];
        this.generateDirections()
    }

    generateDirections = () => {
        for (let i = 0; i < this.numDirections; i++) {
            const angle = (i / this.numDirections) * Math.PI * 2;
            const x = Math.round(Math.cos(angle) * 1e10) / 1e10;
            const y = Math.round(Math.sin(angle) * 1e10) / 1e10;
            this.directions.push(new Vector2(x, y));
        }
    }

    decay(interestFactor = 0, dangerFactor = 0, threshold = 0): void {
        for (let i = 0; i < this.numDirections; i++) {
            this.interest[i] *= interestFactor;
            this.danger[i] *= dangerFactor;
            if (this.interest[i] < threshold) this.interest[i] = 0;
            if (this.danger[i] < threshold) this.danger[i] = 0;
        }
    }

    reset(): void {
        this.interest.fill(0);
        this.danger.fill(0);
    }

    addInterest(direction: Vector2, strength: number): void {
        for (let i = 0; i < this.numDirections; i++) {
            const dot = this.directions[i].dot(direction);
            if (dot > 0) this.interest[i] = this.interest[i] + dot * strength;
        }
    }

    addDanger(direction: Vector2, strength: number): void {
        for (let i = 0; i < this.numDirections; i++) {
            const dot = this.directions[i].dot(direction);
            if (dot > 0) this.danger[i] = this.danger[i] + dot * strength;
        }
    }

    getBestDirection(): Vector2 {
        const result = new Vector2(0, 0);
        for (let i = 0; i < this.numDirections; i++) {
            if (this.danger[i] >= this.interest[i]) continue;
            const weight = Math.max(0, this.interest[i] - this.danger[i]);
            result.add(this.directions[i].clone().multiplyScalar(weight));
        }
        const length = result.length();
        return length > 0 ? result.clone().normalize() : new Vector2().zero();
    }
}