import Component from "../../lib/ecs/Component";
import Entity, { ComponentClass } from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import Vector2 from "../../lib/Vector2";
import { AvoidanceComponent, BoxColliderComponent, FleeComponent, FollowComponent, PatrolComponent, WanderComponent, RigidBodyComponent, TransformComponent } from "../components/index";
import { raycast } from "../ultis/raycast";

export default class NPCMovementSystem extends System {
    componentsRequired = new Set([TransformComponent, RigidBodyComponent]);

    private behaviorHandlers: Map<ComponentClass<Component>, (entity: Entity, transform: TransformComponent, rigidbody: RigidBodyComponent, deltaTime: number) => Vector2> = new Map();

    constructor() {
        super();
        // Map behaviors to handlers (return Vector2 steering)
        this.behaviorHandlers.set(FleeComponent, this.computeFlee.bind(this));
        this.behaviorHandlers.set(FollowComponent, this.computeFollow.bind(this));
        this.behaviorHandlers.set(PatrolComponent, this.computePatrol.bind(this));
        this.behaviorHandlers.set(WanderComponent, this.computeWander.bind(this));
        this.behaviorHandlers.set(AvoidanceComponent, this.computeAvoidance.bind(this));
    }

    update(deltaTime: number): void {
        for (const entity of this.getSystemEntities()) {
            const transform = entity.getComponent(TransformComponent);
            const rigidbody = entity.getComponent(RigidBodyComponent);
            if (!transform || !rigidbody) continue;

            // Blend steering from all active behaviors
            let steering = new Vector2(0, 0);

            for (const [behavior, handler] of this.behaviorHandlers) {
                if (entity.hasComponent(behavior)) {
                    const force = handler(entity, transform, rigidbody, deltaTime);
                    steering = steering.add(force);
                }
            }

            // Apply final steering
            if (steering.length() > 0) {
                rigidbody.velocity = steering.normalize().multiplyScalar(rigidbody.maxSpeed);
            }
        }
    }

    private getTargetTransform(targetId: string): TransformComponent | undefined {
        return Array.from(this.getSystemEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent);
    }

    // --- Behavior Computation (return Vector2) ---

    private computeFollow(entity: Entity, transform: TransformComponent, rigidbody: RigidBodyComponent, deltaTime: number): Vector2 {
        const follow = entity.getComponent(FollowComponent);
        const target = this.getTargetTransform(follow.targetId);
        if (!target) return new Vector2(0, 0);

        return target.position.clone()
            .subtract(transform.position)
            .normalize()
            .multiplyScalar(follow.speed);
    }

    private computeFlee(entity: Entity, transform: TransformComponent, rigidbody: RigidBodyComponent, deltaTime: number): Vector2 {
        const flee = entity.getComponent(FleeComponent);
        const target = this.getTargetTransform(flee.targetId);
        if (!target) return new Vector2(0, 0);

        const offset = transform.position.clone().subtract(target.position);
        if (offset.length() > flee.fleeRadius) return new Vector2(0, 0);

        return offset.normalize().multiplyScalar(flee.speed);
    }

    private computePatrol(entity: Entity, transform: TransformComponent, rigidbody: RigidBodyComponent, deltaTime: number): Vector2 {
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

    private computeWander(entity: Entity, transform: TransformComponent, rigidbody: RigidBodyComponent, deltaTime: number): Vector2 {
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

    private computeAvoidance(entity: Entity, transform: TransformComponent, rigidbody: RigidBodyComponent, deltaTime: number): Vector2 {
        const avoidance = entity.getComponent(AvoidanceComponent);
        if (!avoidance) return new Vector2(0, 0);

        const position = transform.position.clone();
        const velocity = rigidbody.velocity.clone();
        if (velocity.length() === 0) return new Vector2(0, 0);

        const rayDistance = Math.max(avoidance.radius ?? 100, velocity.length() * 2);
        const avoidStrength = avoidance.strength ?? 1;

        const forward = velocity.normalize();
        const rayAngles = [-Math.PI / 4, -Math.PI / 6, 0, Math.PI / 6, Math.PI / 4];

        let avoidanceForce = new Vector2(0, 0);

        for (const other of this.getSystemEntities()) {
            if (other === entity) continue;

            const otherCollider = other.getComponent(BoxColliderComponent);
            const otherTransform = other.getComponent(TransformComponent);
            if (!otherCollider || !otherTransform) continue;

            for (const angle of rayAngles) {
                const dir = this.rotateVector2(forward, angle);
                const hit = raycast(position, dir, rayDistance, [other]);

                if (hit && hit.entity === other) {
                    const away = position.subtract(hit.point!).normalize();
                    const weight = (rayDistance - hit.distance) / rayDistance;
                    avoidanceForce = avoidanceForce.add(away.multiplyScalar(weight * avoidStrength));
                }
            }
        }

        return avoidanceForce;
    }

    rotateVector2(v: Vector2, angle: number): Vector2 {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return new Vector2(v.x * cos - v.y * sin, v.x * sin + v.y * cos);
    }
}

