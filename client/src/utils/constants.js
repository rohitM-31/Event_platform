// Mirrors server/src/utils/constants.js

export const EVENT_CATEGORIES = ['Conference', 'Workshop', 'Meetup', 'Hackathon', 'Webinar', 'Cultural', 'Sports', 'Other'];

export const FIELD_TYPES = [
  { value: 'text', label: 'Short text' },
  { value: 'textarea', label: 'Long text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'select', label: 'Dropdown' },
  { value: 'radio', label: 'Radio buttons' },
  { value: 'checkbox', label: 'Checkboxes' },
  { value: 'date', label: 'Date' },
];
export const FIELD_TYPES_WITH_OPTIONS = ['select', 'radio', 'checkbox'];

// Ready-made fields for the form builder's "quick add" buttons.
export const FIELD_PRESETS = [
  { label: 'Phone', type: 'phone', required: true },
  { label: 'College / University', type: 'text', required: true },
  { label: 'Course / Branch', type: 'text' },
  { label: 'Year of Study', type: 'select', options: ['1st year', '2nd year', '3rd year', '4th year', 'Graduate'] },
  { label: 'Company', type: 'text' },
  { label: 'Designation', type: 'text' },
  { label: 'Age', type: 'number', min: 1, max: 120 },
  { label: 'Gender', type: 'radio', options: ['Female', 'Male', 'Other', 'Prefer not to say'] },
  { label: 'Address', type: 'textarea' },
];

export const TEMPLATES = [
  { value: 'classic', label: 'Classic', description: 'Centered hero over the banner' },
  { value: 'modern', label: 'Modern', description: 'Split hero with card sections' },
];
export const FONTS = ['Inter', 'Poppins', 'Playfair Display', 'Merriweather', 'Space Grotesk', 'Lora'];

/*
 * Landing page section types.
 * text:  label of the free-text box (null = no text box)
 * items: fields of each list item (null = no list)
 */
export const SECTION_TYPES = {
  about: { label: 'About the Event', text: 'Description', items: null },
  schedule: {
    label: 'Event Schedule',
    itemLabel: 'session',
    items: [
      { key: 'time', label: 'Time', placeholder: '10:00 AM' },
      { key: 'title', label: 'Title' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  speakers: {
    label: 'Speakers / Guests',
    itemLabel: 'speaker',
    items: [
      { key: 'name', label: 'Name' },
      { key: 'role', label: 'Role / Company' },
      { key: 'photo', label: 'Photo', type: 'image' },
      { key: 'bio', label: 'Short bio', type: 'textarea' },
    ],
  },
  sponsors: {
    label: 'Sponsors',
    itemLabel: 'sponsor',
    items: [
      { key: 'name', label: 'Name' },
      { key: 'logo', label: 'Logo', type: 'image' },
      { key: 'url', label: 'Website', placeholder: 'https://' },
    ],
  },
  venue: { label: 'Venue Details', text: 'Directions, parking, etc. (the address comes from event details)', items: null },
  faqs: {
    label: 'FAQs',
    itemLabel: 'question',
    items: [
      { key: 'question', label: 'Question' },
      { key: 'answer', label: 'Answer', type: 'textarea' },
    ],
  },
  contact: { label: 'Contact Information', text: 'Extra contact note (email & phone come from event details)', items: null },
  gallery: { label: 'Gallery', text: null, items: null, usesEventImages: true },
};
