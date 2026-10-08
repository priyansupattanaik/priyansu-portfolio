import { Link } from 'react-router-dom';
import { HiArrowLeft, HiHome } from 'react-icons/hi';
import './NotFound.css';

export default function NotFound() {
  return (
    <div className="page-not-found">
      <div className="floating-elements">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="floating-element" />
        ))}
      </div>
      <div className="error-container">
        <div className="error-code">404</div>
        <div className="error-message">
          <h1>Page Not Found</h1>
          <p>The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
          <p className="error-description">Don&apos;t worry, it happens to the best of us. Let&apos;s get you back on track.</p>
        </div>
        <div className="error-actions">
          <Link to="/" className="action-btn primary">
            <HiHome className="btn-icon" />
            Go Home
          </Link>
          <button type="button" className="action-btn secondary" onClick={() => window.history.back()}>
            <HiArrowLeft className="btn-icon" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
