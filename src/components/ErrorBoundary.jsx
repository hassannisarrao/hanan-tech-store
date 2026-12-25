import { Component } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    const isAdminRoute =
      typeof window !== 'undefined' &&
      (window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/'));

    if (isAdminRoute) {
      try {
        localStorage.removeItem('hanan-admin-token');
      } catch {}
    }

    this.setState({ hasError: false, error: null });
    window.location.href = isAdminRoute ? '/admin' : '/';
  };

  render() {
    if (this.state.hasError) {
      const isAdminRoute =
        typeof window !== 'undefined' &&
        (window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/'));

      return (
        <div style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#0d1117',
          color: '#f0f6fc',
          fontFamily: 'system-ui, sans-serif',
          padding: '20px'
        }}>
          <div style={{
            maxWidth: '480px',
            background: '#161b22',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '20px',
            padding: '32px',
            textAlign: 'center'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'rgba(239,68,68,0.15)',
              color: '#ef4444',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 16px'
            }}>
              <AlertTriangle size={28} />
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.4rem' }}>
              {isAdminRoute ? 'Admin Dashboard Notice' : 'Something went wrong'}
            </h2>
            <p style={{ color: '#8b949e', fontSize: '0.88rem', margin: '0 0 20px' }}>
              {this.state.error?.message || 'An unexpected rendering error occurred.'}
            </p>
            <button
              onClick={this.handleReset}
              style={{
                background: '#38bdf8',
                color: '#0d1117',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 24px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <RefreshCw size={16} /> {isAdminRoute ? 'Reset Admin Session' : 'Back to Storefront'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
