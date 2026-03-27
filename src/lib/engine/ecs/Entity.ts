import Component from "./Component";

//type constr<T> = { new(...args: unknown[]): T } 
export type ComponentClass<T extends Component> = new (...args: any[]) => T

export interface IEntity {
  readonly id: number;
  name: string,
  destroyed: boolean
  getComponent<C extends Component>(constr: ComponentClass<C>): C
  getComponents<C extends ComponentClass<any>[]>(
    ...constructors: C
  ): { [K in keyof C]: C[K] extends ComponentClass<infer T> ? T : never };
  getAllComponents(): Component[]
  hasComponent(cls: Function): boolean;
  hasComponent<C extends Component>(constr: ComponentClass<C>): boolean
  hasAllComponents(componentClasses: any[]): boolean
}

export default class Entity implements IEntity {
  private _id: number;
  private _name: string;
  private _components: Map<Function, Component>;
  destroyed: boolean = false;

  get id() {
    return this._id;
  }

  setId(value: number) {
    this._id = value;
  }

  get name() {
    return this._name;
  }

  set name(name: string) {
    this._name = name;
  }


  constructor(id: number, name: string) {
    this._id = id;
    this._name = name;
    this._components = new Map();
  }

  public addComponent(component: Component) {
    // Store component keyed by its constructor
    this._components.set(component.constructor, component);
  }

  public getAllComponents(): Component[] {
    return Array.from(this._components.values());
  }

  public getComponent<C extends Component>(constr: ComponentClass<C>): C {
    const component = this._components.get(constr);
    if (!component) undefined
    return component as C;
  }

  public getComponents<C extends ComponentClass<any>[]>(
    ...constructors: C
  ): { [K in keyof C]: C[K] extends ComponentClass<infer T> ? T : never } {
    return constructors.map(constr => {
      const component = this._components.get(constr);
      if (!component) {
        return undefined
      }
      return component;
    }) as any;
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