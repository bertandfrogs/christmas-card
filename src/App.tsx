import { useEffect, useRef } from "react";
import { BrowserRouter as Router, Route, Routes, useLocation } from "react-router";
import TreatBanner from "./components/TreatBanner";
import Footer from "./components/Footer";
import GuestbookButton from "./guestbook/GuestbookButton";
import GuestbookDialog from "./guestbook/GuestbookDialog";
import Nav from "./components/Nav";
import EnvelopeGate from "./envelope/EnvelopeGate";
import Cookies from "./pages/Cookies";
import Error404 from "./pages/Error404";
import Home from "./pages/Home";
import Snowflakes from "./pages/Snowflakes";
import StickerBook from "./stickers/StickerBook";
import StickerProvider from "./stickers/StickerProvider";

/** The guestbook opens over the scrapbook, so going to or from it leaves the scroll alone. */
const OVERLAY = "/guestbook";

/** Starts each page at the top. Links to a section (/#birds) are handled by the home page. */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const previous = useRef(pathname);
  useEffect(() => {
    const from = previous.current;
    previous.current = pathname;
    const overlay = (pathname === OVERLAY && from === "/") || (pathname === "/" && from === OVERLAY);
    if (!hash && !overlay) window.scrollTo(0, 0);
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
              {/* The guestbook is a notepad that opens over the scrapbook. */}
              <Route element={<Home />}>
                <Route path="/" element={null}></Route>
                <Route path="/guestbook" element={<GuestbookDialog />}></Route>
              </Route>
              <Route path="/snowflakes" element={<Snowflakes />}></Route>
              <Route path="/cookies" element={<Cookies />}></Route>
              {/* Error page must be last */}
              <Route path="*" element={<Error404 />}></Route>
            </Routes>
          </main>
          <Footer />
        </EnvelopeGate>
        <StickerBook />
        <GuestbookButton />
        <TreatBanner />
      </Router>
    </StickerProvider>
  );
}

export default App;
