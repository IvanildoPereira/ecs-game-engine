import Entity from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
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
    ControlledCharacterComponent,
} from "../components/index";
import { raycast } from "../../lib/raycast";

export default class ContextSteeringSystem extends System {
    componentsRequired = new Set([TransformComponent, RigidBodyComponent]);
    private NUM_DIRECTIONS: number
    private directions: Vector2[]

    constructor() {
        super();
        this.NUM_DIRECTIONS = 16; // number of rays around the NPC
        this.directions = this.generateCleanDirections(this.NUM_DIRECTIONS);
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


    update(deltaTime: number) {
        for (const entity of this.getSystemEntities()) {
            const transform = entity.getComponent(TransformComponent);
            const rigidbody = entity.getComponent(RigidBodyComponent);
            const debug = entity.getComponent(ContextDebugComponent);

            if (!transform || !rigidbody) continue;

            // Initialize fields
            const interest = new Array(this.NUM_DIRECTIONS).fill(0);
            const danger = new Array(this.NUM_DIRECTIONS).fill(0);

            // Evaluate each active behavior
            if (entity.hasComponent(ArriveComponent))
                this.evaluateArrive(entity, transform, interest, this.directions);

            if (entity.hasComponent(FollowComponent))
                this.evaluateFollow(entity, transform, interest, this.directions);

            if (entity.hasComponent(FleeComponent))
                this.evaluateFlee(entity, transform, danger, this.directions);

            if (entity.hasComponent(WanderComponent))
                this.evaluateWander(entity, transform, interest, this.directions);

            if (entity.hasComponent(AvoidanceComponent))
                this.evaluateAvoidance(entity, transform, danger, this.directions);

            // Combine fields
            //const combined = interest.map((v, i) => Math.max(0, v - danger[i]));

            // Final direction = weighted sum
            let finalDir = new Vector2(0, 0);
            for (let i = 0; i < this.directions.length; i++) {
                const contribution = Math.max(0, interest[i] - danger[i]);
                finalDir = finalDir.add(this.directions[i].clone().multiplyScalar(contribution));
            }

            if (finalDir.length() > 0) {
                rigidbody.velocity = finalDir.normalize().multiplyScalar(rigidbody.maxSpeed);
            } else {
                rigidbody.velocity.zero()
            }

            if (debug) {
                debug.directions = this.directions.map((dir, i) => ({
                    dir: dir.clone(),
                    interest: interest[i],
                    danger: danger[i],
                }));
                debug.finalDirection = finalDir.clone();
            }
        }
    }

    // --- BEHAVIORS ---

    getTargetTransform(targetId: string) {
        return Array.from(this.getSystemEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent);
    }

    evaluateArrive(entity: Entity, transform: TransformComponent, interest: any, directions: any) {
        const arrive = entity.getComponent(ArriveComponent);
        const targetPos = arrive.target;
        const rigidbody = entity.getComponent(RigidBodyComponent);
        if (!rigidbody) return;

        const toTarget = targetPos.clone().subtract(transform.position);
        const distance = toTarget.length();

        if (distance < arrive.arriveRadius) {
            arrive.arrived = true;
            return;
        }

        arrive.arrived = false;

        const dirToTarget = toTarget.normalize();

        for (let i = 0; i < directions.length; i++) {
            const align = Math.max(0, directions[i].dot(dirToTarget));
            interest[i] = Math.max(interest[i], align * arrive.weight);
        }
    }

    evaluateFollow(entity: Entity, transform: TransformComponent, interest: any, directions: any) {
        const follow = entity.getComponent(FollowComponent);
        const target = this.getTargetTransform(follow.targetId);
        if (!target) return;

        const toTarget = target.position.clone().subtract(transform.position).normalize();

        for (let i = 0; i < directions.length; i++) {
            const align = Math.max(0, directions[i].dot(toTarget));
            interest[i] = Math.max(interest[i], align * follow.weight);
        }
    }

    evaluateFlee(entity: Entity, transform: TransformComponent, danger: any, directions: any) {
        const flee = entity.getComponent(FleeComponent);
        const target = this.getTargetTransform(flee.targetId);
        if (!target) return;

        const toThreat = target.position.clone().subtract(transform.position);
        const dist = toThreat.length();
        if (dist > flee.fleeRadius) return;

        const dirToThreat = toThreat.normalize();
        for (let i = 0; i < directions.length; i++) {
            const align = Math.max(0, directions[i].dot(dirToThreat));
            const weight = (1 - dist / flee.fleeRadius) * flee.weight;
            danger[i] = Math.max(danger[i], align * weight);
        }
    }

    /*evaluateWander(entity: Entity, transform: TransformComponent, interest: any, directions: any) {
        const wander = entity.getComponent(WanderComponent);
        wander.wanderAngle += (Math.random() - 0.5) * wander.angleChange;
        const wanderDir = Vector2.fromAngle(wander.wanderAngle);

        for (let i = 0; i < directions.length; i++) {
            const align = Math.max(0, directions[i].dot(wanderDir));
            interest[i] = Math.max(interest[i], align * wander.weight);
        }
    }*/

        evaluateWander(entity: Entity, transform: TransformComponent, interest: any, directions: any) {
        const wander = entity.getComponent(WanderComponent);
        const rigidbody = entity.getComponent(RigidBodyComponent);

        if (!rigidbody) return;

        // --- 1. Define the Wander Circle Parameters (Assumed constants on WanderComponent) ---
        // wander.radius: Radius of the circle on which the target point is chosen (e.g., 5)
        // wander.distance: Distance the circle is projected forward (e.g., 10)
        // wander.angleChange: Max amount the angle can change per frame (e.g., 0.5 radians)

        // --- 2. Calculate the Center of the Circle ---
        // Use the current velocity to determine the entity's forward direction.
        let forwardDir = rigidbody.velocity.clone().normalize();
        if (forwardDir.length() === 0) {
            // If standing still, use a default direction (e.g., a random one or the last facing direction)
            forwardDir = Vector2.fromAngle(wander.wanderAngle || 0); 
        }

        // Project the center point 'wander.distance' ahead of the entity
        const circleCenter = transform.position.clone().add(
            forwardDir.multiplyScalar(wander.circleDistance)
        );

        // --- 3. Update the Persistent Offset Angle ---
        // Update the relative angle (the offset on the circle)
        wander.wanderAngle += (Math.random() - 0.5) * wander.angleChange;
        
        // --- 4. Calculate the Final Wander Target Direction ---
        // Get a vector from the circle center to the target point on the circle's edge
        const offset = Vector2.fromAngle(wander.wanderAngle).multiplyScalar(wander.circleRadius);
        
        // The final target position for wandering (in world space)
        const wanderTargetPos = circleCenter.add(offset); 
        
        // The final *normalized direction* the entity should steer toward
        const wanderDir = wanderTargetPos.subtract(transform.position).normalize();

        // --- 5. Evaluate Interest Field (Same as before) ---
        for (let i = 0; i < directions.length; i++) {
            const align = Math.max(0, directions[i].dot(wanderDir));
            interest[i] = Math.max(interest[i], align * wander.weight);
        }
    }


    evaluateAvoidance(entity: Entity, transform: TransformComponent, danger: any, directions: any) {
        const avoidance = entity.getComponent(AvoidanceComponent);
        const raycastComponent = entity.getComponent(RaycastComponent);
        const obstacles = Array.from(this.getSystemEntities()).filter(e => e !== entity);
        const maxDistance = avoidance.radius;

        const origin = transform.getCenter();

        //raycastComponent.rays = []

        for (let i = 0; i < directions.length; i++) {
            const dir = directions[i].clone();

            // Cast a ray along this sample direction
            const hit = raycast(origin, dir, maxDistance, obstacles);

            if (hit) {
                // Weight by proximity
                const weight = avoidance.weight * (1 - hit.distance / avoidance.radius);
                

                danger[i] = Math.max(danger[i], weight);
            }
            /*if (raycastComponent) {
                raycastComponent.addRay({
                    origin,
                    direction: dir,
                    maxDistance,
                    hitInfo: hit
                });
            }*/
        }
    }
}
