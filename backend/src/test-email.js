import { sendApplicationNotification } from './services/emailService.js';

const fakeApplication = {
  firstName: 'Alex',
  lastName: 'Student',
  email: 'alex@example.com',
  phoneNumber: '', // Leaving blank to test our fallback
  yearGroup: 'Year 13',
  eligibilityBackground: 'Free School Meals, first-generation applicant',
  notes: 'Testing the email service from Node.',
};

try {
  const result = await sendApplicationNotification(fakeApplication);
  console.log('Success! Resend returned:', result);
} catch (err) {
  console.error('Failed:', err.message);
}