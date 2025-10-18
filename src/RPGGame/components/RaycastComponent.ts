import Component from '../../lib/ecs/Component';
import Vector2 from '../../lib/Vector2';

export type RaycastConfig = {
  // Offset from entity position
  offset?: Vector2;
  // Direction relative to entity (normalized or not)
  direction: Vector2;
  maxDistance: number;
  color?: string;
};

export default class RaycastComponent extends Component {
  public offset: Vector2;
  public direction: Vector2;
  public maxDistance: number;
  public color: string;

  constructor(config: RaycastConfig) {
    super();
    this.offset = config.offset ?? new Vector2(0, 0);
    this.direction = config.direction;
    this.maxDistance = config.maxDistance;
    this.color = config.color ?? "yellow";
  }
}
