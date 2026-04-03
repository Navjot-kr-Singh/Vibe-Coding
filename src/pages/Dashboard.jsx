import React, { useState, useEffect } from 'react';
import { UserButton, useUser } from '@clerk/clerk-react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Eye, Edit2, Copy, Trash2, Layout } from 'lucide-react';
import * as api from '../lib/api';

const Dashboard = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadPages();
    }
  }, [user]);

  const loadPages = async () => {
    try {
      setLoading(true);
      const data = await api.fetchPages(user.id);
      setPages(data);
    } catch (err) {
      console.error('Failed to load pages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const slug = `vibe-${Date.now().toString().slice(-6)}`;
      const newPage = await api.createPage(user.id, {
        title: 'My New Vibe',
        slug,
        theme: 'default',
        sections: [
          { id: '1', type: 'hero', content: { title: 'Welcome Home', subtitle: 'This is where your story begins. Customize this vibe in the editor.' } }
        ]
      });
      navigate(`/editor/${newPage._id}`);
    } catch (err) {
      alert('Failed to create page');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await api.duplicatePage(id, user.id);
      loadPages();
    } catch (err) {
      alert('Failed to duplicate page');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this vibe forever? This action cannot be undone.')) {
      try {
        await api.deletePage(id, user.id);
        setPages(pages.filter(p => p._id !== id));
      } catch (err) {
        alert('Failed to delete page');
      }
    }
  };

  return (
    <div className="dashboard" style={{ minHeight: '100vh', background: '#fcfcfc', color: '#0f172a' }}>
      <header style={{ background: '#fff', borderBottom: '1px solid #f1f5f9', padding: '1.25rem 0', position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: '#0f172a', padding: '0.4rem', borderRadius: '0.6rem' }}>
              <Layout size={24} color="#fff" />
            </div>
            <h2 style={{ margin: 0, fontWeight: 900, letterSpacing: '-0.03em' }}>VibeKit Studio</h2>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b' }}>Creator</div>
              <div style={{ fontWeight: 800 }}>{user?.firstName || 'User'}</div>
            </div>
            <div style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: '1.5rem' }}>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: '4rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4rem' }}>
          <div>
            <h1 style={{ fontSize: '3rem', fontWeight: 900, letterSpacing: '-0.04em', marginBottom: '0.5rem' }}>Your Vibes</h1>
            <p style={{ color: '#64748b', fontSize: '1.2rem' }}>You have {pages.length} active mini-sites</p>
          </div>
          <button className="btn" onClick={handleCreate} style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            padding: '1.2rem 2.5rem', 
            fontSize: '1.1rem',
            background: '#0f172a',
            color: '#fff',
            border: 'none',
            boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.3)'
          }}>
            <Plus size={24} /> Create New Vibe
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '10rem 0' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 600, color: '#94a3b8' }}>Syncing your digital vibes...</div>
          </div>
        ) : pages.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '8rem 2rem', 
            background: '#fff', 
            borderRadius: '2rem', 
            border: '2px dashed #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
            <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: '50%', marginBottom: '2rem' }}>
              <Layout size={64} color="#cbd5e1" />
            </div>
            <h3 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>No vibes detected</h3>
            <p style={{ color: '#64748b', fontSize: '1.1rem', maxWidth: '400px', marginBottom: '3rem' }}>The world is waiting for your aesthetic touch. Start by creating your first mini-site.</p>
            <button className="btn" onClick={handleCreate}>Initialize Studio</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '3rem' }}>
            {pages.map(page => (
              <div key={page._id} className="card" style={{ 
                background: '#fff', 
                display: 'flex', 
                flexDirection: 'column', 
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                padding: '2.5rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <div style={{ 
                    fontSize: '0.7rem', 
                    fontWeight: 800, 
                    textTransform: 'uppercase', 
                    letterSpacing: '0.1em',
                    padding: '0.4rem 1rem', 
                    borderRadius: '2rem', 
                    background: page.isPublished ? '#dcfce7' : '#f1f5f9', 
                    color: page.isPublished ? '#166534' : '#64748b' 
                  }}>
                    {page.isPublished ? 'Live on Netlify' : 'Workspace Draft'}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                    Theme: <span style={{ color: '#0f172a', fontWeight: 700 }}>{page.theme}</span>
                  </div>
                </div>
                
                <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.75rem', fontWeight: 900, letterSpacing: '-0.02em' }}>{page.title}</h3>
                
                <div style={{ marginBottom: '3rem' }}>
                  <div style={{ 
                    fontSize: '0.95rem', 
                    color: '#64748b', 
                    background: '#f8fafc',
                    padding: '0.75rem 1rem',
                    borderRadius: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    border: '1px solid #f1f5f9'
                  }}>
                    <code style={{ flex: 1, color: '#3b82f6' }}>/p/{page.slug}</code>
                  </div>
                  <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>
                    <span>{page.viewCount || 0} Digital Views</span>
                    <span>Modified {new Date(page.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                  <Link to={`/editor/${page._id}`} className="btn" style={{ flex: 1, padding: '1rem', background: '#0f172a', color: '#fff', border: 'none' }}>
                    <Edit2 size={18} /> Edit
                  </Link>
                  {page.isPublished ? (
                    <a href={`/p/${page.slug}`} target="_blank" rel="noopener noreferrer" className="btn" style={{ flex: 1, padding: '1rem', background: '#f8fafc', color: '#0f172a' }}>
                      <Eye size={18} /> View
                    </a>
                  ) : (
                    <button className="btn" onClick={() => handleDuplicate(page._id)} style={{ flex: 1, padding: '1rem', background: '#f8fafc', color: '#0f172a' }}>
                      <Copy size={18} /> Copy
                    </button>
                  )}
                  <button className="btn" onClick={() => handleDelete(page._id)} style={{ width: '60px', padding: '1rem', background: '#fef2f2', color: '#ef4444', border: 'none' }}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
