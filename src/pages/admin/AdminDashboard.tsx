// DEPRECATED FILE
// Please use src/pages/admin/Dashboard.tsx instead.
// This file is kept only to prevent build errors if referenced elsewhere by mistake,
// but it is no longer used in the main App routing.

import React from 'react';
import { Navigate } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  return <Navigate to="/admin/dashboard" replace />;
};