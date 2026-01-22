import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { format } from 'date-fns';
import Sidebar from '@/components/Sidebar';
import Link from 'next/link';

export default async function BookingsPage() {
    const session = await auth();
    if (!session) return null;

    const bookings = await prisma.booking.findMany({
        include: {
            location: true,
            staff: true,
        },
        orderBy: { startTime: 'desc' },
        take: 100,
    });

    return (
        <div className="flex">
            <Sidebar />

            <main className="flex-1 ml-[260px] p-8">
                <div className="fade-in">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold">Bookings</h1>
                            <p className="text-gray-400 mt-1">Manage all bookings across locations</p>
                        </div>
                        <Link href="/bookings/new" className="btn-primary">
                            + New Booking
                        </Link>
                    </div>

                    <div className="card">
                        <div className="overflow-x-auto">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Reference</th>
                                        <th>Date & Time</th>
                                        <th>Customer</th>
                                        <th>Phone</th>
                                        <th>Location</th>
                                        <th>Staff</th>
                                        <th>Duration</th>
                                        <th>Price</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map((booking) => (
                                        <tr key={booking.id}>
                                            <td className="font-mono text-sm">{booking.reference}</td>
                                            <td className="whitespace-nowrap">
                                                {format(booking.startTime, 'MMM d, yyyy')}<br />
                                                <span className="text-gray-400 text-sm">
                                                    {format(booking.startTime, 'h:mm a')}
                                                </span>
                                            </td>
                                            <td>{booking.customerName}</td>
                                            <td className="text-sm">{booking.customerPhone}</td>
                                            <td>{booking.location.name}</td>
                                            <td>{booking.staff.name}</td>
                                            <td>{booking.durationMinutes}min</td>
                                            <td>${booking.price?.toFixed(0) || 0}</td>
                                            <td>
                                                <span className={`badge badge-${booking.status.toLowerCase()}`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td>
                                                {booking.status === 'CONFIRMED' && (
                                                    <button className="text-red-400 hover:text-red-300 text-sm">
                                                        Cancel
                                                    </button>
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
