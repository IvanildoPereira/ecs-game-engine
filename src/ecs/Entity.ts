import Component from "./Component";

//type constr<T> = { new(...args: unknown[]): T } 
type ComponentClass<T extends Component> = new (...args: any[]) => T

export default class Entity {
  private _id: number;
  private _name: string;
  private _components: Map<Function, Component>;

  get id() {
    return this._id;
  }

  setId(value: number) {
    this._id = value;
  }

  get name() {
    return this._name;
  }

  constructor(id: number, name: string) {
    this._id = id;
    this._name = name;
    this._components = new Map();
  }

  public addComponent(component: Component) {
    // Store component keyed by its constructor
    this._components.set(component.constructor, component);
    component.entity = this;
  }

  public getAllComponents(): Component[] {
    return Array.from(this._components.values());
  }

  public getComponent<C extends Component>(constr: ComponentClass<C>): C {
    const component = this._components.get(constr);
    if (!component) {
      throw new Error(
        `Component ${constr.name} not found on Entity ${this._name}`
      );
    }
    return component as C;
  }

  public removeComponent<C extends Component>(constr: ComponentClass<C>): void {
    this._components.delete(constr);
  }

  public hasComponent<C extends Component>(constr: ComponentClass<C>): boolean {
    return this._components.has(constr);
  }

  public hasAllComponents(componentClasses: any[]): boolean {
    return componentClasses.every(cls => this._components.has(cls));
  }
}