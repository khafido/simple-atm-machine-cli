import { ICommand } from './interfaces/ICommand';
import { AuthService } from '../services/AuthService';
import { Result } from '../patterns/Result';

export class LoginCommand implements ICommand {
  constructor(private authService: AuthService) {}

  execute(args: string[]): Result<string> {
    if (args.length !== 1) {
      return Result.failure(new Error('Usage: login [username]'));
    }

    const username = args[0];
    if (!username) {
      return Result.failure(new Error('Username cannot be empty'));
    }
    
    return this.authService.login(username);
  }
}
