import { ComponentClass, IEntity } from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import Vector2 from "../../lib/Vector2";
import { FleeComponent, FollowComponent, PatrolComponent, WanderComponent, RigidBodyComponent, TransformComponent, ArriveComponent } from "../components/index";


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
}

