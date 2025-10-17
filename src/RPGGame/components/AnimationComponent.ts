import Component from "../../lib/ecs/Component";

export type AnimationData = {
  startFrame: number;
  endFrame: number;
  frameTime: number;
  loop: boolean;
};

interface AnimationsConfig{
  animations: Record<string, AnimationData>, 
  initial: string
}

export default class AnimationComponent extends Component {
  animations: Record<string, AnimationData>;
  current: string;
  currentFrame = 0;
  elapsed = 0;

  constructor(config: AnimationsConfig) {
    super()
    this.animations = config.animations;
    this.current = config.initial;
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
