import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedLayout from "../Components/Protectedlayout";

import Login from "../pages/Login";
import DashboardPage from "../pages/Dashboard";
import GoldRatePage from "../pages/GoldRate";
import BranchPage from "../pages/Branches";
import Branch from "../Components/Branch/Branch";
import BranchDetails from "../Components/Branch/BranchDetails";
import AddNewBranch from "../Components/Branch/AddNewBranch";
import SchemesPage from "../pages/Schemes";

import ProductsPage from "../pages/Products";
import Products from "../Components/Products/Products";
import AddProducts from "../Components/Products/AddProducts";
import SalesPersonPage from "../pages/SalesPerson";
import Sales from "../Components/Sales/Sales";
import CustomerPage from "../pages/Customer";
import Customer from "../Components/Customers/Customer";
import ReportPage from "../pages/Report";
import SettingsPage from "../pages/Settings";
import SupDashboard from "../pages/sup_dashboard";
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedLayout />}>
          <Route path="/branch_dashboard" element={<DashboardPage />} />
          <Route path="/dashboard" element={<SupDashboard />} />
          <Route path="/gold_rate" element={<GoldRatePage />} />
          <Route path="/schemes" element={<SchemesPage />} />
          <Route path="/reports" element={<ReportPage />} />
          <Route path="/settings" element={<SettingsPage />} />

          <Route path="/branches" element={<BranchPage />}>
            <Route index element={<Branch />} />
            <Route path=":id" element={<BranchDetails />} />
            <Route path="add" element={<AddNewBranch />} />
          </Route>
          <Route path="/products" element={<ProductsPage />}>
            <Route index element={<Products />} />
            <Route path="add" element={<AddProducts />} />
          </Route>
          <Route path="/sales_persons" element={<SalesPersonPage />}>
            <Route index element={<Sales />} />
          </Route>
          <Route path="/customers" element={<CustomerPage />}>
            <Route index element={<Customer />} />
          </Route>
          
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}