import ECS from "@lib/engine/ecs/ECS";
import { resourceManager } from "@lib/managers/ResourceManager";
import * as ComponentList from "../components/index";
import { ILevelConfig } from "./level1_config";
import { AnimalFactory } from "../factory/AnimalFactory";
import { PLANTS_SPECIES_TEMPLATES, SPECIES_TEMPLATES } from "../bio";
import Vector2 from "@lib/math/Vector2";
import { MapsSpots } from "../assets";
import SpatialGrid from "@lib/systems/Physics/SpartialGrid";
import { trySpawn } from "../utils";
import { PlantFactory } from "../factory/PlantFactory";

const componentClasses: Record<string, any> = {
    ...ComponentList,
};

export const loadLevel = async (levelData: ILevelConfig, ecs: ECS, spartialGrid: SpatialGrid) => {
    await loadAssets(levelData.assets)
    buildTilemap(levelData.map_config, ecs, spartialGrid);
    const animalFactory = new AnimalFactory(ecs)
    const plantFactory = new PlantFactory(ecs)
    const spawnPosition = new Vector2(200, 500)
    levelData.wildlife?.forEach(({ species, count, type }) => {
        const factory = type === 'animal' ? animalFactory as any : plantFactory as any;
        const templates = type === 'animal' ? SPECIES_TEMPLATES as any : PLANTS_SPECIES_TEMPLATES as any;
        Array.from({ length: count }).forEach(() => {
            const size = new Vector2(templates[species].view.size.x, templates[species].view.size.y)
            const pos = trySpawn(spartialGrid, size, 10) ?? spawnPosition;
            factory.create(species, pos);
        });
    })
    levelData.entities.forEach((entity) => buildEntity(entity, ecs))
}

const loadAssets = async (assets: ILevelConfig['assets'] = {}) => {
    await Promise.all([
        ...assets.images?.map((image) =>
            resourceManager.addImage(image.name, image.src)
        ),
    ]);
}

const buildEntity = (entity: ILevelConfig['entities'][0], ecs: ECS) => {
    const newEntity = ecs.addEntity()
    newEntity.name = entity.name
    entity.components.forEach((component) => {
        const ComponentClass = componentClasses[component.type];
        if (!ComponentClass) {
            console.warn(`Component ${component.type} not found`);
            return;
        }

        if (component.type === 'SpriteComponent') {
            component.config.resource = resourceManager.getImage(component.config.resourceName);
            delete component.config.resourceName;
        }
        ecs.addComponent(newEntity, new ComponentClass(component.config));
    })
}

const buildTilemap = async (levelData: ILevelConfig['map_config'], ecs: ECS, spartialGrid: SpatialGrid) => {
    const { spritesheetName, tile_size, maps } = levelData;

    const image = resourceManager.getImage(spritesheetName);
    if (!image) return;

    const sheetColumns = Math.floor(image.width / tile_size.width);
    const sheetRows = Math.floor(image.height / tile_size.height);

    const collisionMap = buildCollisionMap(MapsSpots.tilesInfo.tiles);

    for (let m = 0; m < maps.length; m++) {
        const map = maps[m];
        const mapWidth = 40;

        const collidableGrid = [];

        for (let i = 0; i < map.spots.length; i++) {
            const tileIndex = map.spots[i];
            if (tileIndex <= 0) {
                collidableGrid[i] = false;
                continue;
            }

            const col = i % mapWidth;
            const row = Math.floor(i / mapWidth);

            const localId = tileIndex - 1;
            const tileInfo = MapsSpots.tilesInfo.tiles.find((tile) => tile.id === localId)

            const hasWaterProperty = tileInfo?.properties?.findIndex((properties) => properties.name === 'type' && properties.value === 'water') === 1

            const newTile = ecs.addEntity();

            ecs.addComponent(newTile, new ComponentList.TransformComponent({
                position: {
                    x: col * tile_size.width,
                    y: row * tile_size.height
                },
                size: {
                    x: tile_size.width,
                    y: tile_size.height
                }
            }));

            ecs.addComponent(newTile, new ComponentList.SpriteComponent({
                resource: image,
                currentFrame: localId,
                sheetColumns,
                sheetRows,
                order: map.order,
            }));

            if (hasWaterProperty) {
                ecs.addComponent(newTile, new ComponentList.WaterSourceComponent())
                ecs.addComponent(newTile, new ComponentList.BoxColliderComponent({
                    size: {
                        x: tile_size.width,
                        y: tile_size.height
                    }
                }))
                spartialGrid.add(newTile)
                continue;
            }

            collidableGrid[i] = collisionMap.get(localId) === true;
        }

        const rects = mergeRectangles(collidableGrid, mapWidth);

        rects.forEach(rect => {
            const entity = ecs.addEntity();

            ecs.addComponent(entity, new ComponentList.TransformComponent({
                position: {
                    x: rect.x * tile_size.width,
                    y: rect.y * tile_size.height
                },
                size: {
                    x: rect.width * tile_size.width,
                    y: rect.height * tile_size.height
                }
            }));

            ecs.addComponent(entity, new ComponentList.BoxColliderComponent({
                size: {
                    x: rect.width * tile_size.width,
                    y: rect.height * tile_size.height
                },
                isTrigger: false
            }));

            spartialGrid.add(entity);
        });
    }
};

const buildCollisionMap = (tiles: any) => {
    const map = new Map();

    tiles.forEach((tile: any) => {
        const collide = tile.properties?.find((p: any) => p.name === "collideble");
        map.set(tile.id, collide?.value === true);
    });

    return map;
};

type Rect = { x: number; y: number; width: number; height: number };

const mergeRectangles = (grid: boolean[], width: number): Rect[] => {
    const height = Math.ceil(grid.length / width);
    const visited = new Array(grid.length).fill(false);
    const rects = [];

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = y * width + x;

            if (!grid[i] || visited[i]) continue;

            // expand width
            let w = 0;
            while (x + w < width && grid[y * width + (x + w)] && !visited[y * width + (x + w)]) {
                w++;
            }

            // expand height
            let h = 1;
            let done = false;

            while (y + h < height && !done) {
                for (let k = 0; k < w; k++) {
                    const idx = (y + h) * width + (x + k);
                    if (!grid[idx] || visited[idx]) {
                        done = true;
                        break;
                    }
                }
                if (!done) h++;
            }

            // mark visited
            for (let dy = 0; dy < h; dy++) {
                for (let dx = 0; dx < w; dx++) {
                    visited[(y + dy) * width + (x + dx)] = true;
                }
            }

            rects.push({ x, y, width: w, height: h });
        }
    }

    return rects;
};
