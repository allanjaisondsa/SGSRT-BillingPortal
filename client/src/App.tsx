import { Routes, Route, Link } from "react-router-dom";
import BillingPage from "./BillingPage";
import ManageProducts from "./ManageOrders";
import ProductsPage from "./ProductsPage";
import ManageOrders from "./ManageOrders";

export default function App() {
  return (
    <>
      <nav className="p-4 bg-black text-white flex gap-4">
        <Link to="/">Billing</Link>
        <Link to="/manage">Manage Orders</Link>
        <Link to="/products">Manage Products</Link>
      </nav>

      <Routes>
        <Route path="/" element={<BillingPage />} />
        <Route path="/manage" element={<ManageOrders />} />
        <Route path="/products" element={<ProductsPage />} />
      </Routes>
    </>
  );
}
