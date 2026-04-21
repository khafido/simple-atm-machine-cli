export class DIContainer {
  private services: Map<string, any> = new Map();
  private factories: Map<string, () => any> = new Map();
  private singletons: Map<string, any> = new Map();

  register<T>(name: string, factory: () => T, singleton: boolean = false): void {
    this.factories.set(name, factory);
    if (singleton) {
      this.singletons.set(name, null);
    }
  }

  registerInstance<T>(name: string, instance: T): void {
    this.services.set(name, instance);
    this.singletons.set(name, instance);
  }

  resolve<T>(name: string): T {
    // Check if instance already exists
    if (this.services.has(name)) {
      return this.services.get(name);
    }

    // Check if it's a singleton and already created
    if (this.singletons.has(name) && this.singletons.get(name) !== null) {
      return this.singletons.get(name);
    }

    // Get factory
    const factory = this.factories.get(name);
    if (!factory) {
      throw new Error(`Service '${name}' not registered`);
    }

    // Create instance
    const instance = factory();

    // Store singleton instance
    if (this.singletons.has(name)) {
      this.singletons.set(name, instance);
      this.services.set(name, instance);
    }

    return instance;
  }

  has(name: string): boolean {
    return this.factories.has(name) || this.services.has(name);
  }

  clear(): void {
    this.services.clear();
    this.factories.clear();
    this.singletons.clear();
  }
}
