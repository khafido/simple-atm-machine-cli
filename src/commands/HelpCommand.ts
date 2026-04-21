import { ICommand } from './interfaces/ICommand';
import { Result } from '../patterns/Result';

export class HelpCommand implements ICommand {
  execute(args: string[]): Result<string[]> {
    if (args.length !== 0) {
      return Result.failure(new Error('Usage: help'));
    }

    const helpText = [
      'ATM CLI Application - Help',
      '',
      'Available commands:',
      '  login [username]     - Login as a customer (creates if not exists)',
      '  logout                - Logout of the current customer',
      '  deposit [amount]      - Deposit money to your account',
      '  withdraw [amount]     - Withdraw money from your account',
      '  transfer [target] [amount] - Transfer money to another user',
      '  balance               - Check your balance and debt status',
      '  debt                  - List all your debts',
      '  history               - Show your transaction history',
      '  help                  - Show this help message',
      '  exit                  - Exit the application',
      '',
      'Features:',
      '  - Overdraft allowed on transfers (creates debt)',
      '  - Automatic debt repayment on deposits',
      '  - Debt cancellation when creditor transfers to debtor',
      '  - Case-sensitive usernames',
      '',
      'Examples:',
      '  login Alice',
      '  deposit 100',
      '  transfer Bob 50',
      '  balance',
      '  debt',
      '  history',
      '  logout'
    ];

    return Result.success(helpText);
  }
}
