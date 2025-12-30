import { ComponentClass, IEntity } from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import Vector2 from "../../lib/Vector2";
import { FleeComponent, FollowComponent, PatrolComponent, WanderComponent, RigidBodyComponent, TransformComponent, ArriveComponent, AvoidanceComponent, MultiSensorComponent } from "../components/index";


interface handlerArgs {
    entity: IEntity, transform: TransformComponent, rigidbody: RigidBodyComponent
}
interface behaviorConfig {
    handler: (args: handlerArgs) => Vector2,
    autoResetWeight: boolean
}
export default class NPCMovementSystem extends System {
    componentsRequired = new Set([TransformComponent, RigidBodyComponent]);

    private behaviors: Map<ComponentClass<any>, behaviorConfig> = new Map();

    constructor() {
        super();
        this.behaviors.set(ArriveComponent, {
            handler: this.computeArrive.bind(this),
            autoResetWeight: false
        })
        this.behaviors.set(FleeComponent, {
            handler: this.computeFlee.bind(this),
            autoResetWeight: true
        });
        this.behaviors.set(FollowComponent, {
            handler: this.computeFollow.bind(this),
            autoResetWeight: true
        });
        this.behaviors.set(PatrolComponent, {
            handler: this.computePatrol.bind(this),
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

            // Blend steering from all active behaviors
            let steering = new Vector2(0, 0);

            for (const [behaviorComponent, config] of this.behaviors) {
                const component = entity.getComponent(behaviorComponent);
                const componentWeight = component?.weight ?? 0
                if (!component && componentWeight <= 0) continue;

                const force = config.handler({
                    entity,
                    transform,
                    rigidbody,
                });
                steering = steering.add(force.multiplyScalar(componentWeight));


                if (config.autoResetWeight) {
                    component.weight = 0;
                }
            }

            // Apply final steering
            if (steering.length() > 0) {
                rigidbody.velocity = steering.normalize().multiplyScalar(rigidbody.maxSpeed);
            }
        }
    }

    private getTargetPosition(targetId?: string): Vector2 | undefined {
        return Array.from(this.getSystemEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent)?.position;
    }

    // --- Behavior Computation (return Vector2) ---

    private computeArrive({ entity, transform, rigidbody }: handlerArgs): Vector2 {
        const arrive = entity.getComponent(ArriveComponent);
        const target = arrive.target;
        if (!target) return new Vector2(0, 0);

        const toTarget = arrive.target.clone().subtract(transform.position);
        const distance = toTarget.length();

        // Check if arrived
        if (distance < arrive.arriveRadius) {
            arrive.arrived = true;
            return new Vector2(0, 0);
        }

        arrive.arrived = false;

        return toTarget
            .normalize()
            .multiplyScalar(rigidbody.maxSpeed);
    }

    private computeFollow({ entity, transform, rigidbody }: handlerArgs): Vector2 {
        const follow = entity.getComponent(FollowComponent);
        const target = this.getTargetPosition(follow.targetId);
        if (!target) return new Vector2(0, 0);

        return target.clone()
            .subtract(transform.position)
            .normalize()
            .multiplyScalar(follow.speed);
    }

    private computeFlee({ entity, transform, rigidbody }: handlerArgs): Vector2 {
        const flee = entity.getComponent(FleeComponent);
        const target = this.getTargetPosition(flee.targetId);;
        if (!target) return new Vector2(0, 0);

        const offset = transform.position.clone().subtract(target);
        if (offset.length() > flee.fleeRadius) return new Vector2(0, 0);

        return offset.normalize().multiplyScalar(flee.speed);
    }

    private computePatrol({ entity, transform, rigidbody }: handlerArgs): Vector2 {
        const patrol = entity.getComponent(PatrolComponent);
        if (!patrol || patrol.patrolPoints.length === 0) return new Vector2(0, 0);

        const targetPoint = patrol.patrolPoints[patrol.currentIndex];
        const offset = targetPoint.clone().subtract(transform.position);

        if (offset.length() < 0.5) {
            patrol.currentIndex = (patrol.currentIndex + 1) % patrol.patrolPoints.length;
            return new Vector2(0, 0);
        }

        return offset.normalize().multiplyScalar(patrol.speed);
    }

    private computeWander({ entity, transform, rigidbody }: handlerArgs): Vector2 {
        const wander = entity.getComponent(WanderComponent);
        if (!wander) return new Vector2(0, 0);

        const velocityDir = rigidbody.velocity.length() > 0
            ? rigidbody.velocity.clone().normalize()
            : new Vector2(1, 0);

        const circleCenter = velocityDir.clone().multiplyScalar(wander.circleDistance);
        wander.wanderAngle += (Math.random() - 0.5) * wander.angleChange;

        const displacement = new Vector2(Math.cos(wander.wanderAngle), Math.sin(wander.wanderAngle))
            .multiplyScalar(wander.circleRadius);

        return circleCenter.add(displacement).normalize().multiplyScalar(wander.speed);
    }

    private computeAvoidance({ entity, transform, rigidbody }: handlerArgs): Vector2 {
        const avoidance = entity.getComponent(AvoidanceComponent);
        const multiSensor = entity.getComponent(MultiSensorComponent);

        if (!avoidance || !multiSensor) return new Vector2(0, 0);

        const sensor = multiSensor.sensors.get("avoidance");
        if (!sensor || sensor.detectedEntities.length === 0) return new Vector2(0, 0);

        let totalAvoidanceForce = new Vector2(0, 0);
        const currentVelocity = rigidbody.velocity.length() > 0
            ? rigidbody.velocity.clone().normalize()
            : transform.facing.clone().normalize();

        // Process ALL nearby obstacles, not just one
        for (const detected of sensor.detectedEntities) {
            const otherTransform = detected.entity.getComponent(TransformComponent);
            if (!otherTransform) continue;

            const toObstacle = otherTransform.position.clone().subtract(transform.position);
            const distance = detected.distance;

            if (distance < 0.1) continue; // Skip if too close (avoid division issues)

            // Calculate repulsion force - push AWAY from obstacle
            const repulsionDir = transform.position.clone().subtract(otherTransform.position).normalize();

            // Inverse square falloff - exponential strength as we get closer
            const distanceRatio = distance / sensor.range;
            const strength = Math.pow(1 - distanceRatio, 2); // Quadratic falloff

            // Weight obstacles in front more heavily
            const dotProduct = currentVelocity.dot(toObstacle.normalize());
            const forwardWeight = dotProduct > 0 ? (1 + dotProduct) : 0.5; // Still avoid things behind, but less

            const avoidForce = repulsionDir.multiplyScalar(strength * forwardWeight);
            totalAvoidanceForce = totalAvoidanceForce.add(avoidForce);
        }

        if (totalAvoidanceForce.length() === 0) return new Vector2(0, 0);

        // Return the combined avoidance force
        const maxForce = avoidance.strength ?? 1.0;
        return totalAvoidanceForce.normalize().multiplyScalar(rigidbody.maxSpeed * maxForce);
    }

}

