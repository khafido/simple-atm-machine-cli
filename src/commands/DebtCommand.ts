import { ICommand } from './interfaces/ICommand';
import { AuthService } from '../services/AuthService';
import { DebtService } from '../services/DebtService';
import { Result } from '../patterns/Result';

export class DebtCommand implements ICommand {
  constructor(
    private authService: AuthService,
    private debtService: DebtService
  ) {}

  execute(args: string[]): Result<string[]> {
    if (args.length !== 0) {
      return Result.failure(new Error('Usage: debt'));
    }

    const userResult = this.authService.getCurrentUser();
    if (userResult.isFailure()) {
      return Result.failure(userResult.getError());
    }

    const user = userResult.getValue();
    const messages: string[] = [];

    // Get debts owed by user
    const debtsOwedResult = this.debtService.getDebtsOwedByUser(user.name);
    if (debtsOwedResult.isFailure()) {
      return Result.failure(debtsOwedResult.getError());
    }

    const debtsOwed = debtsOwedResult.getValue();
    if (debtsOwed.length > 0) {
      messages.push('Debts you owe:');
      debtsOwed.forEach(debt => {
        messages.push(`  $${debt.amount} to ${debt.creditor} (created on ${debt.createdAt.toLocaleDateString()})`);
      });
    }

    // Get debts owed to user
    const debtsOwedToResult = this.debtService.getDebtsOwedToUser(user.name);
    if (debtsOwedToResult.isFailure()) {
      return Result.failure(debtsOwedToResult.getError());
    }

    const debtsOwedTo = debtsOwedToResult.getValue();
    if (debtsOwedTo.length > 0) {
      messages.push('Debts owed to you:');
      debtsOwedTo.forEach(debt => {
        messages.push(`  $${debt.amount} from ${debt.debtor} (created on ${debt.createdAt.toLocaleDateString()})`);
      });
    }

    // If no debts at all
    if (debtsOwed.length === 0 && debtsOwedTo.length === 0) {
      messages.push('You have no debts.');
    }

    return Result.success(messages);
  }
}
