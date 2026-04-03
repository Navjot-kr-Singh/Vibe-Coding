import React from 'react';
import { SignIn } from '@clerk/clerk-react';
import { Layout } from 'lucide-react';

const SignInPage = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#f8fafc' }}>
      
      {/* Left Design Section */}
      <div style={{ flex: 1, background: '#0f172a', color: '#fff', display: 'flex', flexDirection: 'column', padding: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 'auto' }}>
          <Layout size={32} color="#fff" />
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 900 }}>VibeKit Studio</h1>
        </div>
        <div>
          <h2 style={{ fontSize: '3.5rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.5rem' }}>Welcome Back Creator.</h2>
          <p style={{ fontSize: '1.2rem', color: '#94a3b8', maxWidth: '400px' }}>Log in with your unique username and password to edit your digital vibes.</p>
        </div>
      </div>

      {/* Right Login Section */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem' }}>
        {/* We use standard Clerk SignIn but we can configure its vibes */}
        <SignIn 
          signUpUrl="/sign-up" 
          forceRedirectUrl="/dashboard" 
          appearance={{
            elements: {
              card: { boxShadow: 'none', background: 'transparent' },
              formButtonPrimary: { background: '#0f172a', fontWeight: 'bold' }
            }
          }} 
        />
      </div>

    </div>
  );
};

export default SignInPage;
