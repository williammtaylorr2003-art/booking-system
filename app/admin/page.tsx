'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';

interface Booking {
    id: string;
    name: string;
    email: string;
    date: string;
    time: string;
    service: string;
    status: string;
    created_at: string;
}

export default function AdminPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterDate, setFilterDate] = useState('');

    useEffect(() => {
        fetchBookings();
    }, [filterDate]);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const url = filterDate
                ? `/api/bookings?date=${filterDate}`
                : '/api/bookings';
            const response = await fetch(url);
            const data = await response.json();
            setBookings(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
            setBookings([]);
        } finally {
            setLoading(false);
        }
    };

    const cancelBooking = async (id: string) => {
        if (!confirm('Are you sure you want to cancel this booking?')) {
            return;
        }

        try {
            const response = await fetch(`/api/bookings?id=${id}`, {
                method: 'DELETE',
            });
            const data = await response.json();

            if (data.success) {
                fetchBookings(); // Refresh list
            } else {
                alert('Failed to cancel booking: ' + data.error);
            }
        } catch (error) {
            alert('Failed to cancel booking');
        }
    };

    const activeBookings = bookings.filter((b) => b.status === 'confirmed');
    const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-900 dark:via-black dark:to-purple-900 py-12 px-4">
            <main className="max-w-6xl mx-auto fade-in">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2 gradient-text">
                        Admin Dashboard
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300">
                        Manage all bookings from one place
                    </p>
                    <a
                        href="/"
                        className="inline-block mt-4 text-purple-600 dark:text-purple-400 hover:underline"
                    >
                        ← Back to Booking Page
                    </a>
                </div>

                {/* Filter */}
                <div className="card mb-6">
                    <label htmlFor="filter-date" className="block text-sm font-medium mb-2">
                        Filter by Date
                    </label>
                    <div className="flex gap-4">
                        <input
                            id="filter-date"
                            type="date"
                            className="input-field flex-1"
                            value={filterDate}
                            onChange={(e) => setFilterDate(e.target.value)}
                        />
                        {filterDate && (
                            <button
                                onClick={() => setFilterDate('')}
                                className="btn-secondary"
                            >
                                Clear Filter
                            </button>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="card text-center">
                        <div className="text-3xl font-bold gradient-text mb-2">
                            {activeBookings.length}
                        </div>
                        <div className="text-gray-600 dark:text-gray-300">Active Bookings</div>
                    </div>
                    <div className="card text-center">
                        <div className="text-3xl font-bold gradient-text mb-2">
                            {cancelledBookings.length}
                        </div>
                        <div className="text-gray-600 dark:text-gray-300">Cancelled</div>
                    </div>
                    <div className="card text-center">
                        <div className="text-3xl font-bold gradient-text mb-2">
                            {bookings.length}
                        </div>
                        <div className="text-gray-600 dark:text-gray-300">Total</div>
                    </div>
                </div>

                {/* Bookings List */}
                <div className="card">
                    <h2 className="text-2xl font-semibold mb-6">All Bookings</h2>

                    {loading ? (
                        <div className="text-center py-12">
                            <div className="loading text-gray-600">Loading bookings...</div>
                        </div>
                    ) : bookings.length === 0 ? (
                        <div className="text-center py-12 text-gray-600">
                            No bookings found
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                                        <th className="text-left py-3 px-4 font-semibold">ID</th>
                                        <th className="text-left py-3 px-4 font-semibold">Name</th>
                                        <th className="text-left py-3 px-4 font-semibold">Email</th>
                                        <th className="text-left py-3 px-4 font-semibold">Date</th>
                                        <th className="text-left py-3 px-4 font-semibold">Time</th>
                                        <th className="text-left py-3 px-4 font-semibold">Service</th>
                                        <th className="text-left py-3 px-4 font-semibold">Status</th>
                                        <th className="text-left py-3 px-4 font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map((booking) => (
                                        <tr
                                            key={booking.id}
                                            className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                        >
                                            <td className="py-3 px-4 font-mono text-sm">
                                                {booking.id}
                                            </td>
                                            <td className="py-3 px-4">{booking.name}</td>
                                            <td className="py-3 px-4">{booking.email}</td>
                                            <td className="py-3 px-4">{booking.date}</td>
                                            <td className="py-3 px-4">{booking.time}</td>
                                            <td className="py-3 px-4">{booking.service}</td>
                                            <td className="py-3 px-4">
                                                <span
                                                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${booking.status === 'confirmed'
                                                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
                                                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                                                        }`}
                                                >
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4">
                                                {booking.status === 'confirmed' && (
                                                    <button
                                                        onClick={() => cancelBooking(booking.id)}
                                                        className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-medium text-sm"
                                                    >
                                                        Cancel
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
