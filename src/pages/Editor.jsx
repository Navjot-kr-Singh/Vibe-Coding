import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { 
  Save, Eye, Smartphone, Tablet, Monitor, ArrowLeft, 
  Plus, GripVertical, Trash2, CheckCircle, Globe, Layout,
  Type, Image as ImageIcon, List, Mail
} from 'lucide-react';
import * as api from '../lib/api';

const Editor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [view, setView] = useState('desktop');
  const [page, setPage] = useState(null);
  const [currentPageId, setCurrentPageId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    if (user && id) {
      loadPage();
    }
  }, [user, id]);

  const loadPage = async () => {
    try {
      setLoading(true);
      const data = await api.fetchPage(id, user.id);
      
      // Migration & Initialization for multi-page
      if (!data.pages || data.pages.length === 0) {
        const homePage = {
          id: 'home-' + Date.now(),
          title: 'Home',
          slug: '',
          sections: data.sections || []
        };
        data.pages = [homePage];
      }
      
      setPage(data);
      setCurrentPageId(data.pages[0].id);
    } catch (err) {
      console.error('Failed to load page:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentPage = page?.pages?.find(p => p.id === currentPageId) || (page?.pages?.[0]);

  const updatePageData = (newData) => {
    setPage(newData);
  };

  const handleSave = async () => {
    if (!page) return;
    try {
      setSaving(true);
      await api.updatePage(id, user.id, page);
      setLastSaved(new Date());
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const addPage = () => {
    const newId = 'page-' + Date.now();
    const newPage = {
      id: newId,
      title: 'New Page',
      slug: 'new-page-' + Math.floor(Math.random() * 1000),
      sections: []
    };
    setPage({ ...page, pages: [...page.pages, newPage] });
    setCurrentPageId(newId);
  };

  const removePage = (pageId) => {
    if (page.pages.length <= 1) return alert("You must have at least one page.");
    const newPages = page.pages.filter(p => p.id !== pageId);
    setPage({ ...page, pages: newPages });
    if (currentPageId === pageId) setCurrentPageId(newPages[0].id);
  };

  const addSection = (type) => {
    const newSection = {
      id: Date.now().toString(),
      type,
      content: { 
        title: type === 'hero' ? 'New Hero Section' : 
               type === 'features' ? 'Our Features' : 
               type === 'gallery' ? 'Our Gallery' : 'Get in Touch',
        subtitle: type === 'contact' ? 'We would love to hear from you.' : 'This is a description of your section.',
        ...(type === 'hero' ? { primaryButtonText: 'Get Started', secondaryButtonText: 'Learn More' } : {})
      }
    };
    
    setPage({
      ...page,
      pages: page.pages.map(p => 
        p.id === currentPageId ? { ...p, sections: [...p.sections, newSection] } : p
      )
    });
  };

  const updateSection = (sectionId, field, value) => {
    setPage({
      ...page,
      pages: page.pages.map(p => 
        p.id === currentPageId ? { 
          ...p, 
          sections: p.sections.map(s => 
            s.id === sectionId ? { ...s, content: { ...s.content, [field]: value } } : s
          )
        } : p
      )
    });
  };

  const removeSection = (sectionId) => {
    setPage({
      ...page,
      pages: page.pages.map(p => 
        p.id === currentPageId ? { ...p, sections: p.sections.filter(s => s.id !== sectionId) } : p
      )
    });
  };

  const togglePublish = async () => {
    const updatedPage = { ...page, isPublished: !page.isPublished };
    setPage(updatedPage);
    
    // Auto-save immediately so they don't have to hit "Save" separately
    try {
      setSaving(true);
      await api.updatePage(id, user.id, updatedPage);
      setLastSaved(new Date());
    } catch (err) {
      console.error('Save failed on publish toggle:', err);
      // Revert if it fails
      setPage({ ...page, isPublished: page.isPublished });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc' }}><div className="btn" style={{ background: 'transparent', border: 'none' }}>Loading Vibe...</div></div>;
  if (!page) return <div>Page not found</div>;

  const viewWidth = {
    mobile: '420px',
    tablet: '768px',
    desktop: '100%'
  };

  return (
    <div className="editor-root" style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#f1f5f9', overflow: 'hidden' }}>
      {/* Top Bar */}
      <header style={{ 
        height: '64px', 
        background: '#fff', 
        borderBottom: '1px solid #e2e8f0', 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0 1.5rem', 
        justifyContent: 'space-between',
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn" onClick={() => navigate('/dashboard')} style={{ padding: '0.4rem', background: '#f1f5f9', color: '#475569', border: 'none' }}>
            <ArrowLeft size={18} />
          </button>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <input 
              value={page.title} 
              onChange={(e) => setPage({ ...page, title: e.target.value })}
              style={{ border: 'none', fontWeight: 800, fontSize: '0.95rem', outline: 'none', background: 'transparent', width: '200px' }}
              placeholder="Page Title"
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.7rem', color: '#94a3b8' }}>
              <span>/p/</span>
              <input 
                value={page.slug} 
                onChange={(e) => setPage({ ...page, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                style={{ border: 'none', fontSize: 'inherit', color: 'inherit', outline: 'none', background: 'transparent', width: '150px', borderBottom: '1px dashed #cbd5e1' }}
                placeholder="my-vibe"
              />
            </div>
          </div>
        </div>

        {/* Device Toggles */}
        <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '0.75rem', padding: '0.25rem' }}>
          <button onClick={() => setView('mobile')} style={{ padding: '0.5rem 0.75rem', border: 'none', background: view === 'mobile' ? '#fff' : 'transparent', borderRadius: '0.5rem', color: view === 'mobile' ? '#1e293b' : '#94a3b8', cursor: 'pointer', transition: 'all 0.2s' }}><Smartphone size={18} /></button>
          <button onClick={() => setView('tablet')} style={{ padding: '0.5rem 0.75rem', border: 'none', background: view === 'tablet' ? '#fff' : 'transparent', borderRadius: '0.5rem', color: view === 'tablet' ? '#1e293b' : '#94a3b8', cursor: 'pointer', transition: 'all 0.2s' }}><Tablet size={18} /></button>
          <button onClick={() => setView('desktop')} style={{ padding: '0.5rem 0.75rem', border: 'none', background: view === 'desktop' ? '#fff' : 'transparent', borderRadius: '0.5rem', color: view === 'desktop' ? '#1e293b' : '#94a3b8', cursor: 'pointer', transition: 'all 0.2s' }}><Monitor size={18} /></button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8', fontSize: '0.8rem' }}>
            {saving ? <span>Saving...</span> : lastSaved ? <><CheckCircle size={14} color="#10b981" /> <span>Saved</span></> : null}
          </div>
          <button className="btn" onClick={() => handleSave()} disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
            <Save size={18} /> Save
          </button>
          <button className="btn" onClick={togglePublish} style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            padding: '0.5rem 1rem',
            background: page.isPublished ? '#10b981' : '#f1f5f9',
            color: page.isPublished ? '#fff' : '#475569',
            border: page.isPublished ? 'none' : '1px solid #e2e8f0'
          }}>
            <Globe size={18} /> {page.isPublished ? 'Published' : 'Publish'}
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 64px)' }}>
        {/* Left Sidebar: Settings & Sections */}
        <aside style={{ 
          width: '380px', 
          background: '#fff', 
          borderRight: '1px solid #e2e8f0', 
          display: 'flex', 
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden'
        }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
            {/* Page Management */}
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.05em', margin: 0 }}>Project Pages</h3>
                <button 
                  onClick={addPage}
                  className="btn" 
                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                >
                  <Plus size={14} /> Add Page
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {page.pages?.map(p => (
                  <div key={p.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <button 
                      onClick={() => setCurrentPageId(p.id)}
                      style={{ 
                        flex: 1, 
                        padding: '0.6rem', 
                        textAlign: 'left', 
                        border: '1px solid #e2e8f0', 
                        borderRadius: '0.5rem',
                        background: currentPageId === p.id ? '#f1f5f9' : 'transparent',
                        fontWeight: currentPageId === p.id ? 700 : 400,
                        cursor: 'pointer',
                        fontSize: '0.85rem'
                      }}
                    >
                      {p.title} {p.slug === '' ? '(Home)' : `(/${p.slug})`}
                    </button>
                    {page.pages.length > 1 && (
                      <button 
                        onClick={() => removePage(p.id)}
                        style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', padding: '0.2rem' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {currentPage && (
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#f8fafc', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                  <label style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginBottom: '0.2rem' }}>Page Name & Path</label>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <input 
                      value={currentPage.title} 
                      onChange={(e) => {
                        const newPages = page.pages.map(p => p.id === currentPageId ? { ...p, title: e.target.value } : p);
                        setPage({ ...page, pages: newPages });
                      }}
                      placeholder="e.g. About Us"
                      style={{ flex: 1, padding: '0.4rem', border: '1px solid #e2e8f0', borderRadius: '0.3rem', fontSize: '0.8rem' }}
                    />
                    <input 
                      value={currentPage.slug} 
                      onChange={(e) => {
                        const newPages = page.pages.map(p => p.id === currentPageId ? { ...p, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') } : p);
                        setPage({ ...page, pages: newPages });
                      }}
                      placeholder="about"
                      disabled={page.pages[0].id === currentPageId}
                      style={{ width: '80px', padding: '0.4rem', border: '1px solid #e2e8f0', borderRadius: '0.3rem', fontSize: '0.8rem' }}
                    />
                  </div>
                  {page.pages[0].id === currentPageId && (
                    <p style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '0.4rem' }}>First page is always the homepage (root).</p>
                  )}
                </div>
              )}
            </div>

            {/* Theme Selector */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.05em', marginBottom: '1rem' }}>Vibe Theme</h3>
              <select 
                className="btn" 
                style={{ width: '100%', padding: '0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', color: '#0f172a', fontWeight: 700 }}
                value={page.theme}
                onChange={(e) => setPage({ ...page, theme: e.target.value })}
              >
              <option value="default">Minimal / Editorial</option>
              <option value="neo-brutal">Neo-Brutal</option>
              <option value="dark-neon">Dark Neon</option>
              <option value="pastel-soft">Pastel Soft</option>
            </select>
          </div>

          {/* Navbar Settings */}
          <div style={{ marginBottom: '2rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.05em', margin: 0 }}>Navigation Bar</h3>
              <input 
                type="checkbox" 
                checked={page.navbar?.show || false} 
                onChange={(e) => setPage({ ...page, navbar: { ...(page.navbar || {}), show: e.target.checked } })}
                style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
              />
            </div>
            {page.navbar?.show && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <input 
                  placeholder="Nav Title" 
                  value={page.navbar.title || ''} 
                  onChange={(e) => setPage({ ...page, navbar: { ...page.navbar, title: e.target.value } })}
                  style={{ padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '0.4rem', fontSize: '0.85rem' }}
                />
                <button 
                  className="btn" 
                  style={{ fontSize: '0.75rem', padding: '0.4rem' }}
                  onClick={() => {
                    const links = [...(page.navbar.links || []), { label: 'New Link', href: '#' }];
                    setPage({ ...page, navbar: { ...page.navbar, links } });
                  }}
                >
                  <Plus size={14} /> Add Link
                </button>
                {page.navbar.links?.map((link, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', padding: '0.75rem', background: '#fff', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <input 
                        placeholder="Label (e.g. About)" 
                        value={link.label} 
                        onChange={(e) => {
                          const links = [...page.navbar.links];
                          links[idx].label = e.target.value;
                          setPage({ ...page, navbar: { ...page.navbar, links } });
                        }}
                        style={{ flex: 1, padding: '0.4rem', border: '1px solid #f1f5f9', borderRadius: '0.3rem', fontSize: '0.75rem' }}
                      />
                      <button 
                        onClick={() => {
                          const links = page.navbar.links.filter((_, i) => i !== idx);
                          setPage({ ...page, navbar: { ...page.navbar, links } });
                        }}
                        style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}
                      ><Trash2 size={14} /></button>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Link:</span>
                      <input 
                        list="nav-link-suggestions"
                        placeholder="#features or contact or https://..." 
                        value={link.href} 
                        onChange={(e) => {
                          const links = [...page.navbar.links];
                          links[idx].href = e.target.value;
                          setPage({ ...page, navbar: { ...page.navbar, links } });
                        }}
                        style={{ flex: 1, padding: '0.4rem', border: '1px solid #f1f5f9', borderRadius: '0.3rem', fontSize: '0.75rem' }}
                      />
                      <datalist id="nav-link-suggestions">
                        <optgroup label="Pages">
                          {page.pages.map(p => (
                            <option key={p.id} value={p.slug || '/'}>{p.title} (Page)</option>
                          ))}
                        </optgroup>
                        <optgroup label="Sections">
                          {currentPage?.sections?.map(s => (
                            <option key={s.id} value={`#${s.content.anchor || s.id}`}>{s.content.title} (Anchor)</option>
                          ))}
                        </optgroup>
                      </datalist>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.05em', margin: 0 }}>Sections</h3>
              <div style={{ display: 'flex', gap: '0.25rem' }}>
                <button onClick={() => addSection('hero')} title="Add Hero" style={{ p: '0.3rem', border: 'none', background: '#f1f5f9', cursor: 'pointer', borderRadius: '0.25rem' }}><Type size={14} /></button>
                <button onClick={() => addSection('features')} title="Add Features" style={{ p: '0.3rem', border: 'none', background: '#f1f5f9', cursor: 'pointer', borderRadius: '0.25rem' }}><List size={14} /></button>
                <button onClick={() => addSection('gallery')} title="Add Gallery" style={{ p: '0.3rem', border: 'none', background: '#f1f5f9', cursor: 'pointer', borderRadius: '0.25rem' }}><ImageIcon size={14} /></button>
                <button onClick={() => addSection('contact')} title="Add Contact" style={{ p: '0.3rem', border: 'none', background: '#f1f5f9', cursor: 'pointer', borderRadius: '0.25rem' }}><Mail size={14} /></button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {currentPage?.sections?.map((section) => (
                <div key={section.id} className="card" style={{ padding: '1rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <GripVertical size={16} color="#cbd5e0" />
                    <span style={{ fontWeight: 700, textTransform: 'capitalize', fontSize: '0.9rem', flex: 1 }}>{section.type}</span>
                    <button onClick={() => removeSection(section.id)} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <input 
                      placeholder="Title" 
                      value={section.content.title} 
                      onChange={(e) => updateSection(section.id, 'title', e.target.value)}
                      style={{ padding: '0.4rem', border: '1px solid #f1f5f9', borderRadius: '0.3rem', fontSize: '0.85rem' }}
                    />
                    <textarea 
                      placeholder="Subtitle" 
                      value={section.content.subtitle} 
                      onChange={(e) => updateSection(section.id, 'subtitle', e.target.value)}
                      style={{ padding: '0.4rem', border: '1px solid #f1f5f9', borderRadius: '0.3rem', fontSize: '0.85rem', resize: 'vertical' }}
                    />
                    {section.type === 'hero' && (
                      <>
                        <input 
                          placeholder="Primary Button (Leave empty to hide)" 
                          value={section.content.primaryButtonText !== undefined ? section.content.primaryButtonText : 'Get Started'} 
                          onChange={(e) => updateSection(section.id, 'primaryButtonText', e.target.value)}
                          style={{ padding: '0.4rem', border: '1px solid #f1f5f9', borderRadius: '0.3rem', fontSize: '0.85rem' }}
                        />
                        <input 
                          placeholder="Secondary Button (Leave empty to hide)" 
                          value={section.content.secondaryButtonText !== undefined ? section.content.secondaryButtonText : 'Learn More'} 
                          onChange={(e) => updateSection(section.id, 'secondaryButtonText', e.target.value)}
                          style={{ padding: '0.4rem', border: '1px solid #f1f5f9', borderRadius: '0.3rem', fontSize: '0.85rem' }}
                        />
                      </>
                    )}
                    {(section.type === 'hero' || section.type === 'gallery') && (
                      <input 
                        placeholder="Image URL" 
                        value={section.content.imageUrl || ''} 
                        onChange={(e) => updateSection(section.id, 'imageUrl', e.target.value)}
                        style={{ padding: '0.4rem', border: '1px solid #f1f5f9', borderRadius: '0.3rem', fontSize: '0.85rem' }}
                      />
                    )}
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', background: '#f8fafc', padding: '0.4rem', borderRadius: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>#</div>
                      <input 
                        placeholder="Anchor ID (e.g. about)" 
                        value={section.content.anchor || ''} 
                        onChange={(e) => updateSection(section.id, 'anchor', e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                        style={{ flex: 1, padding: '0.4rem', border: '1px solid #f1f5f9', borderRadius: '0.3rem', fontSize: '0.85rem' }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginBottom: '0.2rem' }}>Text</label>
                        <input 
                          type="color" 
                          value={section.content.textColor || '#000000'} 
                          onChange={(e) => updateSection(section.id, 'textColor', e.target.value)}
                          style={{ width: '100%', height: '1.5rem', padding: 0, border: 'none', background: 'transparent' }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginBottom: '0.2rem' }}>Background</label>
                        <input 
                          type="color" 
                          value={section.content.backgroundColor || '#ffffff'} 
                          onChange={(e) => updateSection(section.id, 'backgroundColor', e.target.value)}
                          style={{ width: '100%', height: '1.5rem', padding: 0, border: 'none', background: 'transparent' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

        {/* Main Preview Area */}
        <main style={{ flex: 1, background: '#cbd5e0', overflowY: 'auto', padding: '5rem 2rem' }}>
          <div 
            style={{ 
              width: viewWidth[view], 
              margin: '0 auto', // Center the site instead of flex
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)', 
              background: '#fff', 
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              minHeight: '100%',
              borderRadius: view !== 'desktop' ? '2rem' : '0',
              overflow: 'hidden'
            }}
            data-theme={page.theme}
          >
            {/* Navigation Bar Rendering */}
            {page.navbar?.show && (
              <nav style={{ 
                padding: '1.5rem 2rem', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                borderBottom: '1px solid rgba(0,0,0,0.05)',
                background: 'var(--bg-color)',
                color: 'var(--text-color)'
              }}>
                <div style={{ fontWeight: 900, fontSize: '1.25rem' }}>{page.navbar.title}</div>
                <div style={{ display: 'flex', gap: '1.5rem' }}>
                  {page.navbar.links?.map((link, idx) => {
                    const isInternal = !link.href.startsWith('http') && !link.href.startsWith('mailto');
                    const isAnchor = link.href.startsWith('#');

                    if (isInternal && !isAnchor) {
                      const linkSlug = link.href.replace(/^\//, '');
                      // find matching page. If link is empty, go to home (first page)
                      const targetPage = page.pages.find(p => p.slug === linkSlug || (p.slug === '' && linkSlug === '')) || page.pages[0];
                      
                      return (
                        <button 
                          key={idx} 
                          onClick={(e) => {
                            e.preventDefault();
                            if (targetPage) setCurrentPageId(targetPage.id);
                          }}
                          style={{ color: 'inherit', background: 'transparent', border: 'none', cursor: 'pointer', padding: 0, fontWeight: 600, fontSize: '0.9rem', outline: 'none' }}
                        >
                          {link.label}
                        </button>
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
                          style={{ color: 'inherit', background: 'transparent', border: 'none', cursor: 'pointer', padding: 0, fontWeight: 600, fontSize: '0.9rem', outline: 'none' }}
                        >
                          {link.label}
                        </button>
                      );
                    }

                    return (
                      <a 
                        key={idx} 
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.preventDefault()} 
                        style={{ color: 'inherit', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}
                      >
                        {link.label}
                      </a>
                    );
                  })}
                </div>
              </nav>
            )}

            {page.pages?.length === 0 || !currentPage?.sections?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '400px', opacity: 0.3 }}>
                <Layout size={64} />
                <p>Add sections to start building "{currentPage?.title}".</p>
              </div>
            ) : (
              currentPage.sections.map((section) => (
                <section 
                  key={section.id} 
                  id={section.content.anchor || section.id}
                  className={section.type === 'hero' ? 'hero-gradient' : ''}
                  style={{ 
                    padding: section.type === 'hero' ? '10rem 2rem' : '8rem 2rem', 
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
                    gap: '4rem',
                    textAlign: (section.type === 'hero' || (section.type === 'gallery' && section.content.imageUrl)) ? 'left' : 'center'
                  }}>
                    <div style={{ flex: 1, width: '100%' }}>
                      <h1 style={{ fontSize: section.type === 'hero' ? '5rem' : '3.5rem', fontWeight: 900, marginBottom: '2rem', letterSpacing: '-0.04em', lineHeight: 1, color: 'inherit', whiteSpace: 'pre-wrap' }}>
                        {section.content.title?.replace(/\\n/g, '\n')}
                      </h1>
                      <p style={{ 
                        fontSize: '1.5rem', 
                        opacity: 0.8, 
                        maxWidth: (section.type === 'hero' || section.type === 'gallery') && section.content.imageUrl ? '100%' : '800px', 
                        margin: (section.type === 'hero' || section.type === 'gallery') && section.content.imageUrl ? '0' : '0 auto',
                        lineHeight: 1.6,
                        color: 'inherit',
                        whiteSpace: 'pre-wrap'
                      }}>
                        {section.content.subtitle?.replace(/\\n/g, '\n')}
                      </p>
                      
                      {section.type === 'hero' && (
                        <div style={{ marginTop: '3.5rem', display: 'flex', gap: '1.5rem', justifyContent: section.content.imageUrl ? 'flex-start' : 'center' }}>
                          {(section.content.primaryButtonText !== undefined ? section.content.primaryButtonText : 'Get Started') && (
                            <button className="btn" style={{ padding: '1rem 3rem', background: section.content.textColor || 'var(--text-color)', color: section.content.backgroundColor || 'var(--bg-color)', border: 'none' }}>
                                {section.content.primaryButtonText !== undefined ? section.content.primaryButtonText : 'Get Started'}
                            </button>
                          )}
                          {(section.content.secondaryButtonText !== undefined ? section.content.secondaryButtonText : 'Learn More') && (
                            <button className="btn" style={{ padding: '1rem 3rem', background: 'transparent', color: 'inherit', border: `1px solid ${section.content.textColor || 'var(--text-color)'}` }}>
                                {section.content.secondaryButtonText !== undefined ? section.content.secondaryButtonText : 'Learn More'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {(section.type === 'hero' || section.type === 'gallery') && section.content.imageUrl ? (
                      <div style={{ flex: 1, width: '100%' }}>
                        <img 
                          src={section.content.imageUrl} 
                          alt={section.content.title} 
                          style={{ 
                            width: '100%', 
                            borderRadius: '2rem', 
                            boxShadow: '0 40px 100px -20px rgba(0,0,0,0.3)',
                            objectFit: 'cover',
                            maxHeight: '600px',
                            display: 'block'
                          }} 
                        />
                      </div>
                    ) : section.type === 'gallery' ? (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', width: '100%', marginTop: '3rem' }}>
                        {[1, 2, 3].map(i => (
                          <div key={i} style={{ aspectRatio: '1/1', background: 'rgba(0,0,0,0.05)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ImageIcon size={48} style={{ opacity: 0.1 }} />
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
                      <div className="glass-card" style={{ maxWidth: '600px', margin: '3rem auto', textAlign: 'left', width: '100%', background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(0,0,0,0.1)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                          <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: 'inherit' }}>First Name</label>
                            <input type="text" style={{ width: '100%', padding: '0.8rem', borderRadius: 'var(--btn-radius)', border: '1px solid currentColor', opacity: 0.3 }} disabled />
                          </div>
                          <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: 'inherit' }}>Email</label>
                            <input type="email" style={{ width: '100%', padding: '0.8rem', borderRadius: 'var(--btn-radius)', border: '1px solid currentColor', opacity: 0.3 }} disabled />
                          </div>
                        </div>
                        <div style={{ marginBottom: '1.5rem' }}>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.85rem', color: 'inherit' }}>Message</label>
                          <textarea style={{ width: '100%', padding: '0.8rem', borderRadius: 'var(--btn-radius)', border: '1px solid currentColor', opacity: 0.3 }} rows="4" disabled></textarea>
                        </div>
                        <button className="btn" style={{ width: '100%', background: section.content.textColor || 'var(--text-color)', color: section.content.backgroundColor || 'var(--bg-color)', border: 'none' }}>Send Message</button>
                      </div>
                    )}
                  </div>
                </section>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Editor;
