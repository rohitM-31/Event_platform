/**
 * Creates the admin account, a demo organization and a published demo event with registrations.
 * Run with: npm run seed   (safe to re-run: it replaces only the demo data)
 */
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { config } from './config/env.js';
import { Admin } from './models/Admin.js';
import { Event } from './models/Event.js';
import { Organization } from './models/Organization.js';
import { Registration } from './models/Registration.js';
import { defaultFormFields } from './utils/eventDefaults.js';

const DEMO_ORG = { email: 'demo@techclub.dev', password: 'Demo@12345' };

async function seed() {
  await connectDB(config.mongoUri);

  // Admin
  let admin = await Admin.findOne({ email: config.admin.email });
  if (!admin) admin = new Admin({ email: config.admin.email });
  admin.password = config.admin.password;
  await admin.save();

  // Demo organization (remove old demo data first)
  const oldOrg = await Organization.findOne({ email: DEMO_ORG.email });
  if (oldOrg) {
    await Registration.deleteMany({ organization: oldOrg._id });
    await Event.deleteMany({ organization: oldOrg._id });
    await oldOrg.deleteOne();
  }
  const org = await Organization.create({
    name: 'Campus Tech Club',
    email: DEMO_ORG.email,
    phone: '+91 98765 43210',
    password: DEMO_ORG.password,
    description: 'A student-run community that organizes hackathons, workshops and tech talks.',
  });

  const nextYear = new Date().getFullYear() + 1;
  const formFields = [
    ...defaultFormFields(),
    { label: 'College / University', type: 'text', required: true, placeholder: 'Your college' },
    { label: 'Year of Study', type: 'select', required: false, options: ['1st year', '2nd year', '3rd year', '4th year', 'Graduate'] },
    { label: 'Gender', type: 'radio', required: false, options: ['Female', 'Male', 'Other', 'Prefer not to say'] },
    { label: 'Interested Tracks', type: 'checkbox', required: false, options: ['AI / ML', 'Web', 'Cloud', 'Security'] },
  ];

  const event = await Event.create({
    organization: org._id,
    title: `TechFest ${nextYear}`,
    slug: `techfest-${nextYear}`,
    description: 'A full day of talks, hands-on workshops and a mini hackathon for students and young developers.',
    category: 'Conference',
    date: `${nextYear}-02-20`,
    startTime: '09:30',
    endTime: '18:00',
    mode: 'offline',
    venue: 'Main Auditorium, City Engineering College, Hyderabad',
    organizerName: 'Campus Tech Club',
    organizerDetails: 'Student developer community since 2019.',
    contactEmail: 'hello@techclub.dev',
    contactPhone: '+91 98765 43210',
    status: 'published',
    maxRegistrations: 300,
    ticketCategories: [
      { name: 'General', description: 'Access to all talks', quantity: 150 },
      { name: 'Student Pass', description: 'Valid college ID required', quantity: 120 },
      { name: 'VIP', description: 'Front-row seats + speaker dinner', quantity: 30 },
    ],
    formFields,
    landing: {
      template: 'classic',
      heading: `TechFest ${nextYear}`,
      subheading: 'Learn, build and connect with the developer community.',
      highlights: ['20+ speakers', 'Hands-on workshops', 'Mini hackathon with prizes', 'Free lunch & swag'],
      theme: { primaryColor: '#4f46e5', backgroundColor: '#ffffff', textColor: '#1f2937', fontFamily: 'Poppins' },
      sections: [
        { type: 'about', title: 'About the Event', text: 'TechFest brings together students, engineers and founders for a day of learning. Expect deep-dive talks, practical workshops and plenty of time to meet people.' },
        {
          type: 'schedule',
          title: 'Event Schedule',
          items: [
            { time: '09:30', title: 'Registration & breakfast', description: 'Collect your badge at the front desk.' },
            { time: '10:30', title: 'Keynote: The next decade of software', description: '' },
            { time: '13:00', title: 'Lunch & networking', description: '' },
            { time: '14:00', title: 'Workshops', description: 'Pick one of four tracks.' },
            { time: '17:00', title: 'Hackathon demos & prizes', description: '' },
          ],
        },
        {
          type: 'speakers',
          title: 'Speakers & Guests',
          items: [
            { name: 'Ananya Rao', role: 'Staff Engineer, CloudCo', photo: '', bio: 'Builds distributed systems.' },
            { name: 'Vikram Shah', role: 'Founder, DevStart', photo: '', bio: 'Helps students launch startups.' },
          ],
        },
        { type: 'sponsors', title: 'Sponsors', items: [{ name: 'CloudCo', logo: '', url: 'https://example.com' }] },
        { type: 'venue', title: 'Venue Details', text: 'Parking is available at Gate 2. The auditorium is on the ground floor.' },
        {
          type: 'faqs',
          title: 'FAQs',
          items: [
            { question: 'Is the event free?', answer: 'Yes, all tickets are free.' },
            { question: 'Do I need a laptop?', answer: 'Only for the workshops and hackathon.' },
          ],
        },
        { type: 'contact', title: 'Contact Information', text: 'Questions? Reach out any time.' },
      ],
    },
  });

  // A few sample registrations
  const samples = [
    ['Priya Sharma', 'priya@example.com', '+91 90000 00001', 0],
    ['Rahul Verma', 'rahul@example.com', '+91 90000 00002', 1],
    ['Sneha Iyer', 'sneha@example.com', '+91 90000 00003', 1],
    ['Arjun Mehta', 'arjun@example.com', '+91 90000 00004', 2],
  ];
  const [nameField, emailField, phoneField, collegeField] = event.formFields;
  for (const [index, [name, email, phone, catIndex]] of samples.entries()) {
    const category = event.ticketCategories[catIndex];
    const createdAt = new Date(Date.now() - (samples.length - index) * 24 * 60 * 60 * 1000);
    await Registration.create({
      registrationId: `REG-DEMO${String(index + 1).padStart(6, '0')}`,
      event: event._id,
      organization: org._id,
      ticketCategory: { id: category._id, name: category.name },
      name,
      email,
      phone,
      answers: [
        { fieldId: String(nameField._id), label: nameField.label, type: 'text', value: name },
        { fieldId: String(emailField._id), label: emailField.label, type: 'email', value: email },
        { fieldId: String(phoneField._id), label: phoneField.label, type: 'phone', value: phone },
        { fieldId: String(collegeField._id), label: collegeField.label, type: 'text', value: 'City Engineering College' },
      ],
      createdAt,
    });
    category.sold += 1;
    event.registeredCount += 1;
  }
  await event.save();

  console.log('\nSeed complete:');
  console.log(`  Organization login: ${DEMO_ORG.email} / ${DEMO_ORG.password}`);
  console.log(`  Admin login:        ${config.admin.email} / ${config.admin.password}`);
  console.log(`  Public page:        ${config.clientUrl}/event/${event.slug}\n`);
}

seed()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
