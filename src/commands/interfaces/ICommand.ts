import { Result } from '../../patterns/Result';

export interface ICommand {
  execute(args: string[]): Result<string | string[]>;
}
