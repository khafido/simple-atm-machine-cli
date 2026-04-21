import { User } from '../../domain/models/User';
import { IUserRepository } from '../../domain/interfaces/IUserRepository';
import { Result } from '../../patterns/Result';

export class InMemoryUserRepository implements IUserRepository {
  private users: Map<string, User> = new Map();

  save(user: User): Result<void> {
    try {
      this.users.set(user.name, user);
      return Result.success(undefined);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findByName(name: string): Result<User | null> {
    try {
      const user = this.users.get(name) || null;
      return Result.success(user);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  findAll(): Result<User[]> {
    try {
      const users = Array.from(this.users.values());
      return Result.success(users);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  exists(name: string): Result<boolean> {
    try {
      return Result.success(this.users.has(name));
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  delete(name: string): Result<void> {
    try {
      this.users.delete(name);
      return Result.success(undefined);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  clear(): void {
    this.users.clear();
  }
}
