import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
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
import AddStaff from "../Components/Sales/AddStaff";
import StaffDetail from "../Components/Sales/StaffDetail";
import CustomerPage from "../pages/Customer";
import Customer from "../Components/Customers/Customer";
import AddCustomer from "../Components/Customers/AddCustomer";
import CustomerDetail from "../Components/Customers/CustomerDetail";
import ReportPage from "../pages/Report";
import SettingsPage from "../pages/Settings";
import ShopDashboard from "../pages/shop_dashboard";
import { BranchAdminDashboard, StaffDashboard } from "../pages/RoleDashboard";
import ProductDetail from "../Components/Products/ProductDetail";
import PosBilling from "../pages/billing/PosBilling";
import InvoiceList from "../pages/billing/InvoiceList";
import InvoiceView from "../pages/billing/InvoiceView";
import EnrollmentList from "../pages/enrollments/EnrollmentList";
import EnrollmentDetail from "../pages/enrollments/EnrollmentDetail";
import SchemePayments from "../pages/SchemePayments";
import Bookings from "../pages/Bookings";
import CustomerHome from "../pages/customer/CustomerHome";
import CustomerCatalogue from "../pages/customer/CustomerCatalogue";
import CustomerProduct from "../pages/customer/CustomerProduct";
import MySchemes from "../pages/customer/MySchemes";
import MySchemeDetail from "../pages/customer/MySchemeDetail";
import MyOrders from "../pages/customer/MyOrders";
import MyOrder from "../pages/customer/MyOrder";
import MyProfile from "../pages/customer/MyProfile";
import Cart from "../pages/customer/Cart";
import MyBookings from "../pages/customer/MyBookings";
import Wishlist from "../pages/customer/Wishlist";
import Addresses from "../pages/customer/Addresses";
import Stores from "../pages/customer/Stores";
import Profile from "../pages/Profile";
import MySales from "../pages/billing/MySales";
import ShopList from "../pages/shops/ShopList";
import ShopForm from "../pages/shops/ShopForm";
import ShopDetail from "../pages/shops/ShopDetail";
import OffersPage from "../pages/Offers";
import InventoryPage from "../pages/Inventory";
import { hasAnyRole, getRoleHomePath } from "../utils/roleUtils";

/** Signed-in users go to their role's home page, everyone else to /login. */
function HomeRedirect() {
  const user = useSelector((state) => state.auth.user);
  return <Navigate to={user ? getRoleHomePath(user) : "/login"} replace />;
}

function RoleRoute({ allowedRoles = [], redirectPath }) {
  const user = useSelector((state) => state.auth.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!hasAnyRole(user, allowedRoles)) {
    return <Navigate to={redirectPath ?? getRoleHomePath(user)} replace />;
  }

  return <Outlet />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedLayout />}>
          <Route element={<RoleRoute allowedRoles={["SUPER_ADMIN","SHOP_ADMIN"]} />}>
            <Route path="/dashboard" element={<ShopDashboard />} />
            <Route path="/gold_rate" element={<GoldRatePage />} />
            <Route path="/schemes" element={<SchemesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["SUPER_ADMIN", "SHOP_ADMIN", "BRANCH_ADMIN", "STAFF"]} />}>
            <Route path="/reports" element={<ReportPage />} />
          </Route>

          {/* admin side: shops (super admin), offers, inventory */}
          <Route element={<RoleRoute allowedRoles={["SUPER_ADMIN"]} />}>
            <Route path="/shops" element={<ShopList />} />
            <Route path="/shops/add" element={<ShopForm />} />
            <Route path="/shops/:id" element={<ShopDetail />} />
            <Route path="/shops/:id/edit" element={<ShopForm />} />
          </Route>
          <Route element={<RoleRoute allowedRoles={["SUPER_ADMIN", "SHOP_ADMIN"]} />}>
            <Route path="/offers" element={<OffersPage />} />
          </Route>
          <Route element={<RoleRoute allowedRoles={["SUPER_ADMIN", "SHOP_ADMIN", "BRANCH_ADMIN"]} />}>
            <Route path="/inventory" element={<InventoryPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["SHOP_ADMIN"]} />}>
            <Route path="/shop_dashboard" element={<DashboardPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["SUPER_ADMIN", "SHOP_ADMIN", "BRANCH_ADMIN"]} />}>
            <Route path="/branches" element={<BranchPage />}>
              <Route index element={<Branch />} />
              <Route path=":id" element={<BranchDetails />} />
              <Route path="add" element={<AddNewBranch />} />
              <Route path=":id/edit" element={<AddNewBranch />} />
            </Route>
          </Route>

          <Route element={<RoleRoute allowedRoles={["SUPER_ADMIN", "SHOP_ADMIN", "BRANCH_ADMIN", "STAFF"]} />}>
            <Route path="/products" element={<ProductsPage />}>
              <Route index element={<Products />} />
              <Route path="add" element={<AddProducts />} />
              <Route path=":id" element={<ProductDetail />} />
              <Route path=":id/edit" element={<AddProducts />} />
            </Route>
            <Route path="/billing" element={<PosBilling />} />
            <Route path="/billing/invoices" element={<InvoiceList />} />
            <Route path="/billing/invoices/:id" element={<InvoiceView />} />
            <Route path="/enrollments" element={<EnrollmentList />} />
            <Route path="/enrollments/:id" element={<EnrollmentDetail />} />
            <Route path="/scheme-payments" element={<SchemePayments />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/my-sales" element={<MySales />} />
            <Route path="/sales_persons" element={<SalesPersonPage />}>
              <Route index element={<Sales />} />
              <Route path="add" element={<AddStaff />} />
              <Route path=":id/edit" element={<AddStaff />} />
              <Route path=":id" element={<StaffDetail />} />
            </Route>
            <Route path="/customers" element={<CustomerPage />}>
              <Route index element={<Customer />} />
              <Route path="add" element={<AddCustomer />} />
              <Route path=":id" element={<CustomerDetail />} />
              <Route path=":id/edit" element={<AddCustomer />} />
            </Route>
          </Route>

          <Route element={<RoleRoute allowedRoles={["BRANCH_ADMIN"]} />}>
            <Route path="/branch-admin/dashboard" element={<BranchAdminDashboard />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["STAFF"]} />}>
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
            <Route path="/staff/profile" element={<Navigate to="/profile" replace />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["CUSTOMER"]} />}>
            <Route path="/customer/dashboard" element={<CustomerHome />} />
            <Route path="/customer/profile" element={<MyProfile />} />
            <Route path="/customer/products" element={<CustomerCatalogue />} />
            <Route path="/customer/products/:id" element={<CustomerProduct />} />
            <Route path="/customer/schemes" element={<MySchemes />} />
            <Route path="/customer/schemes/:id" element={<MySchemeDetail />} />
            <Route path="/customer/orders" element={<MyOrders />} />
            <Route path="/customer/orders/:id" element={<MyOrder />} />
            <Route path="/customer/purchase-history" element={<Navigate to="/customer/orders" replace />} />
            <Route path="/customer/cart" element={<Cart />} />
            <Route path="/customer/bookings" element={<MyBookings />} />
            <Route path="/customer/wishlist" element={<Wishlist />} />
            <Route path="/customer/addresses" element={<Addresses />} />
            <Route path="/customer/stores" element={<Stores />} />
          </Route>
        </Route>

        <Route path="/" element={<HomeRedirect />} />
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}