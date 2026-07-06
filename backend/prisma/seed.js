require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const defaultContacts = [
  { fullName: 'Alice Johnson', phone: '+1-202-555-0101', email: 'alice.johnson@google.com', address: '1600 Amphitheatre Pkwy, Mountain View, CA', company: 'Google', notes: 'Senior Software Engineer', isFavorite: true },
  { fullName: 'Bob Smith', phone: '+1-425-555-0102', email: 'bob.smith@microsoft.com', address: 'One Microsoft Way, Redmond, WA', company: 'Microsoft', notes: 'Product Manager', isFavorite: false },
  { fullName: 'Carol White', phone: '+1-408-555-0103', email: 'carol.white@apple.com', address: 'One Apple Park Way, Cupertino, CA', company: 'Apple', notes: 'UX Designer', isFavorite: true },
  { fullName: 'David Brown', phone: '+1-206-555-0104', email: 'david.brown@amazon.com', address: '410 Terry Ave N, Seattle, WA', company: 'Amazon', notes: 'Cloud Architect', isFavorite: false },
  { fullName: 'Eva Martinez', phone: '+1-650-555-0105', email: 'eva.martinez@meta.com', address: '1 Hacker Way, Menlo Park, CA', company: 'Meta', notes: 'Data Scientist', isFavorite: true },
  { fullName: 'Frank Lee', phone: '+1-512-555-0106', email: 'frank.lee@tesla.com', address: '13101 Tesla Rd, Austin, TX', company: 'Tesla', notes: 'Electrical Engineer', isFavorite: false },
  { fullName: 'Grace Kim', phone: '+1-408-555-0107', email: 'grace.kim@netflix.com', address: '100 Winchester Cir, Los Gatos, CA', company: 'Netflix', notes: 'Content Strategist', isFavorite: true },
  { fullName: 'Henry Wilson', phone: '+1-737-555-0108', email: 'henry.wilson@twitter.com', address: '1355 Market St, San Francisco, CA', company: 'Twitter', notes: 'Backend Developer', isFavorite: false },
  { fullName: 'Isla Davis', phone: '+1-212-555-0109', email: 'isla.davis@ibm.com', address: '1 New Orchard Rd, Armonk, NY', company: 'IBM', notes: 'AI Researcher', isFavorite: false },
  { fullName: 'Jack Thompson', phone: '+1-408-555-0110', email: 'jack.thompson@oracle.com', address: '2300 Oracle Way, Austin, TX', company: 'Oracle', notes: 'Database Administrator', isFavorite: true },
  { fullName: 'Karen Anderson', phone: '+1-650-555-0111', email: 'karen.anderson@salesforce.com', address: '415 Mission St, San Francisco, CA', company: 'Salesforce', notes: 'CRM Specialist', isFavorite: false },
  { fullName: 'Liam Jackson', phone: '+1-206-555-0112', email: 'liam.jackson@adobe.com', address: '345 Park Ave, San Jose, CA', company: 'Adobe', notes: 'Creative Director', isFavorite: true },
  { fullName: 'Mia Harris', phone: '+1-512-555-0113', email: 'mia.harris@dell.com', address: 'One Dell Way, Round Rock, TX', company: 'Dell', notes: 'Systems Analyst', isFavorite: false },
  { fullName: 'Noah Clark', phone: '+1-408-555-0114', email: 'noah.clark@intel.com', address: '2200 Mission College Blvd, Santa Clara, CA', company: 'Intel', notes: 'Hardware Engineer', isFavorite: false },
  { fullName: 'Olivia Lewis', phone: '+1-650-555-0115', email: 'olivia.lewis@linkedin.com', address: '1000 W Maude Ave, Sunnyvale, CA', company: 'LinkedIn', notes: 'Recruiter', isFavorite: true },
  { fullName: 'Paul Walker', phone: '+1-212-555-0116', email: 'paul.walker@jpmorgan.com', address: '383 Madison Ave, New York, NY', company: 'JPMorgan', notes: 'Financial Analyst', isFavorite: false },
  { fullName: 'Quinn Robinson', phone: '+1-415-555-0117', email: 'quinn.robinson@uber.com', address: '1515 3rd St, San Francisco, CA', company: 'Uber', notes: 'Operations Manager', isFavorite: false },
  { fullName: 'Rachel Scott', phone: '+1-415-555-0118', email: 'rachel.scott@airbnb.com', address: '888 Brannan St, San Francisco, CA', company: 'Airbnb', notes: 'Growth Hacker', isFavorite: true },
  { fullName: 'Sam Turner', phone: '+1-650-555-0119', email: 'sam.turner@spotify.com', address: '4 World Trade Center, New York, NY', company: 'Spotify', notes: 'Music Curator', isFavorite: false },
  { fullName: 'Tina Young', phone: '+1-206-555-0120', email: 'tina.young@boeing.com', address: '100 N Riverside Plaza, Chicago, IL', company: 'Boeing', notes: 'Aerospace Engineer', isFavorite: true },
  // Extra company contacts for chart variety
  { fullName: 'Ethan Moore', phone: '+1-408-555-0121', email: 'ethan.moore@google.com', address: '1600 Amphitheatre Pkwy, Mountain View, CA', company: 'Google', notes: 'DevOps Engineer', isFavorite: false },
  { fullName: 'Sophia Taylor', phone: '+1-425-555-0122', email: 'sophia.taylor@microsoft.com', address: 'One Microsoft Way, Redmond, WA', company: 'Microsoft', notes: 'Azure Specialist', isFavorite: true },
  { fullName: 'Mason Hall', phone: '+1-408-555-0123', email: 'mason.hall@apple.com', address: 'One Apple Park Way, Cupertino, CA', company: 'Apple', notes: 'iOS Developer', isFavorite: false },
  { fullName: 'Emma Allen', phone: '+1-206-555-0124', email: 'emma.allen@amazon.com', address: '410 Terry Ave N, Seattle, WA', company: 'Amazon', notes: 'AWS Solutions Architect', isFavorite: true },
  { fullName: 'Lucas Wright', phone: '+1-650-555-0125', email: 'lucas.wright@meta.com', address: '1 Hacker Way, Menlo Park, CA', company: 'Meta', notes: 'VR Engineer', isFavorite: false },
  { fullName: 'Ava Green', phone: '+1-512-555-0126', email: 'ava.green@tesla.com', address: '13101 Tesla Rd, Austin, TX', company: 'Tesla', notes: 'Battery Researcher', isFavorite: false },
  { fullName: 'James Baker', phone: '+1-408-555-0127', email: 'james.baker@netflix.com', address: '100 Winchester Cir, Los Gatos, CA', company: 'Netflix', notes: 'Streaming Engineer', isFavorite: true },
  { fullName: 'Isabella Nelson', phone: '+1-212-555-0128', email: 'isabella.nelson@ibm.com', address: '1 New Orchard Rd, Armonk, NY', company: 'IBM', notes: 'Quantum Computing Researcher', isFavorite: false },
  { fullName: 'William Carter', phone: '+1-408-555-0129', email: 'william.carter@oracle.com', address: '2300 Oracle Way, Austin, TX', company: 'Oracle', notes: 'Cloud Engineer', isFavorite: false },
  { fullName: 'Charlotte Mitchell', phone: '+1-650-555-0130', email: 'charlotte.mitchell@salesforce.com', address: '415 Mission St, San Francisco, CA', company: 'Salesforce', notes: 'Salesforce Developer', isFavorite: true },
];

async function seed() {
  console.log('🌱 Seeding default data...');

  const hashedPassword = await bcrypt.hash('system123', 12);

  // Upsert system user
  let systemUser = await prisma.user.findUnique({ where: { email: 'system@contacthub.com' } });
  if (!systemUser) {
    systemUser = await prisma.user.create({
      data: { username: 'ContactHub', email: 'system@contacthub.com', password: hashedPassword, role: 'USER' },
    });
    console.log('✅ System user created');
  } else {
    console.log('ℹ️  System user already exists');
  }

  // Delete old system contacts and re-seed fresh
  await prisma.contact.deleteMany({ where: { userId: systemUser.id } });

  for (const contact of defaultContacts) {
    await prisma.contact.create({ data: { ...contact, userId: systemUser.id } });
  }

  console.log(`✅ ${defaultContacts.length} default contacts seeded`);
  console.log('🎉 Seeding complete!');
  await prisma.$disconnect();
}

seed().catch((e) => { console.error(e); prisma.$disconnect(); process.exit(1); });
