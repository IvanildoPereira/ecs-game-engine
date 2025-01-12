import Component from "./Component";

//type constr<T> = { new(...args: unknown[]): T } 
type ComponentClass<T extends Component> = new (...args: any[]) => T

export default class Entity{
    private _id: number;
    private _name: string;
    private _components: Set<Component>;

    get id(){
      return this._id;
    }

    get name(){
      return this._name;
    }
    
    constructor(id: number, name: string){
      this._id = id;
      this._name = name;
      this._components = new Set();
    }
  
    public addComponent(component: Component) {
          this._components.add(component)
          component.entity = this;
    }
  
    public getAllComponents(): Set<Component> {
          return this._components;
    }
  
    public getComponent<C extends Component>(constr: ComponentClass<C>): C {
      for (const component of this._components) {
        if (component instanceof constr) {
          return component as C
        }
      }
  
      throw new Error(`Component ${constr.name} not found on Entity ${this.constructor.name}`)
    }
  
    public removeComponent<C extends Component>(constr: ComponentClass<C>): void {
      for (const component of this._components) {
        if (component instanceof constr) {
          this._components.delete(component);
        }
      }
    }
  
    public hasComponent<C extends Component>(constr: ComponentClass<C> ): boolean {
      for (const component of this._components) {
        if (component instanceof constr) {
          return true
        }
      }
  
      return false
    }

    public hasAll(componentClasses: any): boolean {
        for (let cls of componentClasses) {
            if (!this.hasComponent(cls)) {
                return false;
            }
        }
        return true;
    }
}