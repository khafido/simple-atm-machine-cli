import { ICommand } from './interfaces/ICommand';
import { AuthService } from '../services/AuthService';
import { Result } from '../patterns/Result';

export class LogoutCommand implements ICommand {
  constructor(private authService: AuthService) {}

  execute(args: string[]): Result<string> {
    if (args.length !== 0) {
      return Result.failure(new Error('Usage: logout'));
    }

    return this.authService.logout();
  }
}
