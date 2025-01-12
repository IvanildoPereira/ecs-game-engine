export default class Vector2{
    x: number;
    y: number;

    constructor(x: number, y: number){
        this.x = x;
        this.y = y;
    }

    // Length or magnetude
    length(): number{
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    add(vector2: Vector2): Vector2{
        this.x = vector2.x + this.x;
        this.y = vector2.y + this.y;
        return this;
    }

    subtract(vector2: Vector2): Vector2{
        this.x = vector2.x - this.x;
        this.y = vector2.y - this.y;
        return this;
    }

    scale(value: number): Vector2{
        this.x = this.x * value;
        this.y = this.y * value;
        return this;
    }

    dot(vector2: Vector2): number{
        return (this.x * vector2.x + this.y * vector2.y);
    }

    cross(vector2: Vector2): number{
        return (this.x * vector2.x - this.y * vector2.y);
    }

    normalize(): Vector2{
        let length = this.length();
        if (length > 0) {
            length = 1 / length;
        }
        return this.scale(length);
    }

    distance(vector2: Vector2): number{
        let x = this.x - vector2.x;
        let y = this.y - vector2.y;
        return Math.sqrt(x * x + y * y);
    }

    zero(){
        this.x = 0;
        this.y = 0;
        return this;
    }
}