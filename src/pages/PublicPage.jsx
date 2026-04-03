import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { Image as ImageIcon } from 'lucide-react';
import * as api from '../lib/api';

const PublicPage = () => {
  const { slug } = useParams();
  const location = useLocation();
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [contactData, setContactData] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    loadPage();
  }, [slug]);

  const loadPage = async () => {
    try {
      setLoading(true);
      const data = await api.fetchPublicPage(slug);
      
      // Migration for multi-page
      if (!data.pages || data.pages.length === 0) {
        data.pages = [{
          id: 'home',
          title: 'Home',
          slug: '',
          sections: data.sections || []
        }];
      }
      
      setPage(data);
      api.trackView(data._id);
    } catch (err) {
      console.error('Failed to load page:', err);
    } finally {
      setLoading(false);
    }
  };

  // Find current sub-page
  const currentPath = location.pathname.replace(`/p/${slug}`, '').replace(/^\//, '').toLowerCase();
  const currentPage = page?.pages?.find(p => p.slug.toLowerCase() === currentPath) || page?.pages?.[0];

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.submitContact({ ...contactData, pageId: page._id });
      setSubmitted(true);
    } catch (err) {
      alert('Failed to send message');
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc' }}>
      <div className="btn" style={{ background: 'transparent', border: 'none' }}>Entering the vibe...</div>
    </div>
  );

  if (!page) return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', textAlign: 'center' }}>
      <h1 style={{ fontSize: '4rem', margin: 0 }}>404</h1>
      <p style={{ fontSize: '1.5rem', color: '#64748b' }}>This vibe doesn't exist yet.</p>
      <Link to="/" className="btn" style={{ marginTop: '2rem' }}>Create Your Own</Link>
    </div>
  );

  return (
    <div className="public-root" data-theme={page.theme} style={{ minHeight: '100vh', background: 'var(--bg-color)', color: 'var(--text-color)', scrollBehavior: 'smooth' }}>
      {/* Navigation Bar Rendering */}
      {page.navbar?.show && (
        <nav style={{ 
          padding: '1.5rem 2rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '1px solid rgba(0,0,0,0.05)',
          background: 'var(--bg-color)',
          color: 'var(--text-color)',
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{ fontWeight: 900, fontSize: '1.5rem', letterSpacing: '-0.02em' }}>{page.navbar.title}</div>
          <div style={{ display: 'flex', gap: '2rem' }}>
            {page.navbar.links?.map((link, idx) => {
              const isInternal = !link.href.startsWith('http') && !link.href.startsWith('mailto');
              const isAnchor = link.href.startsWith('#');
              
              if (isInternal && !isAnchor) {
                // Ensure the path Slug is correctly handled and passed to Link
                const pathSlug = link.href.replace(/^\//, '').toLowerCase();
                const fullPath = pathSlug === '' ? `/p/${slug}` : `/p/${slug}/${pathSlug}`;
                return (
                  <Link key={idx} to={fullPath} style={{ color: 'inherit', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem', transition: 'opacity 0.2s' }}>{link.label}</Link>
                );
              }
              
              if (isAnchor) {
                return (
                  <button 
                    key={idx} 
                    onClick={(e) => {
                      e.preventDefault();
                      const sectionId = link.href.slice(1);
                      const section = document.getElementById(sectionId);
                      if (section) section.scrollIntoView({ behavior: 'smooth' });
                    }}
                    style={{ color: 'inherit', background: 'transparent', border: 'none', cursor: 'pointer', padding: 0, fontWeight: 600, fontSize: '0.95rem', outline: 'none', transition: 'opacity 0.2s' }}
                  >
                    {link.label}
                  </button>
                );
              }

              return (
                <a key={idx} href={link.href} style={{ color: 'inherit', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem', transition: 'opacity 0.2s' }}>{link.label}</a>
              );
            })}
          </div>
        </nav>
      )}

      {(!currentPage || !currentPage.sections || currentPage.sections.length === 0) ? (
        <div style={{ padding: '15rem 2rem', textAlign: 'center', opacity: 0.5 }}>
          <Layout size={64} style={{ marginBottom: '1rem' }} />
          <h2 style={{ fontSize: '2rem' }}>This page is under construction.</h2>
          <Link to={`/p/${slug}`} style={{ color: 'inherit', fontWeight: 700 }}>Back to Home</Link>
        </div>
      ) : (
        currentPage.sections.map((section) => (
          <section 
            key={section.id} 
            id={section.content.anchor || section.id}
            className={section.type === 'hero' ? 'hero-gradient' : ''}
            style={{ 
              padding: section.type === 'hero' ? '12rem 2rem' : '10rem 2rem', 
              borderBottom: '1px solid rgba(0,0,0,0.05)',
              position: 'relative',
              overflow: 'hidden',
              background: section.content.backgroundColor || 'var(--bg-color)',
              color: section.content.textColor || 'var(--text-color)'
            }}
          >
            <div className="container" style={{ 
              display: 'flex', 
              flexDirection: (section.type === 'hero' || section.type === 'gallery') && section.content.imageUrl ? 'row' : 'column',
              alignItems: 'center',
              gap: '5rem',
              textAlign: (section.type === 'hero' || (section.type === 'gallery' && section.content.imageUrl)) ? 'left' : 'center'
            }}>
              <div style={{ flex: 1, width: '100%' }}>
                <h1 style={{ fontSize: section.type === 'hero' ? '6rem' : '4rem', fontWeight: 900, marginBottom: '2.5rem', letterSpacing: '-0.04em', lineHeight: 1, color: 'inherit', whiteSpace: 'pre-wrap' }}>
                  {section.content.title?.replace(/\\n/g, '\n')}
                </h1>
                <p style={{ 
                  fontSize: '1.75rem', 
                  opacity: 0.8, 
                  maxWidth: (section.type === 'hero' || section.type === 'gallery') && section.content.imageUrl ? '100%' : '900px', 
                  margin: (section.type === 'hero' || section.type === 'gallery') && section.content.imageUrl ? '0' : '0 auto',
                  lineHeight: 1.6,
                  color: 'inherit',
                  whiteSpace: 'pre-wrap'
                }}>
                  {section.content.subtitle?.replace(/\\n/g, '\n')}
                </p>
                
                {section.type === 'hero' && (
                  <div style={{ marginTop: '4rem', display: 'flex', gap: '2rem', justifyContent: section.content.imageUrl ? 'flex-start' : 'center' }}>
                    {(section.content.primaryButtonText !== undefined ? section.content.primaryButtonText : 'Get Started') && (
                      <button className="btn" style={{ fontSize: '1.2rem', padding: '1.2rem 3rem', background: section.content.textColor || 'var(--text-color)', color: section.content.backgroundColor || 'var(--bg-color)', border: 'none' }}>
                        {section.content.primaryButtonText !== undefined ? section.content.primaryButtonText : 'Get Started'}
                      </button>
                    )}
                    {(section.content.secondaryButtonText !== undefined ? section.content.secondaryButtonText : 'Learn More') && (
                      <button className="btn" style={{ fontSize: '1.2rem', padding: '1.2rem 3rem', background: 'transparent', color: 'inherit', border: `2px solid ${section.content.textColor || 'var(--text-color)'}` }}>
                        {section.content.secondaryButtonText !== undefined ? section.content.secondaryButtonText : 'Learn More'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {(section.type === 'hero' || section.type === 'gallery') && section.content.imageUrl ? (
                <div style={{ flex: 1, width: '100%', position: 'relative', zIndex: 1 }}>
                  <img 
                    src={section.content.imageUrl} 
                    alt={section.content.title} 
                    style={{ 
                      width: '100%', 
                      borderRadius: '2.5rem', 
                      boxShadow: '0 60px 120px -30px rgba(0,0,0,0.4)',
                      objectFit: 'cover',
                      maxHeight: '700px',
                      display: 'block'
                    }} 
                  />
                </div>
              ) : section.type === 'gallery' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', width: '100%', marginTop: '4rem' }}>
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} style={{ aspectRatio: '1.5/1', background: 'rgba(0,0,0,0.05)', borderRadius: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ImageIcon size={64} style={{ opacity: 0.1 }} />
                    </div>
                  ))}
                </div>
              ) : null}

              {section.type === 'features' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', width: '100%', marginTop: '5rem' }}>
                  {[1, 2, 3].map(i => (
                    <div key={i} className="card" style={{ textAlign: 'left', background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(0,0,0,0.1)' }}>
                      <div style={{ width: '50px', height: '50px', background: section.content.textColor || 'var(--accent-color)', borderRadius: 'var(--btn-radius)', marginBottom: '1.5rem', opacity: 0.2 }}></div>
                      <h3 style={{ fontSize: '1.75rem', marginBottom: '1rem', color: 'inherit' }}>Premium Choice {i}</h3>
                      <p style={{ fontSize: '1.1rem', opacity: 0.7, color: 'inherit' }}>Experience the power of high-end design vibes with VibeKit Studio's curated aesthetics.</p>
                    </div>
                  ))}
                </div>
              )}

              {section.type === 'contact' && (
                <div className="glass-card" style={{ maxWidth: '700px', margin: '4rem auto', textAlign: 'left', width: '100%', background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(0,0,0,0.1)' }}>
                  {submitted ? (
                    <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                      <h3 style={{ fontSize: '2.5rem', color: 'var(--accent-color)', marginBottom: '1rem' }}>Successfully Sent!</h3>
                      <p style={{ fontSize: '1.2rem', opacity: 0.8 }}>We've received your vibe and will get back to you soon.</p>
                      <button className="btn" style={{ marginTop: '2rem' }} onClick={() => setSubmitted(false)}>Send Another</button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.9rem', color: 'inherit' }}>Full Name</label>
                          <input 
                            required
                            type="text" 
                            value={contactData.name}
                            onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
                            style={{ width: '100%', padding: '1rem', borderRadius: 'var(--btn-radius)', border: '1px solid currentColor', background: 'transparent', color: 'inherit', opacity: 0.8 }} 
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.9rem', color: 'inherit' }}>Email Address</label>
                          <input 
                            required
                            type="email" 
                            value={contactData.email}
                            onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                            style={{ width: '100%', padding: '1rem', borderRadius: 'var(--btn-radius)', border: '1px solid currentColor', background: 'transparent', color: 'inherit', opacity: 0.8 }} 
                          />
                        </div>
                      </div>
                      <div style={{ marginBottom: '2.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.9rem', color: 'inherit' }}>Vibe Message</label>
                        <textarea 
                          required
                          rows="6"
                          value={contactData.message}
                          onChange={(e) => setContactData({ ...contactData, message: e.target.value })}
                          style={{ width: '100%', padding: '1rem', borderRadius: 'var(--btn-radius)', border: '1px solid currentColor', background: 'transparent', color: 'inherit', resize: 'none', opacity: 0.8 }} 
                        ></textarea>
                      </div>
                      <button type="submit" className="btn" style={{ width: '100%', fontSize: '1.2rem', padding: '1.2rem', background: section.content.textColor || 'var(--text-color)', color: section.content.backgroundColor || 'var(--bg-color)', border: 'none' }}>Send Message</button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </section>
        ))
      )}
      <footer style={{ padding: '6rem 2rem', textAlign: 'center', opacity: 0.5, borderTop: '1px solid rgba(0,0,0,0.05)' }}>
        <p style={{ fontSize: '1.1rem' }}>Built with 🖤 using <Link to="/" style={{ color: 'inherit', fontWeight: 800 }}>VibeKit Studio</Link></p>
      </footer>
    </div>
  );
};

export default PublicPage;
