type EventCallback<T> = (event: T) => void;

export class EventBus {
    private listeners: Map<Function, Set<EventCallback<any>>> = new Map();

    subscribe<T>(eventClass: new (...args: any[]) => T, callback: EventCallback<T>) {
        if (!this.listeners.has(eventClass)) {
            this.listeners.set(eventClass, new Set());
        }
        this.listeners.get(eventClass)!.add(callback);
    }

    unsubscribe<T>(eventClass: new (...args: any[]) => T, callback: EventCallback<T>) {
        this.listeners.get(eventClass)?.delete(callback);
    }

    emit<T>(eventClass: new (...args: any[]) => T, event: T) {
        const callbacks = this.listeners.get(eventClass);
        if (!callbacks) return;
        for (const callback of callbacks) {
            callback(event);
        }
    }

    unsubscribeAll() {
        this.listeners.clear();
    }
}

export const eventBus = new EventBus();
