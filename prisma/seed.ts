import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

// Constants for roles, statuses, and outcomes (replacing enums)
const Role = {
    OWNER: 'OWNER',
    MANAGER: 'MANAGER',
} as const;

const BookingStatus = {
    PENDING: 'PENDING',
    CONFIRMED: 'CONFIRMED',
    CANCELLED: 'CANCELLED',
    COMPLETED: 'COMPLETED',
    NO_SHOW: 'NO_SHOW',
} as const;

const CallOutcome = {
    BOOKING_CREATED: 'BOOKING_CREATED',
    NO_ANSWER: 'NO_ANSWER',
    TIME_WASTER: 'TIME_WASTER',
    INQUIRY: 'INQUIRY',
    COMPLAINT: 'COMPLAINT',
    RESCHEDULE: 'RESCHEDULE',
} as const;
const prisma = new PrismaClient();

// Sydney suburbs for 8 locations
const SYDNEY_LOCATIONS = [
    { name: 'CBD Premium', suburb: 'Sydney CBD', address: '123 George Street, Sydney NSW 2000', phone: '+61 2 9000 0001' },
    { name: 'Kings Cross Elite', suburb: 'Kings Cross', address: '45 Darlinghurst Road, Kings Cross NSW 2011', phone: '+61 2 9000 0002' },
    { name: 'Parramatta Central', suburb: 'Parramatta', address: '78 Church Street, Parramatta NSW 2150', phone: '+61 2 9000 0003' },
    { name: 'Bondi Luxury', suburb: 'Bondi Junction', address: '234 Oxford Street, Bondi Junction NSW 2022', phone: '+61 2 9000 0004' },
    { name: 'Chatswood Prestige', suburb: 'Chatswood', address: '567 Pacific Highway, Chatswood NSW 2067', phone: '+61 2 9000 0005' },
    { name: 'Newtown Boutique', suburb: 'Newtown', address: '890 King Street, Newtown NSW 2042', phone: '+61 2 9000 0006' },
    { name: 'Liverpool Executive', suburb: 'Liverpool', address: '123 Macquarie Street, Liverpool NSW 2170', phone: '+61 2 9000 0007' },
    { name: 'Penrith Exclusive', suburb: 'Penrith', address: '456 High Street, Penrith NSW 2750', phone: '+61 2 9000 0008' },
];

// 20 staff members with realistic names
const STAFF_NAMES = [
    'Sophie Anderson', 'Isabella Chen', 'Emma Wilson', 'Charlotte Kim',
    'Olivia Martinez', 'Ava Thompson', 'Mia Rodriguez', 'Amelia Lee',
    'Harper Brown', 'Evelyn Davis', 'Abigail Garcia', 'Emily Miller',
    'Madison Taylor', 'Sofia Moore', 'Aria Jackson', 'Scarlett White',
    'Grace Harris', 'Chloe Martin', 'Lily Thompson', 'Zoe Robinson'
];

async function main() {
    console.log('🌱 Seeding database...');

    // Clear existing data
    await prisma.auditLog.deleteMany();
    await prisma.call.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.availability.deleteMany();
    await prisma.staff.deleteMany();
    await prisma.location.deleteMany();
    await prisma.user.deleteMany();

    // Create owner user
    const ownerPassword = await bcrypt.hash('owner123', 10);
    const owner = await prisma.user.create({
        data: {
            email: 'owner@hqcrm.com',
            passwordHash: ownerPassword,
            name: 'System Owner',
            role: Role.OWNER,
        },
    });
    console.log('✅ Created owner user: owner@hqcrm.com / owner123');

    // Create locations
    const locations = await Promise.all(
        SYDNEY_LOCATIONS.map((loc) =>
            prisma.location.create({
                data: loc,
            })
        )
    );
    console.log(`✅ Created ${locations.length} locations`);

    // Create staff with location assignments
    const staff = await Promise.all(
        STAFF_NAMES.map(async (name, idx) => {
            // Assign each staff to 1-3 random locations
            const numLocations = Math.floor(Math.random() * 3) + 1;
            const assignedLocs = locations
                .sort(() => 0.5 - Math.random())
                .slice(0, numLocations)
                .map((l) => l.id);

            return prisma.staff.create({
                data: {
                    name,
                    phone: `+61 4${String(idx).padStart(2, '0')} ${String(Math.floor(Math.random() * 900 + 100))} ${String(Math.floor(Math.random() * 900 + 100))}`,
                    email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
                    active: Math.random() > 0.1, // 90% active
                    notes: idx % 3 === 0 ? 'Preferred for VIP clients' : '',
                    hourlyRate: [150, 180, 200, 220, 250][Math.floor(Math.random() * 5)],
                    assignedLocationIds: JSON.stringify(assignedLocs),
                },
            });
        })
    );
    console.log(`✅ Created ${staff.length} staff members`);

    // Create availability schedules for staff
    const availabilities = [];
    for (const s of staff) {
        const locationIds = JSON.parse(s.assignedLocationIds);
        for (const locId of locationIds) {
            // Create availability for weekdays (Mon-Fri: 1-5)
            for (let day = 1; day <= 5; day++) {
                availabilities.push({
                    staffId: s.id,
                    locationId: locId,
                    dayOfWeek: day,
                    startTime: '09:00',
                    endTime: '17:00',
                });
            }
        }
    }
    await prisma.availability.createMany({ data: availabilities });
    console.log(`✅ Created ${availabilities.length} availability schedules`);

    // Create sample bookings (50 bookings across past and future)
    const bookings = [];
    const now = new Date();

    for (let i = 0; i < 50; i++) {
        // Random date within +/- 30 days
        const daysOffset = Math.floor(Math.random() * 60) - 30;
        const bookingDate = new Date(now);
        bookingDate.setDate(bookingDate.getDate() + daysOffset);
        bookingDate.setHours(9 + Math.floor(Math.random() * 8)); // 9am-5pm
        bookingDate.setMinutes([0, 30][Math.floor(Math.random() * 2)]);
        bookingDate.setSeconds(0);

        const randomLocation = locations[Math.floor(Math.random() * locations.length)];
        const activeStaff = staff.filter((s) => {
            const locs = JSON.parse(s.assignedLocationIds);
            return s.active && locs.includes(randomLocation.id);
        });

        if (activeStaff.length === 0) continue;

        const randomStaff = activeStaff[Math.floor(Math.random() * activeStaff.length)];
        const duration = [30, 60, 90, 120][Math.floor(Math.random() * 4)];
        const endTime = new Date(bookingDate.getTime() + duration * 60000);

        const statuses = [BookingStatus.CONFIRMED, BookingStatus.COMPLETED, BookingStatus.PENDING];
        const status = daysOffset < 0 ? BookingStatus.COMPLETED : statuses[Math.floor(Math.random() * statuses.length)];

        bookings.push({
            reference: `BK-${bookingDate.getFullYear()}${String(bookingDate.getMonth() + 1).padStart(2, '0')}${String(bookingDate.getDate()).padStart(2, '0')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
            locationId: randomLocation.id,
            staffId: randomStaff.id,
            customerName: ['James Smith', 'Michael Brown', 'David Wilson', 'John Taylor', 'Robert Anderson'][Math.floor(Math.random() * 5)],
            customerPhone: `+61 4${String(Math.floor(Math.random() * 90 + 10))} ${String(Math.floor(Math.random() * 900 + 100))} ${String(Math.floor(Math.random() * 900 + 100))}`,
            startTime: bookingDate,
            endTime,
            durationMinutes: duration,
            status,
            price: duration * (randomStaff.hourlyRate || 200) / 60,
            notes: i % 5 === 0 ? 'Regular customer - VIP treatment' : '',
            createdByUserId: owner.id,
        });
    }

    await prisma.booking.createMany({ data: bookings });
    console.log(`✅ Created ${bookings.length} sample bookings`);

    // Create sample calls (100 calls)
    const calls = [];
    for (let i = 0; i < 100; i++) {
        const daysOffset = Math.floor(Math.random() * 30) - 15;
        const callDate = new Date(now);
        callDate.setDate(callDate.getDate() + daysOffset);
        callDate.setHours(9 + Math.floor(Math.random() * 10));
        callDate.setMinutes(Math.floor(Math.random() * 60));

        const outcomes = [CallOutcome.BOOKING_CREATED, CallOutcome.INQUIRY, CallOutcome.TIME_WASTER, CallOutcome.NO_ANSWER];
        const outcome = outcomes[Math.floor(Math.random() * outcomes.length)];

        calls.push({
            locationId: locations[Math.floor(Math.random() * locations.length)].id,
            callerPhone: `+61 4${String(Math.floor(Math.random() * 90 + 10))} ${String(Math.floor(Math.random() * 900 + 100))} ${String(Math.floor(Math.random() * 900 + 100))}`,
            callTime: callDate,
            durationSeconds: Math.floor(Math.random() * 300) + 30,
            transcript: 'Sample transcript from call',
            aiSummary: outcome === CallOutcome.BOOKING_CREATED ? 'Customer inquired about availability and booked a session' : 'Customer asked about services and pricing',
            outcome,
            tags: JSON.stringify(outcome === CallOutcome.TIME_WASTER ? ['time-waster', 'no-intent'] : ['genuine', 'inquiry']),
            linkedBookingId: null, // TODO: Link to bookings after both are created
        });
    }

    await prisma.call.createMany({ data: calls });
    console.log(`✅ Created ${calls.length} sample calls`);

    console.log('\n🎉 Seed completed successfully!');
    console.log('\n📋 Login credentials:');
    console.log('   Email: owner@hqcrm.com');
    console.log('   Password: owner123');
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
