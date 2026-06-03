import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/employee/EmployeeList';
import AddEmployee from './pages/employee/AddEmployee';
import EditEmployee from './pages/employee/EditEmployee';
import EmployeeDetails from './pages/employee/EmployeeDetails';
import DepartmentList from './pages/department/DepartmentList';
import PositionList from './pages/position/PositionList';
import UserList from './pages/users/UserList';
import EmployeeStatusReport from './pages/reports/EmployeeStatusReport';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Unprotected Auth Route */}
        <Route path="/login" element={<Login />} />

        {/* Protected Dashboard Route */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected Employee Routes */}
        <Route
          path="/employees"
          element={
            <ProtectedRoute allowedRoles={['admin', 'hr', 'manager']}>
              <MainLayout>
                <EmployeeList />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/add"
          element={
            <ProtectedRoute allowedRoles={['admin', 'hr']}>
              <MainLayout>
                <AddEmployee />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/edit/:id"
          element={
            <ProtectedRoute allowedRoles={['admin', 'hr']}>
              <MainLayout>
                <EditEmployee />
              </MainLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/details/:id"
          element={
            <ProtectedRoute allowedRoles={['admin', 'hr', 'manager']}>
              <MainLayout>
                <EmployeeDetails />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected Department Routes */}
        <Route
          path="/departments"
          element={
            <ProtectedRoute allowedRoles={['admin', 'hr', 'manager']}>
              <MainLayout>
                <DepartmentList />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected Position Routes */}
        <Route
          path="/positions"
          element={
            <ProtectedRoute allowedRoles={['admin', 'hr', 'manager']}>
              <MainLayout>
                <PositionList />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected User Management Routes (Admin Only) */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <MainLayout>
                <UserList />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected Analytics & Reports Routes */}
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={['admin', 'hr', 'manager']}>
              <MainLayout>
                <EmployeeStatusReport />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
