import System from "@lib/engine/ecs/System";
import { TransformComponent, IsAttacking, IsEating, CameraComponent, IsDying, HungerComponent, BiologicalComponent, RigidBodyComponent, FoodComponent, ThirstComponent, IsDrinking } from "../components";
import { IEntity } from "@lib/engine/ecs/Entity";
import { FOOD_ENUM } from "../bio";
import isDrinking from "../components/IsDrinking";

const BEHAVIOR_ICONS: { emoji: string; show: (entity: IEntity) => boolean }[] = [
  { emoji: "💀", show: (e) => !!e.getComponent(IsDying) },
  {
    emoji: "❗", show: (e) => {
      const [bio, rb, isEating, isAttacking, isDrinking] = e.getComponents(BiologicalComponent, RigidBodyComponent, IsEating, IsAttacking, IsDrinking)
      return bio?.maxSpeed === rb?.maxSpeed && !(isEating || isAttacking || isDrinking)
    }
  },
  { emoji: "⚔️", show: (e) => !!e.getComponent(IsAttacking) },
  { emoji: "🍖", show: (e) => e.getComponent(IsEating)?.target?.getComponent(FoodComponent)?.type === FOOD_ENUM.MEAT },
  { emoji: "🌾", show: (e) => e.getComponent(IsEating)?.target?.getComponent(FoodComponent)?.type === FOOD_ENUM.PLANT },
  { emoji: "🦴", show: (e) => e.getComponent(HungerComponent)?.value >= e.getComponent(HungerComponent)?.damageThreshold },
  { emoji: "🥵", show: (e) => e.getComponent(ThirstComponent)?.value >= e.getComponent(ThirstComponent)?.damageThreshold },
  { emoji: "💧", show: (e) => !!e.getComponent(IsDrinking) },
    // { emoji: "💕", show: (e) => !!e.getComponent(IsMating) },
];

const ICON_SIZE = 14;
const ICON_OFFSET_Y = 10;
const ICON_GAP = 16;

export default class BehaviorIconSystem extends System {
  componentsRequired = new Set<Function>([BiologicalComponent, TransformComponent]);

  constructor() {
    super();
  }

  update(): void {

  }

  render(ctx: CanvasRenderingContext2D): void {
    const cameraEntity = this.ecs.getEntitiesWithRComponents([CameraComponent])[0]
    const [cam, camTransform] = cameraEntity.getComponents(CameraComponent, TransformComponent);
    if (!cam || !camTransform) return;

    ctx.save();
    ctx.font = `${ICON_SIZE}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";

    this.getSystemEntities().forEach((entity) => {
      const transform = entity.getComponent(TransformComponent);
      if (!transform) return;

      const icons = BEHAVIOR_ICONS
        .filter(({ show }) => show(entity))
        .map(({ emoji }) => emoji);

      if (icons.length === 0) return;

      const center = transform.getCenter();
      const y = center.y - ICON_OFFSET_Y;
      const totalWidth = icons.length * ICON_GAP;
      const startX = center.x - totalWidth / 2 + ICON_GAP / 2;

      icons.forEach((emoji, i) => {
        ctx.fillText(emoji, startX + i * ICON_GAP, y);
      });
    });

    ctx.restore();
  }
}