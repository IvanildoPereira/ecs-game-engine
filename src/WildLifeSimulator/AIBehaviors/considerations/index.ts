import { isDestroyed } from "@lib/engine/ecs/utils";
import { Consideration, UtilityCurvesFunctions } from "@lib/systems/UtilityAi/types";
import { BiologicalComponent, FoodComponent, HungerComponent, MultiSensorComponent, PursueComponent, TransformComponent } from "../../components";

export const WanderingConsideration: Consideration = {
    name: "Relax",
    score: (args) => 0.5,
}

export const HungerConsideration: Consideration = {
    name: "Hunger Level",
    score: ({ entity }) => entity.getComponent(HungerComponent).value / 100,
    curve: UtilityCurvesFunctions.sigmoid
}

export const FoodInRangeConsideration: Consideration = {
    name: "Food in range",
    score: ({ entity }) => {
        const [pursue, bio] = entity.getComponents(PursueComponent, BiologicalComponent);
        if (isDestroyed(pursue.target)) return 0;
        if (!pursue.target!.getComponent(FoodComponent)) return 0;
        if(!bio.eats.includes(pursue.target!.getComponent(FoodComponent)?.type)) return 0;
        const dist = entity.getComponent(TransformComponent).getCenter()
            .distance(pursue.target!.getComponent(TransformComponent).getCenter());
        return dist < 30 ? 1.5 : 0;
    }
}

export const preyInVisionConsideration: Consideration = {
    name: "Prey in vision",
    score: ({ entity }) => {
        const bio = entity.getComponent(BiologicalComponent);
        const vision = entity.getComponent(MultiSensorComponent)?.getSensor('vision');
        const target = vision?.detectedEntities.find(d =>
            (bio.preys.includes(d.entity.getComponent(BiologicalComponent)?.specie) && !d.entity.getComponent(FoodComponent)) ||
            bio.eats.includes(d.entity.getComponent(FoodComponent)?.type)
        );
        return target ? 0.8 : 0;
    }
};

export const predatorInVisionConsideration: Consideration = {
    name: "Proximity to predators",
    score: ({ entity }) => {
        const bio = entity.getComponent(BiologicalComponent);
        const vision = entity.getComponent(MultiSensorComponent)?.getSensor('vision');
        const target = vision?.detectedEntities.find(d =>
            bio.predators.includes(d.entity.getComponent(BiologicalComponent)?.specie)
        );
        return target ? 1.8 : 0;
    }
};

export const targetInAttackRange = (range: number = 30): Consideration => ({
    name: "Target in attack range",
    score: ({ entity }) => {
        const pursue = entity.getComponent(PursueComponent);
        if (isDestroyed(pursue.target)) return 0;
        if (pursue.target!.getComponent(FoodComponent)) return 0;
        const dist = entity.getComponent(TransformComponent).getCenter()
            .distance(pursue.target!.getComponent(TransformComponent).getCenter());
        return dist < range ? 1 : 0;
    }
});