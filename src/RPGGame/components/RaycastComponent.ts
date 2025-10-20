import Component from '../../lib/ecs/Component';
import Vector2 from '../../lib/Vector2';
import { RaycastHit } from '../ultis/raycast';

export type RaycastConfig = {
  origin?: Vector2;
  direction: Vector2;
  maxDistance: number;
  hitInfo?: RaycastHit
};

export default class RaycastComponent extends Component {
  public origin: Vector2;
  public direction: Vector2;
  public maxDistance: number;
  public hitInfo?: RaycastHit

  constructor(config: RaycastConfig) {
    super();
    this.origin = config?.origin ?? new Vector2(0, 0);
    this.direction = config?.direction ?? new Vector2(0, 0);
    this.maxDistance = config?.maxDistance ?? 0;
    this.hitInfo = config?.hitInfo
  }
}
