import connectDB from './lib/db.js';
import mongoose from 'mongoose';

const ContactSchema = new mongoose.Schema({
  pageId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Contact = mongoose.models.Contact || mongoose.model('Contact', ContactSchema);

export const handler = async (event, context) => {
  await connectDB();
  
  const { httpMethod, body } = event;

  if (httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const data = JSON.parse(body);
    const newContact = new Contact({ 
      pageId: data.pageId,
      name: data.name,
      email: data.email,
      message: data.message
    });
    await newContact.save();
    return { statusCode: 201, body: JSON.stringify({ message: 'Message sent successfully!' }) };
  } catch (error) {
    console.error('Error in contact function:', error);
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
