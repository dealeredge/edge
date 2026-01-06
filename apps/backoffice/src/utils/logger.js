/**
 * Structured Logger for DealerEdge Extension Communication
 * Provides verbose, formatted logging with correlation IDs and performance metrics
 */
export var LogLevel;
(function (LogLevel) {
    LogLevel["DEBUG"] = "DEBUG";
    LogLevel["INFO"] = "INFO";
    LogLevel["WARN"] = "WARN";
    LogLevel["ERROR"] = "ERROR";
})(LogLevel || (LogLevel = {}));
class ExtensionLogger {
    static instance;
    prefix = "[DealerEdge Extension Listener]";
    logHistory = [];
    maxHistorySize = 1000;
    // Console styling
    styles = {
        [LogLevel.DEBUG]: "color: #888; font-weight: normal",
        [LogLevel.INFO]: "color: #0066cc; font-weight: bold",
        [LogLevel.WARN]: "color: #ff9800; font-weight: bold",
        [LogLevel.ERROR]: "color: #f44336; font-weight: bold",
    };
    symbols = {
        [LogLevel.DEBUG]: "🔍",
        [LogLevel.INFO]: "ℹ️",
        [LogLevel.WARN]: "⚠️",
        [LogLevel.ERROR]: "❌",
    };
    constructor() { }
    static getInstance() {
        if (!ExtensionLogger.instance) {
            ExtensionLogger.instance = new ExtensionLogger();
        }
        return ExtensionLogger.instance;
    }
    /**
     * Generate a unique correlation ID for tracking a request lifecycle
     */
    generateCorrelationId() {
        return `corr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    /**
     * Create a performance timer
     */
    startTimer() {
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
    log(level, message, context) {
        const timestamp = new Date().toISOString();
        const logEntry = {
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
        }
        else if (level === LogLevel.WARN) {
            console.warn(`%c${formattedMessage}`, style, context || "");
        }
        else {
            console.log(`%c${formattedMessage}`, style, context || "");
        }
    }
    /**
     * Format a log message with all context information
     */
    formatMessage(entry) {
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
    debug(message, context) {
        this.log(LogLevel.DEBUG, message, context);
    }
    /**
     * INFO level logging - general informational messages
     */
    info(message, context) {
        this.log(LogLevel.INFO, message, context);
    }
    /**
     * WARN level logging - warning messages
     */
    warn(message, context) {
        this.log(LogLevel.WARN, message, context);
    }
    /**
     * ERROR level logging - error messages
     */
    error(message, context) {
        this.log(LogLevel.ERROR, message, context);
    }
    /**
     * Log stage transition
     */
    logStageTransition(stageName, status, correlationId, stageNumber, totalStages, duration) {
        const stageInfo = stageNumber && totalStages ? `${stageNumber}/${totalStages}` : stageName;
        const emoji = status === "completed" ? "✓" : status === "failed" ? "✗" : "▶";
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
    logRetry(stageName, attempt, maxAttempts, reason, correlationId, delayMs) {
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
    logPerformance(operation, duration, correlationId, metadata) {
        this.info(`Performance: ${operation} took ${duration}ms`, {
            correlationId,
            duration,
            metadata,
        });
    }
    /**
     * Get log history (for debugging or analytics)
     */
    getHistory(level, correlationId) {
        let filtered = this.logHistory;
        if (level) {
            filtered = filtered.filter((entry) => entry.level === level);
        }
        if (correlationId) {
            filtered = filtered.filter((entry) => entry.context?.correlationId === correlationId);
        }
        return filtered;
    }
    /**
     * Clear log history
     */
    clearHistory() {
        this.logHistory = [];
    }
    /**
     * Export logs as JSON (for support/debugging)
     */
    exportLogs(correlationId) {
        const logs = correlationId
            ? this.getHistory(undefined, correlationId)
            : this.logHistory;
        return JSON.stringify(logs, null, 2);
    }
}
// Export singleton instance
export const logger = ExtensionLogger.getInstance();
