/**
 * Structured Logger for DealerEdge Extension Communication
 * Provides verbose, formatted logging with correlation IDs and performance metrics
 */

export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
}

export interface LogContext {
  correlationId?: string;
  stage?: string;
  attempt?: number;
  duration?: number;
  metadata?: Record<string, unknown>;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: LogContext;
  prefix: string;
}

class ExtensionLogger {
  private static instance: ExtensionLogger;
  private readonly prefix = "[DealerEdge Extension Listener]";
  private logHistory: LogEntry[] = [];
  private maxHistorySize = 1000;

  // Console styling
  private readonly styles = {
    [LogLevel.DEBUG]: "color: #888; font-weight: normal",
    [LogLevel.INFO]: "color: #0066cc; font-weight: bold",
    [LogLevel.WARN]: "color: #ff9800; font-weight: bold",
    [LogLevel.ERROR]: "color: #f44336; font-weight: bold",
  };

  private readonly symbols = {
    [LogLevel.DEBUG]: "🔍",
    [LogLevel.INFO]: "ℹ️",
    [LogLevel.WARN]: "⚠️",
    [LogLevel.ERROR]: "❌",
  };

  private constructor() {}

  public static getInstance(): ExtensionLogger {
    if (!ExtensionLogger.instance) {
      ExtensionLogger.instance = new ExtensionLogger();
    }
    return ExtensionLogger.instance;
  }

  /**
   * Generate a unique correlation ID for tracking a request lifecycle
   */
  public generateCorrelationId(): string {
    return `corr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create a performance timer
   */
  public startTimer(): { stop: () => number } {
    const startTime = performance.now();
    return {
      stop: () => {
        return Math.round((performance.now() - startTime) * 10) / 10; // Round to 1 decimal
      },
    };
  }

  /**
   * Log a message with the specified level and context
   */
  private log(level: LogLevel, message: string, context?: LogContext): void {
    const timestamp = new Date().toISOString();
    const logEntry: LogEntry = {
      timestamp,
      level,
      message,
      context,
      prefix: this.prefix,
    };

    // Add to history
    this.logHistory.push(logEntry);
    if (this.logHistory.length > this.maxHistorySize) {
      this.logHistory.shift();
    }

    // Format console output
    const formattedMessage = this.formatMessage(logEntry);
    const style = this.styles[level];

    // Output to console with styling
    if (level === LogLevel.ERROR) {
      console.error(`%c${formattedMessage}`, style, context || "");
    } else if (level === LogLevel.WARN) {
      console.warn(`%c${formattedMessage}`, style, context || "");
    } else {
      console.log(`%c${formattedMessage}`, style, context || "");
    }
  }

  /**
   * Format a log message with all context information
   */
  private formatMessage(entry: LogEntry): string {
    const parts = [this.prefix, `[${entry.level}]`];

    if (entry.context?.correlationId) {
      parts.push(`[${entry.context.correlationId}]`);
    }

    if (entry.context?.stage) {
      parts.push(`[Stage: ${entry.context.stage}]`);
    }

    if (entry.context?.attempt !== undefined) {
      parts.push(`[Attempt: ${entry.context.attempt}]`);
    }

    parts.push(this.symbols[entry.level]);
    parts.push(entry.message);

    if (entry.context?.duration !== undefined) {
      parts.push(`(${entry.context.duration}ms)`);
    }

    return parts.join(" ");
  }

  /**
   * DEBUG level logging - detailed operational information
   */
  public debug(message: string, context?: LogContext): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  /**
   * INFO level logging - general informational messages
   */
  public info(message: string, context?: LogContext): void {
    this.log(LogLevel.INFO, message, context);
  }

  /**
   * WARN level logging - warning messages
   */
  public warn(message: string, context?: LogContext): void {
    this.log(LogLevel.WARN, message, context);
  }

  /**
   * ERROR level logging - error messages
   */
  public error(message: string, context?: LogContext): void {
    this.log(LogLevel.ERROR, message, context);
  }

  /**
   * Log stage transition
   */
  public logStageTransition(
    stageName: string,
    status: "started" | "completed" | "failed",
    correlationId: string,
    stageNumber?: number,
    totalStages?: number,
    duration?: number
  ): void {
    const stageInfo =
      stageNumber && totalStages ? `${stageNumber}/${totalStages}` : stageName;
    const emoji =
      status === "completed" ? "✓" : status === "failed" ? "✗" : "▶";

    const message = `Stage ${stageInfo}: ${stageName} - ${status.charAt(0).toUpperCase() + status.slice(1)} ${emoji}`;

    const level = status === "failed" ? LogLevel.ERROR : LogLevel.INFO;

    this.log(level, message, {
      correlationId,
      stage: stageName,
      duration,
    });
  }

  /**
   * Log retry attempt
   */
  public logRetry(
    stageName: string,
    attempt: number,
    maxAttempts: number,
    reason: string,
    correlationId: string,
    delayMs?: number
  ): void {
    const message = delayMs
      ? `Retrying ${stageName} in ${delayMs}ms - Attempt ${attempt}/${maxAttempts} - Reason: ${reason}`
      : `Retrying ${stageName} - Attempt ${attempt}/${maxAttempts} - Reason: ${reason}`;

    this.warn(message, {
      correlationId,
      stage: stageName,
      attempt,
    });
  }

  /**
   * Log performance metric
   */
  public logPerformance(
    operation: string,
    duration: number,
    correlationId?: string,
    metadata?: Record<string, unknown>
  ): void {
    this.info(`Performance: ${operation} took ${duration}ms`, {
      correlationId,
      duration,
      metadata,
    });
  }

  /**
   * Get log history (for debugging or analytics)
   */
  public getHistory(level?: LogLevel, correlationId?: string): LogEntry[] {
    let filtered = this.logHistory;

    if (level) {
      filtered = filtered.filter((entry) => entry.level === level);
    }

    if (correlationId) {
      filtered = filtered.filter(
        (entry) => entry.context?.correlationId === correlationId
      );
    }

    return filtered;
  }

  /**
   * Clear log history
   */
  public clearHistory(): void {
    this.logHistory = [];
  }

  /**
   * Export logs as JSON (for support/debugging)
   */
  public exportLogs(correlationId?: string): string {
    const logs = correlationId
      ? this.getHistory(undefined, correlationId)
      : this.logHistory;

    return JSON.stringify(logs, null, 2);
  }
}

// Export singleton instance
export const logger = ExtensionLogger.getInstance();
