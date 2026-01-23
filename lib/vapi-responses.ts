/**
 * Vapi-friendly error and success response utilities
 * These create structured responses that the AI can easily understand and act upon
 */

export interface VapiError {
    success: false;
    errorCode: string;
    message: string;
    suggestion?: string;
    alternatives?: Array<{
        description: string;
        data: any;
    }>;
}

export interface VapiSuccess<T = any> {
    success: true;
    data: T;
    summary?: string;
}

/**
 * Creates an AI-friendly error response
 * @param code - Machine-readable error code (e.g., 'BOOKING_CONFLICT', 'STAFF_UNAVAILABLE')
 * @param message - Human-readable error message
 * @param suggestion - Optional suggestion for the AI to relay to the user
 * @param alternatives - Optional array of alternative options with descriptions
 */
export function createVapiError(
    code: string,
    message: string,
    suggestion?: string,
    alternatives?: Array<{ description: string; data: any }>
): VapiError {
    return {
        success: false,
        errorCode: code,
        message,
        suggestion,
        alternatives,
    };
}

/**
 * Creates an AI-friendly success response
 * @param data - The response data
 * @param summary - Optional human-readable summary for the AI
 */
export function createVapiSuccess<T>(
    data: T,
    summary?: string
): VapiSuccess<T> {
    return {
        success: true,
        data,
        summary,
    };
}
