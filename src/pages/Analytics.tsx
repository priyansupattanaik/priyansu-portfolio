import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { HiArrowLeft, HiRefresh } from 'react-icons/hi';
import SectionTitle from '../components/SectionTitle';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import Footer from '../components/Footer';
import './Analytics.css';

export default function AnalyticsPage() {
  const refetchRef = useRef<() => void>(() => {});

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const register = useCallback((fn: () => void) => {
    refetchRef.current = fn;
  }, []);

  return (
    <>
      <div className="analytics-layout">
        <div className="analytics-container">
          <SectionTitle>/analytics</SectionTitle>
          <p className="analytics-description">Real traffic data straight from Vercel Web Analytics.</p>
          <AnalyticsDashboard onRefetch={register} />
          <div className="analytics-actions view-all-projects">
            <Link to="/" className="view-all-btn">
              <HiArrowLeft className="arrow-icon" /> Back to Home
            </Link>
            <button type="button" className="view-all-btn analytics-refresh" onClick={() => refetchRef.current()}>
              <HiRefresh className="arrow-icon" /> Refresh
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
