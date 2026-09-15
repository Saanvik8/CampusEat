import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Signup from "./pages/signup";
import Login from "./pages/login";
import Restaurants from "./pages/restaurants";
import Menu from "./pages/menu";
import Admin from "./pages/admin";
import Staff from "./pages/staff";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/restaurants" element={<Restaurants />} />
        <Route path="/menu/:restaurantId" element={<Menu />} />
        <Route path="/menu" element={<Navigate to="/restaurants" replace />} />
        <Route path="/admin-login" element={<Admin />} />
        <Route path="/staff-login" element={<Staff />} />
        <Route path="*" element={<Navigate to="/restaurants" replace />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;