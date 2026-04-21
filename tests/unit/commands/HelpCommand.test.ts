import { HelpCommand } from '../../../src/commands/HelpCommand';

describe('HelpCommand', () => {
  let helpCommand: HelpCommand;

  beforeEach(() => {
    helpCommand = new HelpCommand();
  });

  describe('execute', () => {
    it('should show comprehensive help information', () => {
      const result = helpCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      
      expect(messages).toContain('ATM CLI Application - Help');
      expect(messages).toContain('Available commands:');
      expect(messages).toContain('login [username]');
      expect(messages).toContain('logout');
      expect(messages).toContain('deposit [amount]');
      expect(messages).toContain('withdraw [amount]');
      expect(messages).toContain('transfer [target] [amount]');
      expect(messages).toContain('balance');
      expect(messages).toContain('debt');
      expect(messages).toContain('help');
      expect(messages).toContain('exit');
      
      expect(messages).toContain('Features:');
      expect(messages).toContain('Overdraft allowed on transfers');
      expect(messages).toContain('Automatic debt repayment');
      expect(messages).toContain('Debt cancellation');
      expect(messages).toContain('Case-sensitive usernames');
      
      expect(messages).toContain('Examples:');
      expect(messages).toContain('login Alice');
      expect(messages).toContain('deposit 100');
      expect(messages).toContain('transfer Bob 50');
      expect(messages).toContain('balance');
      expect(messages).toContain('debt');
      expect(messages).toContain('logout');
    });

    it('should fail with arguments', () => {
      const result = helpCommand.execute(['extra']);
      
      expect(result.isFailure()).toBe(true);
      expect(result.getError().message).toBe('Usage: help');
    });

    it('should return array of strings', () => {
      const result = helpCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      expect(Array.isArray(messages)).toBe(true);
      expect(messages.length).toBeGreaterThan(0);
      expect(messages.every(msg => typeof msg === 'string')).toBe(true);
    });

    it('should have structured help sections', () => {
      const result = helpCommand.execute([]);
      
      expect(result.isSuccess()).toBe(true);
      const messages = result.getValue();
      
      // Check that sections are properly ordered
      const titleIndex = messages.findIndex(msg => msg.includes('ATM CLI Application - Help'));
      const commandsIndex = messages.findIndex(msg => msg.includes('Available commands:'));
      const featuresIndex = messages.findIndex(msg => msg.includes('Features:'));
      const examplesIndex = messages.findIndex(msg => msg.includes('Examples:'));
      
      expect(titleIndex).toBeLessThan(commandsIndex);
      expect(commandsIndex).toBeLessThan(featuresIndex);
      expect(featuresIndex).toBeLessThan(examplesIndex);
    });
  });
});
