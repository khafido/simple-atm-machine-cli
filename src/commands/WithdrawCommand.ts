import { ICommand } from './interfaces/ICommand';
import { AuthService } from '../services/AuthService';
import { AccountService } from '../services/AccountService';
import { Result } from '../patterns/Result';
import { ValidationError } from '../errors/ValidationError';

export class WithdrawCommand implements ICommand {
  constructor(
    private authService: AuthService,
    private accountService: AccountService
  ) {}

  execute(args: string[]): Result<string> {
    if (args.length !== 1) {
      return Result.failure(new Error('Usage: withdraw [amount]'));
    }

    const userResult = this.authService.getCurrentUser();
    if (userResult.isFailure()) {
      return Result.failure(userResult.getError());
    }

    const user = userResult.getValue();
    const amountStr = args[0];

    if (!amountStr) {
      return Result.failure(new ValidationError('Amount cannot be empty'));
    }

    const amount = parseFloat(amountStr);
    if (isNaN(amount)) {
      return Result.failure(new ValidationError('Amount must be a valid number'));
    }

    return this.accountService.withdraw(user.name, amount);
  }
}
