import React from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MainLayout = ({ children }) => {
  return (
    <div className="layout-root">
      <Sidebar />
      <div className="content-area">
        <Navbar />
        <main className="main-viewport animate-fade-in">
          {children}
        </main>
        <Footer />
      </div>

      <style>{`
        .layout-root {
          display: flex;
          min-height: 100vh;
        }

        .content-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .main-viewport {
          padding: 30px;
          flex: 1;
          max-width: 1400px;
          width: 100%;
          margin: 0 auto;
        }
      `}</style>
    </div>
  );
};

export default MainLayout;
