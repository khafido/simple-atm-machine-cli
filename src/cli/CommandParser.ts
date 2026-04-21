import { ICommand } from '../commands/interfaces/ICommand';
import { Result } from '../patterns/Result';

export class CommandParser {
  private commands: Map<string, ICommand> = new Map();

  registerCommand(name: string, command: ICommand): void {
    this.commands.set(name.toLowerCase(), command);
  }

  parse(input: string): Result<{ command: ICommand; args: string[] }> {
    try {
      const trimmedInput = input.trim();
      if (trimmedInput === '') {
        return Result.failure(new Error('Empty command'));
      }

      const parts = trimmedInput.split(/\s+/);
      const commandName = parts[0]?.toLowerCase() || '';
      const args = parts.slice(1);

      const command = this.commands.get(commandName);
      if (!command) {
        return Result.failure(new Error(`Unknown command: ${commandName}`));
      }

      return Result.success({ command, args });
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  getAvailableCommands(): string[] {
    return Array.from(this.commands.keys());
  }

  hasCommand(commandName: string): boolean {
    return this.commands.has(commandName.toLowerCase());
  }
}
