import { ComponentClass, IEntity } from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import { raycast } from "../../lib/raycast";
import Vector2 from "../../lib/Vector2";
import ArriveComponent from "../components/ArriveComponent";
import {
    TransformComponent,
    RigidBodyComponent,
    FollowComponent,
    FleeComponent,
    WanderComponent,
    AvoidanceComponent,
    RaycastComponent,
    ContextDebugComponent,
} from "../components/index";
interface handlerArgs {
    entity: IEntity, transform: TransformComponent, rigidbody: RigidBodyComponent, interest: any, danger: any, directions: any
}
interface behaviorConfig {
    handler: (args: handlerArgs) => void,
    autoResetWeight: boolean
}



export default class ContextSteeringSystem extends System {
    componentsRequired = new Set([TransformComponent, RigidBodyComponent]);
    private behaviors: Map<ComponentClass<any>, behaviorConfig> = new Map();
    private NUM_DIRECTIONS: number
    private directions: Vector2[]

    constructor() {
        super();
        this.NUM_DIRECTIONS = 16; // number of rays around the NPC
        this.directions = this.generateCleanDirections(this.NUM_DIRECTIONS);
        this.behaviors.set(ArriveComponent, {
            handler: this.evaluateArrive.bind(this),
            autoResetWeight: false
        })
        this.behaviors.set(FleeComponent, {
            handler: this.evaluateFlee.bind(this),
            autoResetWeight: true
        });
        this.behaviors.set(FollowComponent, {
            handler: this.evaluateFollow.bind(this),
            autoResetWeight: true
        });
        this.behaviors.set(WanderComponent, {
            handler: this.evaluateWander.bind(this),
            autoResetWeight: true
        });
        this.behaviors.set(AvoidanceComponent, {
            handler: this.evaluateAvoidance.bind(this),
            autoResetWeight: false
        });
    }

    generateCleanDirections(num: number): Vector2[] {
        const directions: Vector2[] = [];

        for (let i = 0; i < num; i++) {
            const angle = (i / num) * Math.PI * 2;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            // Round to 2 decimals for readability and stability
            const roundedX = Math.round(x * 100) / 100;
            const roundedY = Math.round(y * 100) / 100;

            directions.push(new Vector2(roundedX, roundedY).normalize());
        }

        return directions;
    }


    update() {
        for (const entity of this.getSystemEntities()) {
            const transform = entity.getComponent(TransformComponent);
            const rigidbody = entity.getComponent(RigidBodyComponent);

            if (!transform || !rigidbody) continue;

            const interest = new Array(this.NUM_DIRECTIONS).fill(0);
            const danger = new Array(this.NUM_DIRECTIONS).fill(0);

            for (const [behaviorComponent, config] of this.behaviors) {
                const component = entity.getComponent(behaviorComponent);
                if (!component || (component.weight !== undefined && component.weight <= 0)) continue;

                config.handler({
                    entity, transform, rigidbody,
                    interest, danger,
                    directions: this.directions
                });

                if (config.autoResetWeight && component.weight !== undefined) {
                    component.weight = 0;
                }
            }

            // 1. Calculate weighted average direction
            let finalDir = new Vector2(0, 0);
            for (let i = 0; i < this.NUM_DIRECTIONS; i++) {
                const contribution = Math.max(0, interest[i] - danger[i]);
                if (contribution > 0) {
                    finalDir.add(this.directions[i].clone().multiplyScalar(contribution));
                }
            }

            if (finalDir.lengthSq() > 0.01) {
                // 1. Get the direction the NPC *wants* to go
                const direction = finalDir.clone().normalize();

                // 2. This is the velocity the NPC *should* have
                const targetVelocity = direction.multiplyScalar(rigidbody.maxSpeed);
                rigidbody.velocity.x += (targetVelocity.x - rigidbody.velocity.x) * 0.2;
                rigidbody.velocity.y += (targetVelocity.y - rigidbody.velocity.y) * 0.2;

            }

            const debug = entity.getComponent(ContextDebugComponent);
            if (debug) {
                debug.reset()
                // Map your internal interest/danger arrays to the component
                debug.directions = this.directions.map((dir, i) => ({
                    dir: dir.clone(),
                    interest: interest[i],
                    danger: danger[i]
                }));

                // Save the final normalized direction
                debug.finalDirection = finalDir.clone();
            }
        }
    }

    private getTargetPosition(targetId?: string): Vector2 | undefined {
        return Array.from(this.getSystemEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent)?.position;
    }

    evaluateFollow({ entity, transform, interest, directions }: handlerArgs) {
        const follow = entity.getComponent(FollowComponent);
        const target = this.getTargetPosition(follow.targetId);
        if (!target) return;

        // 1. Get direction to target (Target - Self)
        const toTarget = target.clone().subtract(transform.position).normalize();

        // 2. Compare our 8/16 directions to that direction
        for (let i = 0; i < directions.length; i++) {
            // Dot product gives 1.0 if perfectly aligned, 0 if perpendicular
            const align = Math.max(0, directions[i].dot(toTarget));

            // Save the highest interest value for this ray
            interest[i] = Math.max(interest[i], align * follow.weight);
        }
    }

    evaluateFlee({ entity, transform, danger, directions }: handlerArgs) {
        const flee = entity.getComponent(FleeComponent);
        const target = this.getTargetPosition(flee.targetId);
        if (!target) return;

        const toThreat = target.clone().subtract(transform.position);
        const dist = toThreat.length();

        // Only flee if the threat is within the flee radius
        if (dist > flee.fleeRadius) return;

        const dirToThreat = toThreat.normalize();

        for (let i = 0; i < directions.length; i++) {
            const align = Math.max(0, directions[i].dot(dirToThreat));

            // Weight increases the closer the threat is
            const proximityWeight = (1 - dist / flee.fleeRadius);
            const totalDanger = align * proximityWeight * flee.weight;

            danger[i] = Math.max(danger[i], totalDanger);
        }
    }

    // --- UPDATED BEHAVIORS ---

    evaluateArrive({ entity, transform, rigidbody, interest, directions }: handlerArgs) {
        const arrive = entity.getComponent(ArriveComponent);
        const toTarget = arrive.target.clone().subtract(transform.position);
        const dist = toTarget.length();

        if (dist < 5) { // Small deadzone to prevent vibrating
            arrive.arrived = true;
            return;
        }
        arrive.arrived = false;

        const dirToTarget = toTarget.normalize();

        // Slow down as we get closer (Arrive behavior)
        const slowingRadius = arrive.arriveRadius * 2;
        const rampedSpeed = (dist / slowingRadius);
        const weight = Math.min(arrive.weight, rampedSpeed);

        for (let i = 0; i < directions.length; i++) {
            const align = Math.max(0, directions[i].dot(dirToTarget));
            interest[i] = Math.max(interest[i], align * weight);
        }
    }

    evaluateWander({ entity, transform, interest, directions }: handlerArgs) {
        const wander = entity.getComponent(WanderComponent);

        // 1. Update the wander angle (the "jitter")
        // This moves the target point slightly around the edge of the circle
        wander.wanderAngle += (Math.random() - 0.5) * wander.angleChange;

        // 2. Calculate the center of the wander circle 
        // It must be placed in front of where the NPC is currently FACING
        const circleCenter = transform.facing.clone().multiplyScalar(wander.circleDistance);

        // 3. Calculate the displacement vector (the point on the circle)
        const displacement = new Vector2(
            Math.cos(wander.wanderAngle) * wander.circleRadius,
            Math.sin(wander.wanderAngle) * wander.circleRadius
        );

        // 4. The target direction is the sum of the center and the displacement
        const wanderTargetDir = circleCenter.add(displacement).normalize();

        // 5. Fill interest
        for (let i = 0; i < directions.length; i++) {
            const dot = directions[i].dot(wanderTargetDir);
            interest[i] = Math.max(interest[i], dot * wander.weight);
        }
    }

    evaluateAvoidance({ entity, transform, danger, directions }: handlerArgs) {
        const avoidance = entity.getComponent(AvoidanceComponent);
        const obstacles = Array.from(this.ecs.getAllEntities()).filter(e => e !== entity);
        const origin = transform.position;

        for (let i = 0; i < directions.length; i++) {
            const dir = directions[i];
            const hit = raycast(origin, dir, avoidance.radius, obstacles);

            if (hit) {

                const distanceFactor = 1.0 - (hit.distance / avoidance.radius);
                danger[i] = Math.max(danger[i], distanceFactor * avoidance.weight);
            }
        }
    }
}