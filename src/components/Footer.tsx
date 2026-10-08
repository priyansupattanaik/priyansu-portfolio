import { PROFILE } from '../data/content';
import { formatIst24, useNow } from '../lib/clock';
import './Footer.css';

export default function Footer() {
  const now = useNow(1000);
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-info">
          <div className="footer-made">Designed &amp; built by {PROFILE.name} ❤️</div>
          <div className="footer-bottom">
            <span className="footer-copyright">© {now.getFullYear()}. All rights reserved</span>
            <span className="footer-visitors">{formatIst24(now)} IST</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
