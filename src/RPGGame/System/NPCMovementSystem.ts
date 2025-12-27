import Component from "../../lib/ecs/Component";
import Entity, { ComponentClass } from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import Vector2 from "../../lib/Vector2";
import { AvoidanceComponent, FleeComponent, FollowComponent, PatrolComponent, WanderComponent, RigidBodyComponent, TransformComponent, RaycastComponent, ArriveComponent } from "../components/index";
import { raycast } from "../../lib/raycast";

export default class NPCMovementSystem extends System {
    componentsRequired = new Set([TransformComponent, RigidBodyComponent]);

    private behaviorHandlers: Map<ComponentClass<any>, (entity: Entity, transform: TransformComponent, rigidbody: RigidBodyComponent, deltaTime: number) => Vector2> = new Map();

    constructor() {
        super();
        // Map behaviors to handlers (return Vector2 steering)
        this.behaviorHandlers.set(ArriveComponent, this.computeArrive.bind(this));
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
                    const weight = entity.getComponent(behavior).weight ?? 1;
                    steering = steering.add(force.multiplyScalar(weight));
                }
            }

            // Apply final steering
            if (steering.length() > 0) {
                rigidbody.velocity = steering.normalize().multiplyScalar(rigidbody.maxSpeed);
            }else{
                rigidbody.velocity.zero()
            }
        }
    }

    private getTargetTransform(targetId: string): TransformComponent | undefined {
        return Array.from(this.getSystemEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent);
    }

    // --- Behavior Computation (return Vector2) ---

    private computeArrive(entity: Entity, transform: TransformComponent, rigidbody: RigidBodyComponent, deltaTime: number): Vector2 {
        const arrive = entity.getComponent(ArriveComponent);
        const target = arrive.target;
        if (!target) return new Vector2(0, 0);

        const toTarget = arrive.target.clone().subtract(transform.position);
        const distance = toTarget.length();

        // Check if arrived
        if (distance < arrive.arriveRadius) {
            arrive.arrived = true;
            return new Vector2(0, 0); // stop moving
        } 

        arrive.arrived = false;

        return toTarget
            .normalize()
            .multiplyScalar(rigidbody.maxSpeed);
    }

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
        const raycastComponent = entity.getComponent(RaycastComponent);

        // Use velocity direction as forward vector
        const velocity = rigidbody.velocity.clone();
        const speed = velocity.length();

        // If entity is stationary, no avoidance
        if (speed < 0.001) return new Vector2(0, 0);

        const origin = transform.position.clone().add(new Vector2(transform.size.x / 2, transform.size.y / 2));
        const maxDistance = avoidance.radius;

        const entitiesToCollider = Array.from(this.getSystemEntities()).filter((e) => e !== entity)

        const rayAngles = [0, Math.PI / 6, -Math.PI / 6];
        let avoidanceForce = new Vector2(0, 0);

        let closestHit = null;
        let minDist = Infinity

        raycastComponent.rays = []

        for (const angle of rayAngles) {
            const dir = velocity.clone().rotate(angle);
            const hit = raycast(origin, dir, maxDistance, entitiesToCollider);

            raycastComponent.addRay({
                origin,
                direction: dir,
                maxDistance: maxDistance,
                hitInfo: hit
            })

            if (hit && hit.distance < minDist) {
                minDist = hit.distance
                closestHit = hit
            }
        }

        if (!closestHit) return avoidanceForce

        const away = origin.clone().subtract(closestHit.point).normalize();

        const strength = avoidance.strength * (1 - minDist / maxDistance);
        avoidanceForce = avoidanceForce.add(
            away.multiplyScalar(strength)
        );

        // No obstacle → no avoidance
        return avoidanceForce;
    }
}

