import { User } from '../models/User';
import { Result } from '../../patterns/Result';

export interface IUserRepository {
  save(user: User): Result<void>;
  findByName(name: string): Result<User | null>;
  findAll(): Result<User[]>;
  exists(name: string): Result<boolean>;
  delete(name: string): Result<void>;
}
