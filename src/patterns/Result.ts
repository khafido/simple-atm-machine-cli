export class Result<T> {
  private constructor(
    public readonly success: boolean,
    public readonly data?: T,
    public readonly error?: Error
  ) {}

  static success<T>(data: T): Result<T> {
    return new Result<T>(true, data);
  }

  static failure<T>(error: Error): Result<T> {
    return new Result<T>(false, undefined, error);
  }

  isSuccess(): boolean {
    return this.success;
  }

  isFailure(): boolean {
    return !this.success;
  }

  getValue(): T {
    if (!this.success || this.data === undefined) {
      throw new Error('Cannot get value from failed result');
    }
    return this.data;
  }

  getError(): Error {
    if (this.success) {
      throw new Error('Cannot get error from successful result');
    }
    return this.error!;
  }

  map<U>(fn: (data: T) => U): Result<U> {
    if (!this.success || this.data === undefined) {
      return Result.failure(this.error!);
    }
    try {
      return Result.success(fn(this.data));
    } catch (error) {
      return Result.failure(error as Error);
    }
  }

  flatMap<U>(fn: (data: T) => Result<U>): Result<U> {
    if (!this.success || this.data === undefined) {
      return Result.failure(this.error!);
    }
    return fn(this.data);
  }
}
