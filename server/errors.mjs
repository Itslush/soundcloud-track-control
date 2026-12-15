export class ServiceError extends Error {
  constructor(status, message, { retryAfter } = {}) {
    super(message);
    this.status = status;
    if (Number.isFinite(retryAfter) && retryAfter > 0) {
      this.retryAfter = Math.ceil(retryAfter);
    }
  }
}
