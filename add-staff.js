const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Adding staff to database...');

  // Get all locations
  const locations = await prisma.location.findMany();
  console.log(`Found ${locations.length} locations`);

  const cbd = locations.find(l => l.suburb === 'Sydney CBD');
  const kx = locations.find(l => l.suburb === 'Kings Cross');
  const bondi = locations.find(l => l.suburb === 'Bondi Junction');

  // Define staff
  const staffList = [
    { name: 'Sophie Anderson', locations: [cbd, kx], rate: 200 },
    { name: 'Emma Johnson', locations: [cbd, bondi], rate: 250 },
    { name: 'Mika Chen', locations: [kx], rate: 200 },
    { name: 'Ava Martinez', locations: [cbd, kx], rate: 220 },
    { name: 'Ruby Taylor', locations: [kx, bondi], rate: 200 },
    { name: 'Luna Davis', locations: [cbd], rate: 280 },
    { name: 'Bella Wilson', locations: [bondi], rate: 200 },
    { name: 'Aria Moore', locations: [kx], rate: 210 },
  ];

  for (const s of staffList) {
    // Get location IDs as JSON string
    const locationIds = s.locations.filter(l => l).map(l => l.id);

    // Create staff member
    const created = await prisma.staff.create({
      data: {
        name: s.name,
        phone: '+61 400 000 000',
        email: `${s.name.toLowerCase().replace(' ', '.')}@hqcrm.com`,
        hourlyRate: s.rate,
        active: true,
        notes: 'Available evenings and weekends',
        assignedLocationIds: JSON.stringify(locationIds),
      },
    });

    // Add availability Monday to Friday, 6pm-11pm
    for (const loc of s.locations) {
      if (!loc) continue;

      for (let day = 1; day <= 5; day++) {
        await prisma.availability.create({
          data: {
            staffId: created.id,
            locationId: loc.id,
            dayOfWeek: day,
            startTime: '18:00',
            endTime: '23:00',
          },
        });
      }

      // Add availability Saturday and Sunday, 2pm-11pm
      for (let day = 6; day <= 7; day++) {
        await prisma.availability.create({
          data: {
            staffId: created.id,
            locationId: loc.id,
            dayOfWeek: day,
            startTime: '14:00',
            endTime: '23:00',
          },
        });
      }
    }

    console.log(`✅ Added ${s.name} - $${s.rate}/hr`);
  }

  console.log('🎉 Done! All staff added with availability.');
}

main()
  .catch((error) => {
    console.error('Error:', error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
