import { ICommand } from './interfaces/ICommand';
import { Result } from '../patterns/Result';

export class ExitCommand implements ICommand {
  execute(args: string[]): Result<string> {
    if (args.length !== 0) {
      return Result.failure(new Error('Usage: exit'));
    }

    // This will be handled by the CLI application
    return Result.success('exit');
  }
}
