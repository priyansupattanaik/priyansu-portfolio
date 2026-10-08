import { Link } from "react-router-dom";

const NotFound = () => (
  <main id="main">
    <section className="rail screen-line-top screen-line-bottom" style={{ padding: 16 }}>
      <span className="rail-y" aria-hidden="true" />
      <p className="t-eyebrow">404</p>
      <h1 className="t-title">This page does not exist</h1>
      <p className="t-body">The link you followed is broken or the page was moved.</p>
      <div className="contact-actions" style={{ marginTop: 16 }}>
        <Link className="btn btn-primary" to="/">
          Return home
        </Link>
        <Link className="btn btn-secondary" to="/#projects">
          View work
        </Link>
      </div>
    </section>
  </main>
);

export default NotFound;
