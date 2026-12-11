// Values shared by models and validators. The client keeps a matching copy in client/src/utils/constants.js.

export const EVENT_STATUS = ['draft', 'published', 'cancelled'];
export const EVENT_MODES = ['offline', 'online'];
export const EVENT_CATEGORIES = [
  'Conference',
  'Workshop',
  'Meetup',
  'Hackathon',
  'Webinar',
  'Cultural',
  'Sports',
  'Other',
];

export const FIELD_TYPES = ['text', 'textarea', 'email', 'phone', 'number', 'select', 'radio', 'checkbox', 'date'];
export const FIELD_TYPES_WITH_OPTIONS = ['select', 'radio', 'checkbox'];

// "System" fields are created for every event and cannot be removed,
// because we need a name and an email for every registration.
export const SYSTEM_FIELDS = ['name', 'email'];

export const TEMPLATES = ['classic', 'modern'];
export const FONTS = ['Inter', 'Poppins', 'Playfair Display', 'Merriweather', 'Space Grotesk', 'Lora'];

// Section type -> the keys each list item may have (null = section has only free text).
export const SECTION_ITEM_KEYS = {
  about: null,
  schedule: ['time', 'title', 'description'],
  speakers: ['name', 'role', 'photo', 'bio'],
  sponsors: ['name', 'logo', 'url'],
  venue: null,
  faqs: ['question', 'answer'],
  contact: null,
  gallery: null, // shows the event's images
};
export const SECTION_TYPES = Object.keys(SECTION_ITEM_KEYS);
