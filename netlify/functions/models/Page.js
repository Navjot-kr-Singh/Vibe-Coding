import mongoose from 'mongoose';

const SectionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  content: {
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    textColor: { type: String, default: '' }, // Custom color override
    backgroundColor: { type: String, default: '' }, // Custom color override
    anchor: { type: String, default: '' }, // Anchor for navigation (e.g. #features)
    items: [{ title: String, description: String, imageUrl: String }],
    images: [{ url: String, alt: String }]
  }
});

const SubPageSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  slug: { type: String, required: true },
  sections: [SectionSchema]
});

const PageSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  title: { type: String, required: true, default: 'Untitled Page' },
  slug: { type: String, required: true, unique: true, index: true },
  theme: { type: String, default: 'default' },
  isPublished: { type: Boolean, default: false },
  navbar: {
    show: { type: Boolean, default: false },
    title: { type: String, default: 'VibeKit' },
    links: [{ label: String, href: String }]
  },
  pages: [SubPageSchema], // Multi-page support
  sections: [SectionSchema], // Legacy single-page support
  viewCount: { type: Number, default: 0 },
}, {
  timestamps: true
});

export default mongoose.models.Page || mongoose.model('Page', PageSchema);
