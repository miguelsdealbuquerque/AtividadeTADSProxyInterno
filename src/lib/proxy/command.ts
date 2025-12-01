// Command Pattern: This class encapsulates all information needed for a request.
export class RequestCommand {
  constructor(
    public readonly url: string,
    public readonly method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    public readonly headers: Record<string, string>,
    public readonly body?: string
  ) {}

  // A unique key for this command, useful for caching.
  getCacheKey(): string {
    const bodyHash = this.body ? `::body:${this.body}` : '';
    return `${this.method}::${this.url}${bodyHash}`;
  }
}
