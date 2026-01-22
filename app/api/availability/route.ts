import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const execAsync = promisify(exec);

const PYTHON_SCRIPT = path.join(process.cwd(), '..', 'execution', 'availability_checker.py');

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const date = searchParams.get('date');

        if (!date) {
            return NextResponse.json(
                { error: 'Missing date parameter' },
                { status: 400 }
            );
        }

        // Call Python script to get available slots
        const command = `python "${PYTHON_SCRIPT}" slots --date "${date}"`;

        const { stdout, stderr } = await execAsync(command, {
            cwd: path.join(process.cwd(), '..'),
        });

        if (stderr && !stderr.includes('DeprecationWarning')) {
            console.error('Python error:', stderr);
            return NextResponse.json(
                { error: 'Failed to fetch availability', available_slots: [] },
                { status: 500 }
            );
        }

        const result = JSON.parse(stdout);
        return NextResponse.json(result);
    } catch (error) {
        console.error('Availability error:', error);
        return NextResponse.json(
            { error: 'Internal server error', available_slots: [] },
            { status: 500 }
        );
    }
}
