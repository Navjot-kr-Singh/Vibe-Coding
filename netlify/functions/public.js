import connectDB from './lib/db.js';
import Page from './models/Page.js';

export const handler = async (event, context) => {
  await connectDB();
  
  const { path, httpMethod } = event;
  const slug = path.split('/').pop();

  try {
    if (httpMethod === 'GET') {
      const page = await Page.findOne({ slug, isPublished: true });
      if (!page) {
        return { statusCode: 404, body: 'Not Found' };
      }
      return { statusCode: 200, body: JSON.stringify(page) };
    }

    if (httpMethod === 'POST' && path.includes('/view')) {
      const pageId = path.split('/')[path.split('/').length - 2];
      await Page.findByIdAndUpdate(pageId, { $inc: { viewCount: 1 } });
      return { statusCode: 200, body: JSON.stringify({ message: 'View Increment Successfully' }) };
    }

    return { statusCode: 405, body: 'Method Not Allowed' };

  } catch (error) {
    console.error('Error in public function:', error);
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
