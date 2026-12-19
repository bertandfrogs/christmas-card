import { useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router";
import Footer from "./components/Footer";
import Nav from "./components/Nav";
import EnvelopeGate from "./envelope/EnvelopeGate";
import Cookies from "./pages/Cookies";
import Error404 from "./pages/Error404";
import Guestbook from "./pages/Guestbook";
import Home from "./pages/Home";
import Snowflakes from "./pages/Snowflakes";
import StickerBook from "./stickers/StickerBook";
import StickerProvider from "./stickers/StickerProvider";

/** Starts each page at the top. Links to a section (/#birds) are handled by the home page. */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function App() {
  return (
    <StickerProvider>
      <Router>
        <ScrollToTop />
        <EnvelopeGate>
          <Nav />
          <main>
            <Routes>
              <Route path="/" element={<Home />}></Route>
              <Route path="/guestbook" element={<Guestbook />}></Route>
              <Route path="/snowflakes" element={<Snowflakes />}></Route>
              <Route path="/cookies" element={<Cookies />}></Route>
              {/* Error page must be last */}
              <Route path="*" element={<Error404 />}></Route>
            </Routes>
          </main>
          <Footer />
        </EnvelopeGate>
        <StickerBook />
      </Router>
    </StickerProvider>
  );
}

export default App;
