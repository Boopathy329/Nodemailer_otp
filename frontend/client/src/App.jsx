import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./Components/Register";
import VerifyOTP from "./Components/VerifyOTP";
import Home from "./Components/Home";
import Login from "./Components/Login";


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/verify" element={<VerifyOTP />} />
        <Route path="/home" element={<Home />} />
          <Route path="/login" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;
