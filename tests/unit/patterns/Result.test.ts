import { Result } from '../../../src/patterns/Result';

describe('Result', () => {
  describe('success', () => {
    it('should create a successful result', () => {
      const result = Result.success('test data');
      
      expect(result.isSuccess()).toBe(true);
      expect(result.isFailure()).toBe(false);
      expect(result.getValue()).toBe('test data');
    });

    it('should throw error when getting error from success result', () => {
      const result = Result.success('test data');
      
      expect(() => result.getError()).toThrow('Cannot get error from successful result');
    });
  });

  describe('failure', () => {
    it('should create a failure result', () => {
      const error = new Error('test error');
      const result = Result.failure(error);
      
      expect(result.isSuccess()).toBe(false);
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe(error);
    });

    it('should throw error when getting value from failure result', () => {
      const error = new Error('test error');
      const result = Result.failure(error);
      
      expect(() => result.getValue()).toThrow('Cannot get value from failed result');
    });
  });

  describe('map', () => {
    it('should map successful result', () => {
      const result = Result.success(5);
      const mapped = result.map(x => x * 2);
      
      expect(mapped.isSuccess()).toBe(true);
      expect(mapped.getValue()).toBe(10);
    });

    it('should propagate failure result', () => {
      const error = new Error('test error');
      const result = Result.failure<number>(error);
      const mapped = result.map(x => x * 2);
      
      expect(mapped.isFailure()).toBe(true);
      expect(mapped.getError()).toBe(error);
    });

    it('should handle mapping errors', () => {
      const result = Result.success(5);
      const mapped = result.map(x => {
        throw new Error('mapping error');
      });
      
      expect(mapped.isFailure()).toBe(true);
      expect(mapped.getError().message).toBe('mapping error');
    });
  });

  describe('flatMap', () => {
    it('should flatMap successful result', () => {
      const result = Result.success(5);
      const flatMapped = result.flatMap(x => Result.success(x * 2));
      
      expect(flatMapped.isSuccess()).toBe(true);
      expect(flatMapped.getValue()).toBe(10);
    });

    it('should propagate failure result', () => {
      const error = new Error('test error');
      const result = Result.failure<number>(error);
      const flatMapped = result.flatMap(x => Result.success(x * 2));
      
      expect(flatMapped.isFailure()).toBe(true);
      expect(flatMapped.getError()).toBe(error);
    });

    it('should handle flatMap that returns failure', () => {
      const result = Result.success(5);
      const flatMapped = result.flatMap(x => Result.failure(new Error('flatMap error')));
      
      expect(flatMapped.isFailure()).toBe(true);
      expect(flatMapped.getError().message).toBe('flatMap error');
    });
  });
});
