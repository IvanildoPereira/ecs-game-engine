export class WanderComponent2 {
    weight: number = 1.0;
    radius: number = 2.0;   
    distance: number = 3.0;
    jitter: number = 0.5;
    wanderAngle: number = 0;
}

export class FleeComponent2 {
    weight: number = 1.0;
    targetId?: string;
    panicDistance: number = 10.0; // Only flee if within this range
}