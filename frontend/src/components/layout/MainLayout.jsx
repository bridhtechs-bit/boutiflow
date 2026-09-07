import React from 'react';
import { Outlet } from 'react-router-dom';
import { MobileHeader } from './MobileHeader.jsx';
import { BottomNavigation } from './BottomNavigation.jsx';

export const MainLayout = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <MobileHeader />

      <main className="flex-grow-1 bf-page-container" id="main-content">
        <Outlet />
      </main>

      <BottomNavigation />
    </div>
  );
};
