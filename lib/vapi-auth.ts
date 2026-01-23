import { NextRequest, NextResponse } from 'next/server';

/**
 * Validates that a request includes a valid Vapi API key
 * @param request - The incoming Next.js request
 * @returns Object with validation result and optional error message
 */
export function validateVapiRequest(request: NextRequest): { valid: boolean; error?: string } {
    const apiKey = request.headers.get('x-api-key');
    const expectedKey = process.env.VAPI_API_KEY;

    if (!expectedKey) {
        console.error('[Security] VAPI_API_KEY not configured in environment');
        return { valid: false, error: 'Server configuration error' };
    }

    if (!apiKey) {
        return { valid: false, error: 'Missing API key' };
    }

    if (apiKey !== expectedKey) {
        console.warn('[Security] Invalid API key attempt');
        return { valid: false, error: 'Invalid API key' };
    }

    return { valid: true };
}

/**
 * Higher-order function to wrap API route handlers with Vapi authentication
 * @param handler - The API route handler function
 * @returns Wrapped handler that validates API key before executing
 */
export function requireVapiAuth(handler: Function) {
    return async (request: NextRequest) => {
        const auth = validateVapiRequest(request);

        if (!auth.valid) {
            return NextResponse.json(
                { success: false, error: auth.error },
                { status: 401 }
            );
        }

        return handler(request);
    };
}
