import { ICommand } from './interfaces/ICommand';
import { AuthService } from '../services/AuthService';
import { AccountService } from '../services/AccountService';
import { DebtService } from '../services/DebtService';
import { Result } from '../patterns/Result';

export class BalanceCommand implements ICommand {
  constructor(
    private authService: AuthService,
    private accountService: AccountService,
    private debtService: DebtService
  ) {}

  execute(args: string[]): Result<string[]> {
    if (args.length !== 0) {
      return Result.failure(new Error('Usage: balance'));
    }

    const userResult = this.authService.getCurrentUser();
    if (userResult.isFailure()) {
      return Result.failure(userResult.getError());
    }

    const user = userResult.getValue();
    const messages: string[] = [];

    // Get balance
    const balanceResult = this.accountService.getBalance(user.name);
    if (balanceResult.isFailure()) {
      return Result.failure(balanceResult.getError());
    }
    messages.push(balanceResult.getValue());

    // Get debts owed by user
    const debtsOwedResult = this.debtService.getDebtsOwedByUser(user.name);
    if (debtsOwedResult.isFailure()) {
      return Result.failure(debtsOwedResult.getError());
    }

    const debtsOwed = debtsOwedResult.getValue();
    if (debtsOwed.length > 0) {
      debtsOwed.forEach(debt => {
        messages.push(`Owed $${debt.amount} to ${debt.creditor}`);
      });
    }

    // Get debts owed to user
    const debtsOwedToResult = this.debtService.getDebtsOwedToUser(user.name);
    if (debtsOwedToResult.isFailure()) {
      return Result.failure(debtsOwedToResult.getError());
    }

    const debtsOwedTo = debtsOwedToResult.getValue();
    if (debtsOwedTo.length > 0) {
      debtsOwedTo.forEach(debt => {
        messages.push(`Owed $${debt.amount} from ${debt.debtor}`);
      });
    }

    // If no debts, show just balance
    if (debtsOwed.length === 0 && debtsOwedTo.length === 0) {
      return Result.success([balanceResult.getValue()]);
    }

    return Result.success(messages);
  }
}
