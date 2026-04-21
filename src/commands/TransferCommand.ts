import { ICommand } from './interfaces/ICommand';
import { AuthService } from '../services/AuthService';
import { TransactionService } from '../services/TransactionService';
import { Result } from '../patterns/Result';
import { ValidationError } from '../errors/ValidationError';

export class TransferCommand implements ICommand {
  constructor(
    private authService: AuthService,
    private transactionService: TransactionService
  ) {}

  execute(args: string[]): Result<string[]> {
    if (args.length !== 2) {
      return Result.failure(new Error('Usage: transfer [target] [amount]'));
    }

    const userResult = this.authService.getCurrentUser();
    if (userResult.isFailure()) {
      return Result.failure(userResult.getError());
    }

    const user = userResult.getValue();
    const [target, amountStr] = args;

    if (!target) {
      return Result.failure(new ValidationError('Target username cannot be empty'));
    }

    if (!amountStr) {
      return Result.failure(new ValidationError('Amount cannot be empty'));
    }

    const amount = parseFloat(amountStr);
    if (isNaN(amount)) {
      return Result.failure(new ValidationError('Amount must be a valid number'));
    }

    return this.transactionService.transfer(user.name, target, amount);
  }
}
