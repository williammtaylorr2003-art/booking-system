'use client';

import { useState, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, startOfWeek, endOfWeek } from 'date-fns';

interface Location {
    id: string;
    name: string;
}

interface Booking {
    id: string;
    reference: string;
    customerName: string;
    startTime: Date | string;
    durationMinutes: number;
    status: string;
    price: number;
    location: {
        id: string;
        name: string;
    };
    staff: {
        name: string;
    };
}

export default function CalendarView({
    locations,
    initialBookings
}: {
    locations: Location[];
    initialBookings: Booking[];
}) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedLocation, setSelectedLocation] = useState<string>('all');
    const [view, setView] = useState<'month' | 'week'>('month');

    // Filter bookings by selected location
    const filteredBookings = useMemo(() => {
        if (selectedLocation === 'all') return initialBookings;
        return initialBookings.filter(b => b.location.id === selectedLocation);
    }, [selectedLocation, initialBookings]);

    // Get days to display
    const daysToShow = useMemo(() => {
        if (view === 'month') {
            const start = startOfWeek(startOfMonth(currentDate));
            const end = endOfWeek(endOfMonth(currentDate));
            return eachDayOfInterval({ start, end });
        } else {
            const start = startOfWeek(currentDate);
            const end = endOfWeek(currentDate);
            return eachDayOfInterval({ start, end });
        }
    }, [currentDate, view]);

    // Group bookings by day
    const bookingsByDay = useMemo(() => {
        const grouped: Record<string, Booking[]> = {};
        filteredBookings.forEach(booking => {
            const date = typeof booking.startTime === 'string'
                ? new Date(booking.startTime)
                : booking.startTime;
            const dateKey = format(date, 'yyyy-MM-dd');
            if (!grouped[dateKey]) grouped[dateKey] = [];
            grouped[dateKey].push(booking);
        });
        return grouped;
    }, [filteredBookings]);

    const goToPrevious = () => {
        const newDate = new Date(currentDate);
        if (view === 'month') {
            newDate.setMonth(currentDate.getMonth() - 1);
        } else {
            newDate.setDate(currentDate.getDate() - 7);
        }
        setCurrentDate(newDate);
    };

    const goToNext = () => {
        const newDate = new Date(currentDate);
        if (view === 'month') {
            newDate.setMonth(currentDate.getMonth() + 1);
        } else {
            newDate.setDate(currentDate.getDate() + 7);
        }
        setCurrentDate(newDate);
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold mb-4">Calendar</h1>

                {/* Controls */}
                <div className="flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex gap-2">
                        <button
                            onClick={goToPrevious}
                            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                        >
                            ← Previous
                        </button>
                        <button
                            onClick={goToToday}
                            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                        >
                            Today
                        </button>
                        <button
                            onClick={goToNext}
                            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                        >
                            Next →
                        </button>
                    </div>

                    <div className="flex gap-2">
                        <select
                            value={selectedLocation}
                            onChange={(e) => setSelectedLocation(e.target.value)}
                            className="px-4 py-2 border rounded"
                        >
                            <option value="all">All Locations</option>
                            {locations.map(location => (
                                <option key={location.id} value={location.id}>
                                    {location.name}
                                </option>
                            ))}
                        </select>

                        <button
                            onClick={() => setView('month')}
                            className={`px-4 py-2 rounded ${view === 'month'
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                        >
                            Month
                        </button>
                        <button
                            onClick={() => setView('week')}
                            className={`px-4 py-2 rounded ${view === 'week'
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                        >
                            Week
                        </button>
                    </div>
                </div>

                <h2 className="text-xl font-semibold mt-4">
                    {format(currentDate, 'MMMM yyyy')}
                </h2>
            </div>

            {/* Calendar Grid */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                {/* Day headers */}
                <div className="grid grid-cols-7 bg-gray-100 border-b">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="p-3 text-center font-semibold text-gray-700">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar days */}
                <div className="grid grid-cols-7 auto-rows-fr">
                    {daysToShow.map(day => {
                        const dateKey = format(day, 'yyyy-MM-dd');
                        const dayBookings = bookingsByDay[dateKey] || [];
                        const isToday = isSameDay(day, new Date());
                        const isCurrentMonth = day.getMonth() === currentDate.getMonth();

                        return (
                            <div
                                key={dateKey}
                                className={`min-h-[120px] p-2 border-b border-r ${!isCurrentMonth ? 'bg-gray-50 text-gray-400' : ''
                                    } ${isToday ? 'bg-purple-50' : ''}`}
                            >
                                <div className={`text-sm font-medium mb-1 ${isToday ? 'text-purple-600 font-bold' : ''
                                    }`}>
                                    {format(day, 'd')}
                                </div>

                                <div className="space-y-1">
                                    {dayBookings.slice(0, 3).map(booking => {
                                        const time = typeof booking.startTime === 'string'
                                            ? new Date(booking.startTime)
                                            : booking.startTime;

                                        return (
                                            <div
                                                key={booking.id}
                                                className={`text-xs p-1 rounded truncate cursor-pointer ${booking.status === 'CONFIRMED'
                                                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                                        : booking.status === 'PENDING'
                                                            ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                                                            : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                                                    }`}
                                                title={`${format(time, 'h:mm a')} - ${booking.customerName} with ${booking.staff.name} at ${booking.location.name}`}
                                            >
                                                <div className="font-semibold">{format(time, 'h:mm a')}</div>
                                                <div className="truncate">{booking.customerName}</div>
                                                {selectedLocation === 'all' && (
                                                    <div className="truncate text-[10px]">{booking.location.name}</div>
                                                )}
                                            </div>
                                        );
                                    })}
                                    {dayBookings.length > 3 && (
                                        <div className="text-xs text-gray-500 font-medium">
                                            +{dayBookings.length - 3} more
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Legend */}
            <div className="mt-4 flex gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-100 rounded"></div>
                    <span>Confirmed</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-100 rounded"></div>
                    <span>Pending</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-100 rounded"></div>
                    <span>Completed</span>
                </div>
            </div>
        </div>
    );
}
