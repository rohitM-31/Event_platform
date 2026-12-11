// Starting content for a new event, so an organizer gets a working page and form immediately.

export function defaultFormFields() {
  return [
    { label: 'Full Name', type: 'text', required: true, system: 'name', placeholder: 'Your full name' },
    { label: 'Email', type: 'email', required: true, system: 'email', placeholder: 'you@example.com' },
    { label: 'Phone', type: 'phone', required: true, placeholder: '+91 98765 43210' },
  ];
}

export function defaultTicketCategories() {
  return [{ name: 'General', description: 'General admission', quantity: 100 }];
}

export function defaultLanding({ title, description }) {
  return {
    template: 'classic',
    heading: title,
    subheading: '',
    highlights: [],
    theme: { primaryColor: '#4f46e5', backgroundColor: '#ffffff', textColor: '#1f2937', fontFamily: 'Inter' },
    sections: [
      { type: 'about', title: 'About the Event', text: description || '' },
      { type: 'schedule', title: 'Event Schedule', items: [] },
      { type: 'speakers', title: 'Speakers & Guests', items: [] },
      { type: 'sponsors', title: 'Sponsors', items: [] },
      { type: 'venue', title: 'Venue Details', text: '' },
      { type: 'faqs', title: 'FAQs', items: [] },
      { type: 'contact', title: 'Contact Information', text: '' },
    ],
  };
}
