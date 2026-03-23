export class ResourceManager{
  private images: Map<string, HTMLImageElement> = new Map();
  private sounds: Map<string, HTMLAudioElement> = new Map();

  constructor() {}

  public addImage(key: string, src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      if (this.images.has(key)) return resolve(this.images.get(key)!);

      const img = new Image();
      img.src = src;
      img.onload = () => {
        this.images.set(key, img);
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    });
  }

  public addSound(key: string, src: string): Promise<HTMLAudioElement> {
    return new Promise((resolve, reject) => {
      if (this.sounds.has(key)) return resolve(this.sounds.get(key)!);

      const audio = new Audio(src);
      audio.onloadeddata = () => {
        this.sounds.set(key, audio);
        resolve(audio);
      };
      audio.onerror = () => reject(new Error(`Failed to load sound: ${src}`));
    });
  }

  public getImage(key: string): HTMLImageElement | undefined {
    const img = this.images.get(key);
    if (!img) return undefined;
    return img;
  }

  public getSound(key: string): HTMLAudioElement {
    const snd = this.sounds.get(key);
    if (!snd) throw new Error(`Sound "${String(key)}" not loaded`);
    return snd;
  }
}

export const resourceManager = new ResourceManager()

