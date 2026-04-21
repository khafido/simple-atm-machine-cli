import { User } from '../domain/models/User';
import { IUserRepository } from '../domain/interfaces/IUserRepository';
import { Result } from '../patterns/Result';
import { Logger } from '../infrastructure/logging/Logger';
import { AuthenticationError } from '../errors/AuthenticationError';

export class AuthService {
  private currentUser: User | null = null;
  private logger = Logger.getInstance();

  constructor(private userRepository: IUserRepository) {}

  login(username: string): Result<string> {
    try {
      if (!username || username.trim() === '') {
        return Result.failure(new AuthenticationError('Username cannot be empty'));
      }

      if (this.currentUser) {
        return Result.failure(new AuthenticationError('Already logged in. Please logout first.'));
      }

      const userResult = this.userRepository.findByName(username);
      if (userResult.isFailure()) {
        return Result.failure(userResult.getError());
      }

      let user = userResult.getValue();
      
      if (!user) {
        user = new User(username);
        const saveResult = this.userRepository.save(user);
        if (saveResult.isFailure()) {
          return Result.failure(saveResult.getError());
        }
        this.logger.info(`Created new user: ${username}`);
      }

      this.currentUser = user;
      this.logger.info(`User logged in: ${username}`);
      
      return Result.success(`Hello, ${username}!\nYour balance is $${user.balance}`);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  logout(): Result<string> {
    try {
      if (!this.currentUser) {
        return Result.failure(new AuthenticationError('No user is currently logged in'));
      }

      const username = this.currentUser.name;
      this.currentUser = null;
      this.logger.info(`User logged out: ${username}`);
      
      return Result.success(`Goodbye, ${username}!`);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  getCurrentUser(): Result<User> {
    try {
      if (!this.currentUser) {
        return Result.failure(new AuthenticationError('No user is currently logged in'));
      }
      
      return Result.success(this.currentUser);
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  getCurrentUsername(): string | null {
    return this.currentUser?.name || null;
  }
}
