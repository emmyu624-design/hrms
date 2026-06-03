import React from 'react';

const Footer = () => {
  return (
    <footer className="footer-container">
      <div className="footer-text">
        <span>National Human Resource Management System • v1.0.0</span>
      </div>
      <div className="footer-links">
        <a href="#help" className="footer-link">Help Desk</a>
        <span className="footer-separator">•</span>
        <a href="#privacy" className="footer-link">Privacy Policy</a>
      </div>

      <style>{`
        .footer-container {
          height: 50px;
          border-top: 1px solid var(--card-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 30px;
          margin-top: auto;
          background: var(--bg-secondary);
        }

        .footer-text {
          font-family: var(--font-family);
          font-size: 12px;
          color: var(--text-muted);
        }

        .footer-links {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .footer-link {
          font-family: var(--font-family);
          font-size: 12px;
          color: var(--text-muted);
          text-decoration: none;
          transition: var(--transition);
        }
        .footer-link:hover {
          color: var(--color-brand);
        }

        .footer-separator {
          font-size: 12px;
          color: var(--text-muted);
        }
      `}</style>
    </footer>
  );
};

export default Footer;
