// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./components/layout/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ManageProduct from "./pages/ManageProduct";
import Settings from "./pages/Settings";
import Users from "./pages/Users";
import ManageUsers from "./pages/ManageUsers";
import Login from "./pages/Login";
import { useAuth } from "./context/AuthContext";
import ManageCategory from "./pages/ManageCategory";
import Category from "./pages/Category";
import ManageSubcategory from "./pages/ManageSubcategory";
import Subcategory from "./pages/Subcategory";
import ManageProductVideo from "./pages/ManageProductVideo";
import ManageOrders from "./pages/ManageOrders";
import ManageCreators from "./pages/ManageCreators";
import CreatorDetails from "./pages/CreatorDetails";

// Wraps protected routes: redirects to /login if not authenticated
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

// Redirects logged-in users away from /login
function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      {/* Public route — OUTSIDE AdminLayout */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />

      {/* Protected routes — inside AdminLayout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />

        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ManageProduct />} />
        <Route path="products/:id/edit" element={<ManageProduct />} />

        <Route path="categories" element={<ManageCategory />} />
        <Route path="categories/new" element={<Category />} />
        <Route path="categories/edit/:id" element={<Category />} />

        <Route path="subcategories" element={<ManageSubcategory />} />
        <Route path="subcategories/new" element={<Subcategory />} />
        <Route path="subcategories/edit/:id" element={<Subcategory />} />

        <Route path="users" element={<Users />} />
        <Route path="users/new" element={<ManageUsers />} />
        <Route path="users/edit/:id" element={<ManageUsers />} />

        <Route path="product-videos" element={<ManageProductVideo />} />
        <Route path="orders" element={<ManageOrders />} />


        <Route path="/creators" element={<ManageCreators />} />
        <Route path="/creators/:id" element={<CreatorDetails />} />


        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}