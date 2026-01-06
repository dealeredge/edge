/**
 * Enum representing the possible states of a job in the claims processing system
 */
export enum JobStatus {
  /**
   * Job is queued and waiting to be processed
   */
  WAITING = 'waiting',

  /**
   * Job is currently being processed
   */
  ACTIVE = 'active',

  /**
   * Job has completed successfully
   */
  COMPLETED = 'completed',

  /**
   * Job has failed due to an error
   */
  FAILED = 'failed',

  /**
   * Job has been stalled (stuck in processing)
   */
  STALLED = 'stalled',
}