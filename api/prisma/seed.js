// Club Events - MIS 457 Week 6
// Sample data for every teammate: npx prisma db seed
// You can run it again: it does not make the same rows two times.

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  // Week 9: the sample users can log in with this password (saved as a bcrypt hash)
  const passwordHash = await bcrypt.hash("events2026", 10);

  // upsert: create the user, or only set the password if the email is already there
  const hamza = await prisma.user.upsert({
    where: { email: "hamza@example.com" },
    update: { passwordHash },
    create: { name: "Hamza Talha Koşak", email: "hamza@example.com", passwordHash }
  });
  const enes = await prisma.user.upsert({
    where: { email: "enes@example.com" },
    update: { passwordHash },
    create: { name: "Enes Kaan Duran", email: "enes@example.com", passwordHash }
  });
  const bedirhan = await prisma.user.upsert({
    where: { email: "bedirhan@example.com" },
    update: { passwordHash },
    create: { name: "Bedirhan Bayır", email: "bedirhan@example.com", passwordHash }
  });

  // add the events only when the table is empty
  const count = await prisma.event.count();
  if (count === 0) {
    await prisma.event.createMany({
      data: [
        { title: "Robotics Workshop", club: "Robotics Club", date: new Date("2026-12-02"), time: "14:00", place: "Engineering Building, Lab B-104", description: "Build a small robot with the Robotics Club. You do not need any experience.", organizerId: hamza.id },
        { title: "CV Writing Workshop", club: "Career Club", date: new Date("2026-12-04"), time: "12:30", place: "Library, Seminar Room", description: "The Career Club will help you write a better CV. Bring your own CV if you have one.", organizerId: enes.id },
        { title: "Photography Walk", club: "Photography Club", date: new Date("2026-12-06"), time: "10:00", place: "Meeting point: Ulus Square", description: "Take photos of old Ankara with the Photography Club. A phone camera is enough.", organizerId: bedirhan.id },
        { title: "Hackathon Info Session", club: "Software Club", date: new Date("2026-12-08"), time: "18:00", place: "Computer Lab 2", description: "The Software Club explains the rules of this year's hackathon. You can find a team here.", organizerId: hamza.id },
        { title: "Board Game Night", club: "Board Game Club", date: new Date("2026-12-10"), time: "19:00", place: "Student Center Cafe", description: "Play board games with other students. Tea is free and beginners are welcome.", organizerId: enes.id },
        { title: "Winter Concert", club: "Music Club", date: new Date("2026-12-17"), time: "19:00", place: "Campus Concert Hall", description: "The Music Club and the university choir give a concert before the winter break.", organizerId: bedirhan.id }
      ]
    });
  }

  // one sample registration: Enes joins the first event
  const first = await prisma.event.findFirst({ orderBy: { id: "asc" } });
  await prisma.registration.upsert({
    where: { userId_eventId: { userId: enes.id, eventId: first.id } },
    update: {},
    create: { userId: enes.id, eventId: first.id, seats: 1 }
  });

  console.log("Seed is done.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
