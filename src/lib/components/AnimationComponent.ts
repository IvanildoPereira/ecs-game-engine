import Component from "@lib/engine/ecs/Component";

export type AnimationData = {
  startFrame: number;
  endFrame: number;
  frameTime: number;
  loop: boolean;
  onFrameEvent?: Record<number, string[]>;
};

interface AnimationsConfig{
  animations: Record<string, AnimationData>, 
  initial: string
}

export default class AnimationComponent implements Component {
  animations: Record<string, AnimationData>;
  current: string;
  currentFrame = 0;
  elapsed = 0;

  constructor(config: AnimationsConfig) {
    this.animations = config.animations;
    this.current = config.initial;
  }

  get isFinished(): boolean {
    const anim = this.animations[this.current];
    return !anim.loop && this.currentFrame === anim.endFrame;
  }

  getAnimation(name: string): AnimationData | undefined{
    return this.animations[name]
  }

  play(name: string) {
    if (this.current !== name && this.animations[name]) {
      this.current = name;
      this.currentFrame = this.animations[name]?.startFrame;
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
