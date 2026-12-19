import { BrowserRouter as Router, Route, Routes } from "react-router";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Error404 from "./pages/Error404";
import Cookies from "./pages/Cookies";

function App() {
  return (
    <Router>
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Home />}></Route>
          <Route path="/cookies" element={<Cookies />}></Route>
          {/* Error page must be last */}
          <Route path="*" element={<Error404 />}></Route>
        </Routes>
      </main>
      <Footer />
    </Router>
  );
}

export default App;
