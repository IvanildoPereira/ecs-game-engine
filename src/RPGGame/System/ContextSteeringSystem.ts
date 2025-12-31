import { ComponentClass, IEntity } from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import Vector2 from "../../lib/Vector2";
import {
    TransformComponent,
    RigidBodyComponent,
    MultiSensorComponent,
    FollowComponent,
    AvoidanceComponent,
    ContextDebugComponent,
    WanderComponent,
    FleeComponent,
    BoxColliderComponent,
} from "../components/index";

interface HandlerArgs {
    entity: IEntity;
    transform: TransformComponent;
    rigidbody: RigidBodyComponent;
    contextMap: ContextMap;
}

interface BehaviorConfig {
    handler: (args: HandlerArgs) => void;
    autoResetWeight: boolean;
}

class ContextMap {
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

export default class ContextSteeringSystem extends System {
    componentsRequired = new Set([TransformComponent, RigidBodyComponent]);

    private behaviors: Map<ComponentClass<any>, BehaviorConfig> = new Map();
    private contextMap: ContextMap;

    constructor(numDirections: number = 16) {
        super();
        this.contextMap = new ContextMap(numDirections);

        // Register behaviors
        this.behaviors.set(FollowComponent, {
            handler: this.computeSeek.bind(this),
            autoResetWeight: true
        });
        this.behaviors.set(FleeComponent, {
            handler: this.computeFlee.bind(this),
            autoResetWeight: true
        });
        this.behaviors.set(WanderComponent, {
            handler: this.computeWander.bind(this),
            autoResetWeight: true
        });
        this.behaviors.set(AvoidanceComponent, {
            handler: this.computeAvoidance.bind(this),
            autoResetWeight: false
        });
    }

    update(): void {
        for (const entity of this.getSystemEntities()) {
            const transform = entity.getComponent(TransformComponent);
            const rigidbody = entity.getComponent(RigidBodyComponent);
            if (!transform || !rigidbody) continue;

            // Reset context map for this entity
            this.contextMap.reset();

            // Process all active behaviors - they modify the context map
            let totalWeight = 0;
            for (const [behaviorComponent, config] of this.behaviors) {
                const component = entity.getComponent(behaviorComponent);
                const componentWeight = component?.weight ?? 0;
                if (!component || componentWeight <= 0) continue;

                config.handler({
                    entity,
                    transform,
                    rigidbody,
                    contextMap: this.contextMap
                });

                totalWeight += componentWeight;

                if (config.autoResetWeight) {
                    component.weight = 0;
                }

            }

            // If no behaviors are active, skip steering
            if (totalWeight <= 0) continue;

            // Resolve the best direction from context map
            const bestDirection = this.contextMap.getAverageDirection();
            // Apply steering
            if (bestDirection.length() > 0) {
                const smoothedDir = rigidbody.velocity.clone().normalize().multiplyScalar(0.3)
                    .add(bestDirection.multiplyScalar(0.7));
                rigidbody.velocity = smoothedDir.normalize().multiplyScalar(rigidbody.maxSpeed);
            }

            this.contextMap.normalize()

            this.debug(entity, bestDirection)

        }
    }

    private debug(entity: IEntity, finalDir: Vector2 | null) {
        const debugComp = entity.getComponent(ContextDebugComponent);
        const { directions, danger, interest } = this.contextMap
        if (debugComp) {
            // Clear and fill with current frame data
            debugComp.directions = directions.map((dir, i) => ({
                dir: dir.clone(),
                interest: interest[i],
                danger: danger[i]
            }));
            debugComp.finalDirection = finalDir?.clone() || new Vector2(); // finalDir is the normalized result
        }
    }

    private getTargetPosition(targetId?: string): Vector2 | undefined {
        return Array.from(this.ecs.getAllEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent)?.position;
    }

    // --- Behavior Computation (modifies context map) ---

    private computeSeek({ entity, transform, contextMap }: HandlerArgs): void {
        const seek = entity.getComponent(FollowComponent);
        const targetPosition = this.getTargetPosition(seek.targetId)
        if (!targetPosition) return;

        const toTarget = targetPosition.clone().subtract(transform.position);
        const distance = toTarget.length();

        if (distance < 0.1) return;

        const direction = toTarget.normalize();
        const strength = seek.weight * Math.min(1, distance / 10);

        contextMap.addInterest(direction, strength);
    }

    private computeFlee({ entity, transform, contextMap }: HandlerArgs): void {
        const flee = entity.getComponent(FleeComponent);
        const threatPosition = this.getTargetPosition(flee?.targetId)
        if (!threatPosition) return;

        const toThreat = threatPosition.clone().subtract(transform.position);
        const distance = toThreat.length();

        // Only flee if within flee radius
        if (distance > flee.fleeRadius) return;

        // Direction AWAY from threat
        const fleeDirection = toThreat.multiplyScalar(-1).normalize();

        // Stronger panic when closer
        const panicMultiplier = 1 - (distance / flee.fleeRadius);
        const strength = flee.weight * (1 + panicMultiplier * 2.0);

        // Add strong interest in fleeing direction
        contextMap.addInterest(fleeDirection, strength);

        // Add danger toward the threat
        contextMap.addDanger(toThreat.normalize(), strength * 0.5);
    }

    private computeWander({ entity, transform, rigidbody, contextMap }: HandlerArgs): void {
        const wander = entity.getComponent(WanderComponent);
        if (!wander) return;

        // Get current movement direction or use facing
        const currentDirection = transform.facing.clone().normalize();

        // Project a circle ahead of the entity
        const circleCenter = currentDirection.clone().multiplyScalar(wander.circleDistance);

        // Update wander angle with random displacement
        wander.wanderAngle += (Math.random() - 0.5) * wander.angleChange;

        // Calculate displacement on circle
        const displacement = new Vector2(
            Math.cos(wander.wanderAngle),
            Math.sin(wander.wanderAngle)
        ).multiplyScalar(wander.circleRadius);

        // Final wander direction
        const wanderDirection = circleCenter.add(displacement);

        //if (wanderDirection.length() < 0.1) return;

        // Add interest toward wander direction
        contextMap.addInterest(wanderDirection.normalize(), wander.weight);
    }

    private computeAvoidance({ entity, transform, contextMap }: HandlerArgs): void {
        const avoidance = entity.getComponent(AvoidanceComponent);
        const sensor = entity.getComponent(MultiSensorComponent)?.sensors.get("avoidance");

        if (!avoidance || !sensor || sensor.detectedEntities.length === 0) return;

        const origin = transform.getCenter();

        for (const detected of sensor.detectedEntities.values()) {
            const otherTransform = detected.entity.getComponent(TransformComponent);
            const box = detected.entity.getComponent(BoxColliderComponent);
            if (!box || !otherTransform) continue;

            // 1. Find the closest point on the obstacle to our current position
            const closestPoint = box.closestPoint(
                origin,
                otherTransform.position
            );

            // 2. Calculate vector to the obstacle
            const toObstacle = closestPoint.subtract(origin);
            const distance = toObstacle.length();

            const sensorRadius = sensor.range || 50;

            const distanceToCollider = Math.max(0, 1 - (distance / sensorRadius));

            if (distance > sensor.range || distance === 0) continue;

            const strength = distanceToCollider * avoidance.weight

            const dirToObstacle = toObstacle.clone().normalize();

            const forward = transform.facing.clone().normalize();
            const facingDot = Math.max(0, dirToObstacle.dot(forward));

            // Stronger danger when obstacle blocks forward motion
            contextMap.addDanger(
                dirToObstacle,
                strength * (1 + facingDot * 2.0)
            );

            const sideStepDir = new Vector2(-dirToObstacle.y, dirToObstacle.x);

            // Check if we should side-step left or right based on our current heading
            const dot = transform.facing.dot(sideStepDir);
            if (dot < 0) sideStepDir.multiplyScalar(-1);
            contextMap.addInterest(sideStepDir, strength);
        }
    }
}

/*
    addDanger(direction: Vector2, strength: number, spread: number = 0.5): void {
        for (let i = 0; i < this.numDirections; i++) {
            const dot = this.directions[i].dot(direction);
            if (dot > 0) {
                //const influence = Math.max(0, (dot - (1 - spread)) / spread);
                this.danger[i] = Math.max(this.danger[i], dot * strength);
            }
        }
    }

     private computeAvoidance({ entity, transform, contextMap }: HandlerArgs): void {
        const avoidance = entity.getComponent(AvoidanceComponent);
        const sensor = entity.getComponent(MultiSensorComponent)?.sensors.get("avoidance");

        // Ensure component and sensor data exist
        if (!avoidance || !sensor || sensor.detectedEntities.length === 0) return;

        for (const detected of sensor.detectedEntities.values()) {
            const otherTransform = detected.entity.getComponent(TransformComponent);
            const box = detected.entity.getComponent(BoxColliderComponent);
            if (!box || !otherTransform) continue;

            // 1. Find the closest point on the obstacle to our current position
            const closestPoint = box.closestPoint(
                transform.position,
                otherTransform.position
            );

            // 2. Calculate vector to the obstacle
            const toObstacle = closestPoint.subtract(transform.position);
            const distance = toObstacle.length();

            const sensorRadius = sensor.range || 50;

            const distanceToCollider = Math.max(0, 1 - (distance / sensorRadius));

            const strength = distanceToCollider * distanceToCollider * avoidance.weight

            //const spread = Math.min(1, 0.3 + (1 - distance / sensorRadius));

            const normal = toObstacle.clone().normalize();

            // forward-facing danger boost
            //const forward = transform.facing.clone().normalize();
            //const facingDot = Math.max(0, normal.dot(forward));

            // Stronger danger when obstacle blocks forward motion
            contextMap.addDanger(
                normal,
                strength, // * (1 + facingDot * 2.0),
                0.7
            );
        }
    }
*/

