import connectDB from './lib/db.js';
import Page from './models/Page.js';

export const handler = async (event, context) => {
  await connectDB();
  
  const { path, httpMethod, headers, body, queryStringParameters } = event;
  
  // Extract userId from clerk session if possible, or from body for now
  // In a real app, we'd use Clerk JWT verification
  let userId = headers['x-clerk-user-id']; 

  try {
    switch (httpMethod) {
      case 'GET':
        if (queryStringParameters?.id) {
          const page = await Page.findOne({ _id: queryStringParameters.id, userId });
          return { statusCode: 200, body: JSON.stringify(page) };
        } else {
          const pages = await Page.find({ userId }).sort({ updatedAt: -1 });
          return { statusCode: 200, body: JSON.stringify(pages) };
        }

      case 'POST':
        const data = JSON.parse(body);
        if (data.action === 'duplicate') {
          const original = await Page.findById(data.id);
          const duplicate = new Page({
            ...original.toObject(),
            _id: undefined,
            title: `${original.title} (Copy)`,
            slug: `${original.slug}-copy-${Date.now()}`,
            isPublished: false,
            viewCount: 0,
            createdAt: Date.now(),
            updatedAt: Date.now()
          });
          await duplicate.save();
          return { statusCode: 201, body: JSON.stringify(duplicate) };
        } else {
          // Check if slug exists
          const existing = await Page.findOne({ slug: data.slug });
          if (existing) {
            return { statusCode: 400, body: JSON.stringify({ error: 'Slug already taken' }) };
          }
          const newPage = new Page({ 
            userId, 
            title: data.title || 'Untitled Page',
            slug: data.slug || `page-${Date.now()}`,
            sections: data.sections || [],
            theme: data.theme || 'default'
          });
          await newPage.save();
          return { statusCode: 201, body: JSON.stringify(newPage) };
        }

      case 'PUT':
        const updateData = JSON.parse(body || '{}');
        const id = queryStringParameters?.id;
        // If slug is being updated, check uniqueness
        if (updateData.slug) {
          const slugExists = await Page.findOne({ slug: updateData.slug, _id: { $ne: id } });
          if (slugExists) {
            return { statusCode: 400, body: JSON.stringify({ error: 'Slug already taken' }) };
          }
        }
        const updatedPage = await Page.findOneAndUpdate(
          { _id: id, userId },
          { ...updateData, updatedAt: Date.now() },
          { new: true }
        );
        if (!updatedPage) {
          return { statusCode: 404, body: JSON.stringify({ error: 'Page not found' }) };
        }
        return { statusCode: 200, body: JSON.stringify(updatedPage) };

      case 'DELETE':
        await Page.findOneAndDelete({ _id: queryStringParameters?.id, userId });
        return { statusCode: 204, body: '' };

      default:
        return { statusCode: 405, body: 'Method Not Allowed' };
    }
  } catch (error) {
    console.error('Error in pages function:', error);
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
