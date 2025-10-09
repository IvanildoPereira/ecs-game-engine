import Component from "../../ecs/Component";

export type AnimationData = {
  startFrame: number;
  endFrame: number;
  frameTime: number;
  loop: boolean;
};

export default class AnimationComponent extends Component {
  animations: Record<string, AnimationData>;
  current: string;
  currentFrame = 0;
  elapsed = 0;

  constructor(animations: Record<string, AnimationData>, initial: string) {
    super()
    this.animations = animations;
    this.current = initial;
  }

  play(name: string) {
    if (this.current !== name) {
      this.current = name;
      this.currentFrame = this.animations[name].startFrame;
      this.elapsed = 0;
    }
  }

  update(dt: number) {
    const anim = this.animations[this.current];
    this.elapsed += dt;

    if (this.elapsed >= anim.frameTime) {
      this.elapsed = 0;
      this.currentFrame++;

      if (this.currentFrame > anim.endFrame) {
        if (anim.loop) this.currentFrame = anim.startFrame;
        else this.currentFrame = anim.endFrame;
      }
    }
  }
}
