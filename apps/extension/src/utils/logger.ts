/**
 * Structured Logger for DealerEdge Extension
 * Matches frontend logging format for consistency
 */

import { WorkflowStage } from '../types';
import { EXTENSION_CONFIG } from '../config/constants';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

export interface LogContext {
  correlationId?: string;
  stage?: WorkflowStage;
  attempt?: number;
  duration?: number;
  metadata?: Record<string, unknown>;
}

class ExtensionLogger {
  private static instance: ExtensionLogger;
  private readonly prefix = EXTENSION_CONFIG.LOG_PREFIX;

  // Console styling
  private readonly styles = {
    [LogLevel.DEBUG]: 'color: #888; font-weight: normal',
    [LogLevel.INFO]: 'color: #0066cc; font-weight: bold',
    [LogLevel.WARN]: 'color: #ff9800; font-weight: bold',
    [LogLevel.ERROR]: 'color: #f44336; font-weight: bold',
  };

  private readonly symbols = {
    [LogLevel.DEBUG]: '🔍',
    [LogLevel.INFO]: 'ℹ️',
    [LogLevel.WARN]: '⚠️',
    [LogLevel.ERROR]: '❌',
  };

  private constructor() {}

  public static getInstance(): ExtensionLogger {
    if (!ExtensionLogger.instance) {
      ExtensionLogger.instance = new ExtensionLogger();
    }
    return ExtensionLogger.instance;
  }

  /**
   * Generate a unique correlation ID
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
        return Math.round((performance.now() - startTime) * 10) / 10;
      },
    };
  }

  /**
   * Format a log message with context
   */
  private formatMessage(level: LogLevel, message: string, context?: LogContext): string {
    const parts = [this.prefix, `[${level}]`];

    if (context?.correlationId) {
      parts.push(`[${context.correlationId}]`);
    }

    if (context?.stage) {
      parts.push(`[Stage: ${context.stage}]`);
    }

    if (context?.attempt !== undefined) {
      parts.push(`[Attempt: ${context.attempt}]`);
    }

    parts.push(this.symbols[level]);
    parts.push(message);

    if (context?.duration !== undefined) {
      parts.push(`(${context.duration}ms)`);
    }

    return parts.join(' ');
  }

  /**
   * Log a message
   */
  private log(level: LogLevel, message: string, context?: LogContext): void {
    const formattedMessage = this.formatMessage(level, message, context);
    const style = this.styles[level];

    if (level === LogLevel.ERROR) {
      console.error(`%c${formattedMessage}`, style, context?.metadata || '');
    } else if (level === LogLevel.WARN) {
      console.warn(`%c${formattedMessage}`, style, context?.metadata || '');
    } else {
      console.log(`%c${formattedMessage}`, style, context?.metadata || '');
    }
  }

  /**
   * DEBUG level logging
   */
  public debug(message: string, context?: LogContext): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  /**
   * INFO level logging
   */
  public info(message: string, context?: LogContext): void {
    this.log(LogLevel.INFO, message, context);
  }

  /**
   * WARN level logging
   */
  public warn(message: string, context?: LogContext): void {
    this.log(LogLevel.WARN, message, context);
  }

  /**
   * ERROR level logging
   */
  public error(message: string, context?: LogContext): void {
    this.log(LogLevel.ERROR, message, context);
  }

  /**
   * Log stage transition
   */
  public logStageTransition(
    stageName: string,
    status: 'started' | 'completed' | 'failed',
    correlationId: string,
    stageNumber?: number,
    totalStages?: number,
    duration?: number
  ): void {
    const stageInfo = stageNumber && totalStages ? `${stageNumber}/${totalStages}` : stageName;
    const emoji = status === 'completed' ? '✓' : status === 'failed' ? '✗' : '▶';

    const message = `Stage ${stageInfo}: ${stageName} - ${status.charAt(0).toUpperCase() + status.slice(1)} ${emoji}`;

    const level = status === 'failed' ? LogLevel.ERROR : LogLevel.INFO;

    this.log(level, message, {
      correlationId,
      stage: stageName as WorkflowStage,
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
      stage: stageName as WorkflowStage,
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
   * Start a collapsible console group for a claim operation
   */
  public startClaimGroup(claimId: string, correlationId: string, oemName: string): void {
    console.groupCollapsed(
      `%c🔄 [DealerEdge] Claim ${claimId} | ${oemName} | ${correlationId}`,
      'color: #667eea; font-weight: bold; font-size: 12px'
    );
  }

  /**
   * End the current console group
   */
  public endClaimGroup(): void {
    console.groupEnd();
  }

  /**
   * Log adapter operation with structured output
   */
  public logAdapterOperation(
    operation: 'LOGIN' | 'FILL_FIELD' | 'CLICK' | 'WAIT' | 'NAVIGATE' | 'SUBMIT' | 'DETECT' | 'SESSION',
    details: {
      correlationId?: string;
      selector?: string;
      result: 'success' | 'failure' | 'pending';
      duration?: number;
      error?: string;
      metadata?: Record<string, unknown>;
    }
  ): void {
    const icons: Record<string, string> = {
      LOGIN: '🔐',
      FILL_FIELD: '✏️',
      CLICK: '👆',
      WAIT: '⏳',
      NAVIGATE: '🧭',
      SUBMIT: '📤',
      DETECT: '🔍',
      SESSION: '🔑'
    };

    const resultColors: Record<string, string> = {
      success: '#10b981',
      failure: '#ef4444',
      pending: '#f59e0b'
    };

    const icon = icons[operation] || '📋';
    const color = resultColors[details.result];

    const logData: Record<string, unknown> = {};
    if (details.correlationId) logData.correlationId = details.correlationId;
    if (details.selector) logData.selector = details.selector;
    if (details.duration !== undefined) logData.duration = `${details.duration}ms`;
    if (details.error) logData.error = details.error;
    if (details.metadata) Object.assign(logData, details.metadata);

    console.log(
      `%c${icon} ${operation}%c ${details.result.toUpperCase()}`,
      'color: #333; font-weight: bold',
      `color: ${color}; font-weight: bold`,
      Object.keys(logData).length > 0 ? logData : ''
    );
  }
}

// Export singleton instance
export const logger = ExtensionLogger.getInstance();
