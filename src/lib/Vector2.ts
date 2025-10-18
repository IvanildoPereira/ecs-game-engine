export default class Vector2 {
    x: number;
    y: number;

    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    // Returns the magnitude
    length(): number {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    // Returns a new Vector2 (does NOT modify this)
    clone(): Vector2 {
        return new Vector2(this.x, this.y);
    }

    // Add another vector (mutates this)
    add(v: Vector2): Vector2 {
        this.x += v.x;
        this.y += v.y;
        return this;
    }

    // Subtract another vector (mutates this)
    subtract(v: Vector2): Vector2 {
        this.x -= v.x;
        this.y -= v.y;
        return this;
    }

    // Multiply by scalar (mutates this)
    multiplyScalar(s: number): Vector2 {
        this.x *= s;
        this.y *= s;
        return this;
    }

    // Dot product
    dot(v: Vector2): number {
        return this.x * v.x + this.y * v.y;
    }

    // Cross product (2D)
    cross(v: Vector2): number {
        return this.x * v.y - this.y * v.x;
    }

    // Normalize (mutates this)
    normalize(): Vector2 {
        const len = this.length();
        if (len > 0) {
            this.x /= len;
            this.y /= len;
        }
        return this;
    }

    // Distance to another vector
    distance(v: Vector2): number {
        const dx = this.x - v.x;
        const dy = this.y - v.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // Reset to zero
    zero(): Vector2 {
        this.x = 0;
        this.y = 0;
        return this;
    }

    rotate(angle: number) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const nx = this.x * cos - this.y * sin;
        const ny = this.x * sin + this.y * cos;
        this.x = nx;
        this.y = ny;
        return this;
    }

    // Static helper to sum two vectors without mutating
    static add(a: Vector2, b: Vector2): Vector2 {
        return new Vector2(a.x + b.x, a.y + b.y);
    }

    static subtract(a: Vector2, b: Vector2): Vector2 {
        return new Vector2(a.x - b.x, a.y - b.y);
    }
}
