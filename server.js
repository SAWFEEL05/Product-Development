import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────────────
// FIX #1: Increased limit from '10mb' to '50mb' so base64 images don't get
//         silently truncated / rejected (a 5 MB image becomes ~6.7 MB base64)
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ─── MongoDB ──────────────────────────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ─── MODELS ───────────────────────────────────────────────────────────────────

// FIX #2: Inquiry schema used "company" but the frontend sends "companyName".
//         Added companyName field and kept company as an alias so old data
//         still works.
const inquirySchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true },
  phone:       { type: String },
  companyName: { type: String },          // ← was "company"; frontend sends "companyName"
  company:     { type: String },          // keep for backward-compat
  country:     { type: String, required: true },
  jobTitle:    { type: String },
  message:     { type: String, required: true },
  status:      { type: String, default: 'New' },
  createdAt:   { type: Date, default: Date.now }
});
const Inquiry = mongoose.model('Inquiry', inquirySchema);

// Blog model
const blogSchema = new mongoose.Schema({
  img:       { type: String },            // base64 or URL
  title:     { type: String, required: true },
  excerpt:   { type: String, required: true },
  content:   { type: String, required: true },
  tag:       { type: String, required: true },
  author:    { type: String, required: true },
  readTime:  { type: String, default: '5 min' },
  published: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
const Blog = mongoose.model('Blog', blogSchema);

// Project model
const projectSchema = new mongoose.Schema({
  img:         { type: String, default: '' }, // real image (base64 or URL)
  emoji:       { type: String, default: '🚀' }, // fallback when no image
  title:       { type: String, required: true },
  description: { type: String, required: true },
  category:    { type: String, required: true },
  tech:        [String],
  featured:    { type: Boolean, default: false },
  active:      { type: Boolean, default: true },
  createdAt:   { type: Date, default: Date.now }
});
const Project = mongoose.model('Project', projectSchema);

// Service model
const serviceSchema = new mongoose.Schema({
  img:         { type: String, default: '' }, // real image (base64 or URL)
  icon:        { type: String, default: '⚡' }, // fallback emoji when no image
  title:       { type: String, required: true },
  description: { type: String, required: true },
  features:    [String],
  color:       { type: String, default: '#1DB954' },
  active:      { type: Boolean, default: true },
  order:       { type: Number, default: 0 },
  createdAt:   { type: Date, default: Date.now }
});
const Service = mongoose.model('Service', serviceSchema);

// FIX #3: Gallery schema — img was optional but never explicitly typed as
//         allowing large strings. No change needed in schema itself, but
//         we must make sure the route doesn't strip it (see route fixes below).
const gallerySchema = new mongoose.Schema({
  img:       { type: String, default: '' },  // real image (base64 or URL)
  emoji:     { type: String, default: '🖼️' }, // fallback for old entries
  title:     { type: String, required: true },
  category:  { type: String, required: true },
  description: { type: String, default: '' },
  bg:        { type: String, default: '#1e3a5f' },
  active:    { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
const Gallery = mongoose.model('Gallery', gallerySchema);

// Testimonial model
const testimonialSchema = new mongoose.Schema({
  avatar:    { type: String, default: '' },     // initials or base64 image
  name:      { type: String, required: true },
  role:      { type: String, required: true },
  text:      { type: String, required: true },
  rating:    { type: Number, default: 5 },
  color:     { type: String, default: '#1DB954' },
  active:    { type: Boolean, default: true },
  pending:   { type: Boolean, default: false }, // true = submitted by public, awaiting approval
  createdAt: { type: Date, default: Date.now }
});
const Testimonial = mongoose.model('Testimonial', testimonialSchema);

// Event model (Upcoming Events)
const eventSchema = new mongoose.Schema({
  img:         { type: String, default: '' },     // optional cover image (base64/URL)
  emoji:       { type: String, default: '📅' },    // fallback icon if no image
  title:       { type: String, required: true },
  date:        { type: String, required: true },  // YYYY-MM-DD
  time:        { type: String, default: '' },
  location:    { type: String, default: '' },
  type:        { type: String, default: 'Webinar' }, // Webinar | Conference | Workshop | Roundtable
  description: { type: String, default: '' },
  spotsLeft:   { type: Number, default: null },
  featured:    { type: Boolean, default: false },
  active:      { type: Boolean, default: true },
  createdAt:   { type: Date, default: Date.now }
});
const Event = mongoose.model('Event', eventSchema);

// ─── PUBLIC ROUTES (frontend) ─────────────────────────────────────────────────

app.get('/api/blogs', async (req, res) => {
  try {
    const blogs = await Blog.find({ published: true }).sort({ createdAt: -1 });
    res.json({ success: true, data: blogs });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.find({ active: true }).sort({ createdAt: -1 });
    res.json({ success: true, data: projects });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.get('/api/services', async (req, res) => {
  try {
    const services = await Service.find({ active: true }).sort({ order: 1 });
    res.json({ success: true, data: services });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.get('/api/gallery', async (req, res) => {
  try {
    const items = await Gallery.find({ active: true }).sort({ createdAt: -1 });

// Public: upcoming events (only active + sorted by soonest date)
app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find({ active: true }).sort({ date: 1 });
    res.json({ success: true, data: events });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
    res.json({ success: true, data: items });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.get('/api/testimonials', async (req, res) => {
  try {
    const testimonials = await Testimonial.find({ active: true, pending: false }).sort({ createdAt: -1 });
    res.json({ success: true, data: testimonials });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Public: submit a review (goes into pending queue)
app.post('/api/testimonials/submit', async (req, res) => {
  try {
    const { name, role, text, rating } = req.body;
    if (!name || !text) return res.status(400).json({ success: false, message: 'Name and review text are required.' });
    // Generate initials avatar from name
    const initials = name.trim().split(' ').slice(0,2).map(w => w[0]?.toUpperCase() || '').join('');
    const colors = ['#1DB954','#3b82f6','#8b5cf6','#f59e0b','#10b981','#ef4444','#ec4899'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const testimonial = new Testimonial({
      name: name.trim(),
      role: role?.trim() || 'Customer',
      text: text.trim(),
      rating: Math.min(5, Math.max(1, parseInt(rating) || 5)),
      avatar: initials,
      color,
      active: false,  // not visible until approved
      pending: true,  // admin sees it in pending queue
    });
    await testimonial.save();
    res.json({ success: true, message: 'Thank you! Your review has been submitted for approval.' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

// ─── CONTACT / INQUIRY ────────────────────────────────────────────────────────

app.post('/api/contact', async (req, res) => {
  try {
    // FIX #4: Accept both "company" and "companyName" from the request body
    const payload = {
      ...req.body,
      companyName: req.body.companyName || req.body.company || '',
    };
    const inquiry = new Inquiry(payload);
    await inquiry.save();
    res.json({ success: true, data: inquiry, message: 'Inquiry submitted' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────

app.get('/api/admin/dashboard', async (req, res) => {
  try {
    const [inquiries, services, projects, blogs, gallery, testimonials, pendingTestimonials, events] =
      await Promise.all([
        Inquiry.countDocuments(),
        Service.countDocuments({ active: true }),
        Project.countDocuments(),
        Blog.countDocuments({ published: true }),
        Gallery.countDocuments({ active: true }),
        Testimonial.countDocuments({ active: true, pending: false }),
        Testimonial.countDocuments({ pending: true }),
        Event.countDocuments({ active: true }),
      ]);
    const recent = await Inquiry.find().sort({ createdAt: -1 }).limit(5);
    res.json({ success: true, data: { inquiries, services, projects, blogs, gallery, testimonials, pendingTestimonials, events, recent } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ─── INQUIRIES ADMIN ──────────────────────────────────────────────────────────

app.get('/api/admin/inquiries', async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    res.json({ success: true, data: inquiries });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.put('/api/admin/inquiries/:id', async (req, res) => {
  try {
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id, { status: req.body.status }, { new: true }
    );
    res.json({ success: true, data: inquiry, message: 'Status updated' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

app.delete('/api/admin/inquiries/:id', async (req, res) => {
  try {
    await Inquiry.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ─── PROJECTS ADMIN ───────────────────────────────────────────────────────────

app.get('/api/admin/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json({ success: true, data: projects });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.post('/api/admin/projects', async (req, res) => {
  try {
    const { img, emoji, title, description, category, tech, featured, active } = req.body;
    const project = new Project({ img, emoji, title, description, category, tech, featured, active });
    await project.save();
    res.json({ success: true, data: project, message: 'Project created' });
  } catch (e) {
    console.error('Project POST error:', e.message);
    res.status(400).json({ success: false, message: e.message });
  }
});

app.put('/api/admin/projects/:id', async (req, res) => {
  try {
    const { img, emoji, title, description, category, tech, featured, active } = req.body;
    const updatePayload = { emoji, title, description, category, tech, featured, active };
    // Only update img if a real image value was sent (non-empty string)
    // This prevents an empty "" from wiping out a previously saved image
    if (img && img.trim() !== "") updatePayload.img = img;
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { new: true }
    );
    if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
    res.json({ success: true, data: project, message: 'Project updated' });
  } catch (e) {
    console.error('Project PUT error:', e.message);
    res.status(400).json({ success: false, message: e.message });
  }
});

app.delete('/api/admin/projects/:id', async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Project deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ─── SERVICES ADMIN ───────────────────────────────────────────────────────────

app.get('/api/admin/services', async (req, res) => {
  try {
    const services = await Service.find().sort({ order: 1 });
    res.json({ success: true, data: services });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.post('/api/admin/services', async (req, res) => {
  try {
    const { img, icon, title, description, features, color, active, order } = req.body;
    const service = new Service({ img, icon, title, description, features, color, active, order });
    await service.save();
    res.json({ success: true, data: service, message: 'Service created' });
  } catch (e) {
    console.error('Service POST error:', e.message);
    res.status(400).json({ success: false, message: e.message });
  }
});

app.put('/api/admin/services/:id', async (req, res) => {
  try {
    const { img, icon, title, description, features, color, active, order } = req.body;
    const updatePayload = { icon, title, description, features, color, active, order };
    // Only update img if a real image value was sent (non-empty string)
    if (img && img.trim() !== "") updatePayload.img = img;
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { new: true }
    );
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, data: service, message: 'Service updated' });
  } catch (e) {
    console.error('Service PUT error:', e.message);
    res.status(400).json({ success: false, message: e.message });
  }
});

app.delete('/api/admin/services/:id', async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Service deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ─── GALLERY ADMIN ────────────────────────────────────────────────────────────
// FIX #5: All gallery routes now explicitly handle the "img" field so it is
//         never accidentally dropped when saving to MongoDB.

app.get('/api/admin/gallery', async (req, res) => {
  try {
    const items = await Gallery.find().sort({ createdAt: -1 });
    res.json({ success: true, data: items });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.post('/api/admin/gallery', async (req, res) => {
  try {
    // Destructure explicitly so nothing is silently dropped
    const { img, emoji, title, category, description, bg, active } = req.body;
    const item = new Gallery({ img, emoji, title, category, description, bg, active });
    await item.save();
    res.json({ success: true, data: item, message: 'Gallery item created' });
  } catch (e) {
    console.error('Gallery POST error:', e.message);
    res.status(400).json({ success: false, message: e.message });
  }
});

app.put('/api/admin/gallery/:id', async (req, res) => {
  try {
    const { img, emoji, title, category, description, bg, active } = req.body;
    const updatePayload = { emoji, title, category, description, bg, active };
    // Only update img if a real image value was sent (non-empty string)
    if (img && img.trim() !== "") updatePayload.img = img;
    const item = await Gallery.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { new: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Gallery item not found' });
    res.json({ success: true, data: item, message: 'Gallery item updated' });
  } catch (e) {
    console.error('Gallery PUT error:', e.message);
    res.status(400).json({ success: false, message: e.message });
  }
});

app.delete('/api/admin/gallery/:id', async (req, res) => {
  try {
    await Gallery.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Gallery item deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ─── EVENTS ADMIN ─────────────────────────────────────────────────────────────

app.get('/api/admin/events', async (req, res) => {
  try {
    const items = await Event.find().sort({ date: 1 });
    res.json({ success: true, data: items });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.post('/api/admin/events', async (req, res) => {
  try {
    const { img, emoji, title, date, time, location, type, description, spotsLeft, featured, active } = req.body;
    const item = new Event({
      img, emoji, title, date, time, location, type, description,
      spotsLeft: spotsLeft === '' || spotsLeft === undefined ? null : Number(spotsLeft),
      featured: !!featured,
      active: active === undefined ? true : active,
    });
    await item.save();
    res.json({ success: true, data: item, message: 'Event created' });
  } catch (e) {
    console.error('Event POST error:', e.message);
    res.status(400).json({ success: false, message: e.message });
  }
});

app.put('/api/admin/events/:id', async (req, res) => {
  try {
    const { img, emoji, title, date, time, location, type, description, spotsLeft, featured, active } = req.body;
    const updatePayload = {
      emoji, title, date, time, location, type, description,
      spotsLeft: spotsLeft === '' || spotsLeft === undefined ? null : Number(spotsLeft),
      featured: !!featured,
      active,
    };
    // Only update img if a real image value was sent (non-empty string)
    if (img && img.trim() !== "") updatePayload.img = img;
    const item = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: updatePayload },
      { new: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: item, message: 'Event updated' });
  } catch (e) {
    console.error('Event PUT error:', e.message);
    res.status(400).json({ success: false, message: e.message });
  }
});

app.delete('/api/admin/events/:id', async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Event deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ─── TESTIMONIALS ADMIN ───────────────────────────────────────────────────────

app.get('/api/admin/testimonials', async (req, res) => {
  try {
    const testimonials = await Testimonial.find().sort({ pending: -1, createdAt: -1 });
    res.json({ success: true, data: testimonials });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Approve a pending testimonial
app.put('/api/admin/testimonials/:id/approve', async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(
      req.params.id, { active: true, pending: false }, { new: true }
    );
    if (!testimonial) return res.status(404).json({ success: false, message: 'Testimonial not found' });
    res.json({ success: true, data: testimonial, message: 'Testimonial approved' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

app.post('/api/admin/testimonials', async (req, res) => {
  try {
    const testimonial = new Testimonial(req.body);
    await testimonial.save();
    res.json({ success: true, data: testimonial, message: 'Testimonial created' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

app.put('/api/admin/testimonials/:id', async (req, res) => {
  try {
    const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!testimonial) return res.status(404).json({ success: false, message: 'Testimonial not found' });
    res.json({ success: true, data: testimonial, message: 'Testimonial updated' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

app.delete('/api/admin/testimonials/:id', async (req, res) => {
  try {
    await Testimonial.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Testimonial deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ─── BLOGS ADMIN ──────────────────────────────────────────────────────────────

app.get('/api/admin/blogs', async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json({ success: true, data: blogs });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.post('/api/admin/blogs', async (req, res) => {
  try {
    const blog = new Blog(req.body);
    await blog.save();
    res.json({ success: true, data: blog, message: 'Blog created' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

app.put('/api/admin/blogs/:id', async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.json({ success: true, data: blog, message: 'Blog updated' });
  } catch (e) { res.status(400).json({ success: false, message: e.message }); }
});

app.delete('/api/admin/blogs/:id', async (req, res) => {
  try {
    await Blog.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Blog deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ─── START ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});