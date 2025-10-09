import { aboveWorld, belowWorld, collision, world } from "./level1_mapspot";

export interface ILevelConfig{
    map_config: {
        src: string;
        walls: number[][];
        width: number;
        height: number;
        tile_size: {
            width: number;
            height: number;
        };
        maps: {
            name: string;
            spots: number[][];
            order: number;
        }[];
    };
}

export const level_config: ILevelConfig = {
    map_config: {
        src: 'assets/tiles/tuxmon-sample-32px.png',
        walls: collision,
        width: belowWorld[0].length * 32,
        height: belowWorld.length * 32,
        tile_size: { width: 32, height: 32 },
        maps: [
            {
                name: 'bellow_world',
                spots: belowWorld,
                order: 0,
            },
            {
                name: 'world',
                spots: world,
                order: 1,
            },
            {
                name: 'above_world',
                spots: aboveWorld,
                order: 3,
            }
        ],       
    }
}
