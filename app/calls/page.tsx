import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { format } from 'date-fns';
import Sidebar from '@/components/Sidebar';

export default async function CallsPage() {
    const session = await auth();
    if (!session) return null;

    const calls = await prisma.call.findMany({
        include: {
            location: true,
            linkedBooking: true,
        },
        orderBy: { callTime: 'desc' },
        take: 100,
    });

    return (
        <div className="flex">
            <Sidebar />

            <main className="flex-1 ml-[260px] p-8">
                <div className="fade-in">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold">Calls Log</h1>
                        <p className="text-gray-400 mt-1">Track all incoming calls and outcomes</p>
                    </div>

                    <div className="card">
                        <div className="overflow-x-auto">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Caller</th>
                                        <th>Location</th>
                                        <th>Duration</th>
                                        <th>Outcome</th>
                                        <th>Summary</th>
                                        <th>Booking</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {calls.map((call) => (
                                        <tr key={call.id}>
                                            <td className="whitespace-nowrap">
                                                <div>{format(call.callTime, 'MMM d, yyyy')}</div>
                                                <div className="text-sm text-gray-400">
                                                    {format(call.callTime, 'h:mm a')}
                                                </div>
                                            </td>
                                            <td className="font-mono text-sm">{call.callerPhone}</td>
                                            <td>{call.location?.name || '-'}</td>
                                            <td>{call.durationSeconds ? `${call.durationSeconds}s` : '-'}</td>
                                            <td>
                                                {call.outcome && (
                                                    <span
                                                        className={`badge ${call.outcome === 'BOOKING_CREATED'
                                                                ? 'badge-confirmed'
                                                                : call.outcome === 'TIME_WASTER'
                                                                    ? 'badge-cancelled'
                                                                    : call.outcome === 'NO_ANSWER'
                                                                        ? 'badge-pending'
                                                                        : ''
                                                            }`}
                                                    >
                                                        {call.outcome.replace('_', ' ')}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="max-w-xs truncate text-sm">
                                                {call.aiSummary || '-'}
                                            </td>
                                            <td>
                                                {call.linkedBooking && (
                                                    <span className="font-mono text-xs text-blue-400">
                                                        {call.linkedBooking.reference}
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
