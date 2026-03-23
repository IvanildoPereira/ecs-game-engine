import Vector2 from "@lib/systems/Physics/Vector2";

export class ContextMap {
    numDirections: number;
    interest: Float32Array;
    danger: Float32Array;
    directions: Vector2[];

    constructor(numDirections: number = 8) {
        this.numDirections = numDirections;
        this.interest = new Float32Array(numDirections);
        this.danger = new Float32Array(numDirections);
        this.directions = [];

        // Pre-calculate direction vectors
        for (let i = 0; i < numDirections; i++) {
            const angle = (i / numDirections) * Math.PI * 2;
            this.directions.push(new Vector2(Math.cos(angle), Math.sin(angle)));
        }
    }

    reset(): void {
        this.interest.fill(0);
        this.danger.fill(0);
    }

    addInterest(direction: Vector2, strength: number): void {
        for (let i = 0; i < this.numDirections; i++) {
            const dot = this.directions[i].dot(direction);
            if (dot > 0) {
                this.interest[i] += dot * strength;
            }
        }
    }

    addDanger(direction: Vector2, strength: number, spread = 0.5): void {
        for (let i = 0; i < this.numDirections; i++) {
            const dot = this.directions[i].dot(direction);
            if (dot > spread) {
                this.danger[i] = Math.max(this.danger[i], dot * strength);
            }
        }
    }

    getAverageDirection(): Vector2 {
        const result = new Vector2(0, 0);

        for (let i = 0; i < this.numDirections; i++) {
            const weight = Math.max(0, this.interest[i] - this.danger[i]);

            result.add(this.directions[i].clone().multiplyScalar(weight));
        }

        return result.normalize();
    }

    normalize(): void {
        let globalMax = 0;

        for (let i = 0; i < this.numDirections; i++) {
            if (this.interest[i] > globalMax) globalMax = this.interest[i];
            if (this.danger[i] > globalMax) globalMax = this.danger[i];
        }

        if (globalMax > 0) {
            for (let i = 0; i < this.numDirections; i++) {
                this.interest[i] /= globalMax;
                this.danger[i] /= globalMax;
            }
        }
    }
}