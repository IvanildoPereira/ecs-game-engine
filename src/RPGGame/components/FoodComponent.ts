import Component from "@lib/engine/ecs/Component";

export default class FoodComponent implements Component {
    public amountRemaining: number = 1;
    public consumeSpeed: number = 8;

    consume(amount: number): number {
        const amountConsumed = Math.max(0, Math.min(this.amountRemaining, amount));
        this.amountRemaining -= amount * this.consumeSpeed;
        return amountConsumed;
    }
}