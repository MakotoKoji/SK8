import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import "./App.css";
import Customize from "./User/Customize";
import Browse from "./User/Browse";
import Home from "./User/Home";
import SignIn from "./User/SignIn";
import SignUp from "./User/SignUp";
import Purchase from "./User/Purchase";

// ─── Root App ─────────────────────────────────────────────────────────────────
function CustomizePage() {
  const navigate = useNavigate();
  return <Customize onBack={() => navigate("/")} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={<Home />} />
        <Route path="/customize" element={<CustomizePage />} />
        <Route path="/browse"    element={<Browse />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/purchase" element={<Purchase />} />
      </Routes>
    </BrowserRouter>
  );
}