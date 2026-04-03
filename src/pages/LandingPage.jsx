import React from 'react';
import { SignInButton, useUser } from '@clerk/clerk-react';
import { Link } from 'react-router-dom';
import { Layout, Sparkles, Zap, Shield, Smartphone, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const { isSignedIn } = useUser();

  return (
    <div className="landing-root" style={{ background: '#020617', color: '#f8fafc', minHeight: '100vh', overflowX: 'hidden' }}>
      {/* Navigation */}
      <nav style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '1.5rem 0', position: 'sticky', top: 0, background: 'rgba(2, 6, 23, 0.8)', backdropFilter: 'blur(10px)', zIndex: 1000 }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', padding: '0.5rem', borderRadius: '0.75rem', boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)' }}>
              <Layout size={28} color="#fff" />
            </div>
            <h2 style={{ margin: 0, fontWeight: 900, letterSpacing: '-0.04em', fontSize: '1.75rem', background: 'linear-gradient(to right, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>VibeKit Studio</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            {isSignedIn ? (
              <Link to="/dashboard" className="btn" style={{ background: '#fff', color: '#020617', border: 'none' }}>Go to Dashboard</Link>
            ) : (
              <Link to="/sign-in" className="btn" style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', textDecoration: 'none' }}>Login</Link>
            )}
            {!isSignedIn && (
              <Link to="/sign-up" className="btn" style={{ background: '#fff', color: '#020617', border: 'none', textDecoration: 'none' }}>Get Started Free</Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header style={{ padding: '10rem 0 8rem', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '-10%', left: '10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }}></div>
        <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: '40%', height: '40%', background: 'radial-gradient(circle, rgba(168, 85, 247, 0.15) 0%, transparent 70%)', filter: 'blur(60px)', zIndex: 0 }}></div>
        
        <div className="container" style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#a5b4fc', padding: '0.6rem 1.2rem', borderRadius: '3rem', fontSize: '0.9rem', fontWeight: 600, marginBottom: '2.5rem', backdropFilter: 'blur(5px)' }}>
            <Sparkles size={18} />
            <span>Introducing the most aesthetic site generator</span>
          </div>
          <h1 style={{ fontSize: '6rem', fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.05em', marginBottom: '2rem', maxWidth: '1000px', background: 'linear-gradient(to bottom, #fff 60%, rgba(255,255,255,0.4))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Build Mini-Sites with <span style={{ color: '#818cf8' }}>Pure Vibe.</span>
          </h1>
          <p style={{ fontSize: '1.65rem', color: '#94a3b8', maxWidth: '800px', marginBottom: '4rem', lineHeight: 1.5, fontWeight: 400 }}>
            Stop wrestling with layouts. Choose a curated aesthetic, add your content, and publish instantly. Design-first, hassle-zero.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/sign-up" className="btn" style={{ fontSize: '1.25rem', padding: '1.25rem 3.5rem', background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: '#fff', border: 'none', boxShadow: '0 20px 50px -10px rgba(99, 102, 241, 0.5)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              Start Building Now <ArrowRight size={20} />
            </Link>
          </div>

          <div style={{ marginTop: '6rem', width: '100%', maxWidth: '1100px', borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', boxShadow: '0 40px 100px -20px rgba(0,0,0,0.5)', background: 'rgba(255,255,255,0.02)' }}>
            <img src="/assets/landing-hero.png" alt="VibeKit Studio Preview" style={{ width: '100%', display: 'block' }} />
          </div>
        </div>
      </header>

      {/* Stats/Social Proof */}
      <section style={{ padding: '4rem 0', borderY: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'center', gap: '6rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Sites Published', value: '12K+' },
            { label: 'Curated Vibes', value: '24+' },
            { label: 'Uptime', value: '99.9%' }
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '0.25rem' }}>{stat.value}</div>
              <div style={{ color: '#64748b', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '0.1em' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Theme Showcase */}
      <section style={{ padding: '10rem 0', background: 'linear-gradient(to bottom, #020617, #0f172a)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
            <h2 style={{ fontSize: '4rem', fontWeight: 900, letterSpacing: '-0.04em', marginBottom: '1.5rem' }}>Pick Your Aesthetic</h2>
            <p style={{ fontSize: '1.4rem', color: '#94a3b8', maxWidth: '600px', margin: '0 auto' }}>Switch between themes instantly. Your content automatically adapts to the chosen vibe.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '3rem' }}>
            {[
              { id: 'neo-brutal', name: 'Neo-Brutal', desc: 'Bold, sharp, and unmistakably energetic.' },
              { id: 'dark-neon', name: 'Dark Neon', desc: 'Sleek cyberpunk aesthetics for the modern web.' },
              { id: 'pastel-soft', name: 'Pastel Soft', desc: 'Comforting tones and rounded edges.' },
              { id: 'luxury-serif', name: 'Luxury Serif', desc: 'Elegant typography for high-end brands.' },
              { id: 'retro-pixel', name: 'Retro Pixel', desc: 'Nostalgic 8-bit charm redefined.' },
              { id: 'default', name: 'Editorial', desc: 'Clean, minimalist, and content-focused.' }
            ].map((theme) => (
              <div key={theme.id} className="glass-card" data-theme={theme.id} style={{ 
                height: '450px', 
                display: 'flex', 
                flexDirection: 'column', 
                textAlignCenter: 'center',
                padding: '3rem 2rem',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                background: 'var(--bg-color)',
                color: 'var(--text-color)',
                border: 'var(--border-width) solid var(--text-color)',
                cursor: 'pointer'
              }}>
                <h3 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>{theme.name}</h3>
                <p style={{ opacity: 0.8, fontSize: '1.1rem', lineHeight: 1.6 }}>{theme.desc}</p>
                <div style={{ marginTop: 'auto', textAlign: 'center' }}>
                  <button className="btn" style={{ padding: '0.8rem 2.5rem' }}>Preview Vibe</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#020617', padding: '8rem 0 4rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center', marginBottom: '3rem' }}>
            <div style={{ background: '#fff', padding: '0.5rem', borderRadius: '0.75rem' }}>
              <Layout size={28} color="#020617" />
            </div>
            <h2 style={{ margin: 0, fontWeight: 900, color: '#fff', letterSpacing: '-0.04em', fontSize: '2rem' }}>VibeKit Studio</h2>
          </div>
          <p style={{ fontSize: '1.1rem', color: '#64748b', marginBottom: '4rem' }}>© 2026 VibeKit Studio. Built for the aesthetic-first generation.</p>
          <div style={{ display: 'flex', gap: '3rem', justifyContent: 'center' }}>
            {['Twitter', 'GitHub', 'Discord', 'Terms', 'Privacy'].map(link => (
              <a key={link} href="#" style={{ color: '#94a3b8', textDecoration: 'none', fontWeight: 600, transition: 'color 0.2s' }}>{link}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
