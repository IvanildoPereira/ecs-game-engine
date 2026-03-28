import Component from "@lib/engine/ecs/Component";
import { IPlantBio, PLANT_SPECIES_ENUM } from "../bio";

export default class PlantBioComponent implements IPlantBio, Component {
    public specie: PLANT_SPECIES_ENUM;
    public nutritionValue: number;
    public spreadRate: number;
    public maxSpread: number;


    constructor(config: IPlantBio) {
        this.specie = config.specie;
        this.nutritionValue = config.nutritionValue = 10;
        this.spreadRate = config.spreadRate = 0.01;
        this.maxSpread = config.maxSpread = 3;
    }

}