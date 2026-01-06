/**
 * Event Emitter System for Progress Tracking
 * Enables adapters to emit progress events that flow through the system
 */

import {
  WorkflowStage,
  UserInputType,
  StageStartedEvent,
  StageProgressEvent,
  StageCompletedEvent,
  StageFailedEvent,
  StageRetryEvent,
  StageSkippedEvent,
  TabClosedEventData,
  UserInputRequiredEvent,
  UserInputCompletedEvent,
  ExtensionError,
  getStageNumber,
  getTotalStages,
} from '../types';

/**
 * Event types that can be emitted
 */
export type ProgressEventType =
  | 'stageStarted'
  | 'stageProgress'
  | 'stageCompleted'
  | 'stageFailed'
  | 'stageRetry'
  | 'stageSkipped'
  | 'tabClosed'
  | 'userInputRequired'
  | 'userInputCompleted';

/**
 * Event listener callback type
 */
export type EventListener<T> = (data: T) => void | Promise<void>;

/**
 * Event map for type safety
 */
export interface ProgressEventMap {
  stageStarted: StageStartedEvent;
  stageProgress: StageProgressEvent;
  stageCompleted: StageCompletedEvent;
  stageFailed: StageFailedEvent;
  stageRetry: StageRetryEvent;
  stageSkipped: StageSkippedEvent;
  tabClosed: TabClosedEventData;
  userInputRequired: UserInputRequiredEvent;
  userInputCompleted: UserInputCompletedEvent;
}

/**
 * Progress Event Emitter
 * Simple event emitter for adapter progress events
 */
export class ProgressEventEmitter {
  private listeners: Map<ProgressEventType, Set<EventListener<any>>> = new Map();
  private correlationId: string;

  constructor(correlationId: string) {
    this.correlationId = correlationId;
  }

  /**
   * Register an event listener
   */
  public on<K extends ProgressEventType>(
    event: K,
    listener: EventListener<ProgressEventMap[K]>
  ): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
  }

  /**
   * Unregister an event listener
   */
  public off<K extends ProgressEventType>(
    event: K,
    listener: EventListener<ProgressEventMap[K]>
  ): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.delete(listener);
    }
  }

  /**
   * Emit an event to all registered listeners
   */
  public async emit<K extends ProgressEventType>(
    event: K,
    data: ProgressEventMap[K]
  ): Promise<void> {
    const listeners = this.listeners.get(event);
    if (listeners && listeners.size > 0) {
      const promises: Promise<void>[] = [];
      listeners.forEach((listener) => {
        const result = listener(data);
        if (result instanceof Promise) {
          promises.push(result);
        }
      });
      await Promise.all(promises);
    }
  }

  /**
   * Emit stage started event
   */
  public async emitStageStarted(
    stage: WorkflowStage,
    estimatedDuration?: [number, number]
  ): Promise<void> {
    const event: StageStartedEvent = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      stage,
      stageNumber: getStageNumber(stage),
      totalStages: getTotalStages(),
      estimatedDuration,
    };

    await this.emit('stageStarted', event);
  }

  /**
   * Emit stage progress event
   */
  public async emitStageProgress(
    stage: WorkflowStage,
    currentAction: string,
    progress?: number
  ): Promise<void> {
    const event: StageProgressEvent = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      stage,
      stageNumber: getStageNumber(stage),
      totalStages: getTotalStages(),
      currentAction,
      progress,
    };

    await this.emit('stageProgress', event);
  }

  /**
   * Emit stage completed event
   */
  public async emitStageCompleted(
    stage: WorkflowStage,
    duration: number
  ): Promise<void> {
    const event: StageCompletedEvent = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      stage,
      stageNumber: getStageNumber(stage),
      totalStages: getTotalStages(),
      duration,
    };

    await this.emit('stageCompleted', event);
  }

  /**
   * Emit stage failed event
   */
  public async emitStageFailed(
    stage: WorkflowStage,
    error: ExtensionError,
    willRetry: boolean,
    retryCount?: number,
    maxRetries?: number
  ): Promise<void> {
    const event: StageFailedEvent = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      stage,
      stageNumber: getStageNumber(stage),
      totalStages: getTotalStages(),
      error,
      willRetry,
      retryCount,
      maxRetries,
    };

    await this.emit('stageFailed', event);
  }

  /**
   * Emit stage retry event
   */
  public async emitStageRetry(
    stage: WorkflowStage,
    retryCount: number,
    maxRetries: number,
    delayMs: number,
    reason: string
  ): Promise<void> {
    const event: StageRetryEvent = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      stage,
      stageNumber: getStageNumber(stage),
      totalStages: getTotalStages(),
      retryCount,
      maxRetries,
      delayMs,
      reason,
    };

    await this.emit('stageRetry', event);
  }

  /**
   * Emit stage skipped event
   * Used when a stage is not needed (e.g., 2FA already verified today)
   */
  public async emitStageSkipped(
    stage: WorkflowStage,
    reason: string
  ): Promise<void> {
    const event: StageSkippedEvent = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      stage,
      stageNumber: getStageNumber(stage),
      totalStages: getTotalStages(),
      reason,
    };

    await this.emit('stageSkipped', event);
  }

  /**
   * Emit tab closed event
   */
  public async emitTabClosed(
    reason: 'user_closed' | 'tab_crashed' | 'browser_closed',
    lastStage?: WorkflowStage
  ): Promise<void> {
    const event: TabClosedEventData = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      reason,
      lastStage,
    };

    await this.emit('tabClosed', event);
  }

  /**
   * Emit user input required event
   * Signals that user action is needed before workflow can continue
   */
  public async emitUserInputRequired(
    stage: WorkflowStage,
    inputType: UserInputType,
    message: string,
    instructions?: string,
    inputSelector?: string
  ): Promise<void> {
    const event: UserInputRequiredEvent = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      stage,
      stageNumber: getStageNumber(stage),
      totalStages: getTotalStages(),
      inputType,
      message,
      instructions,
      inputSelector,
    };

    await this.emit('userInputRequired', event);
  }

  /**
   * Emit user input completed event
   * Signals that user has provided the required input
   */
  public async emitUserInputCompleted(
    stage: WorkflowStage,
    inputType: UserInputType,
    duration: number
  ): Promise<void> {
    const event: UserInputCompletedEvent = {
      correlationId: this.correlationId,
      timestamp: new Date().toISOString(),
      stage,
      stageNumber: getStageNumber(stage),
      totalStages: getTotalStages(),
      inputType,
      duration,
    };

    await this.emit('userInputCompleted', event);
  }

  /**
   * Clear all listeners
   */
  public clearAll(): void {
    this.listeners.clear();
  }

  /**
   * Get correlation ID
   */
  public getCorrelationId(): string {
    return this.correlationId;
  }
}

/**
 * Performance timer utility
 */
export class PerformanceTimer {
  private startTime: number;

  constructor() {
    this.startTime = Date.now();
  }

  /**
   * Get elapsed time in milliseconds
   */
  public elapsed(): number {
    return Date.now() - this.startTime;
  }

  /**
   * Stop timer and return elapsed time
   */
  public stop(): number {
    return this.elapsed();
  }

  /**
   * Reset timer
   */
  public reset(): void {
    this.startTime = Date.now();
  }
}

/**
 * Create a new performance timer
 */
export function createTimer(): PerformanceTimer {
  return new PerformanceTimer();
}
