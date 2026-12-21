import { useEffect, useRef } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
} from "react-router";
import TreatBanner from "./components/TreatBanner";
import Footer from "./components/Footer";
import GuestbookButton from "./guestbook/GuestbookButton";
import GuestbookDialog from "./guestbook/GuestbookDialog";
import { GUESTBOOK_PATH, usePageLocation } from "./guestbook/overlay";
import Nav from "./components/Nav";
import EnvelopeGate from "./envelope/EnvelopeGate";
import Cookies from "./pages/Cookies";
import Error404 from "./pages/Error404";
import Home from "./pages/Home";
import Snowflakes from "./pages/Snowflakes";
import StickerBook from "./stickers/StickerBook";
import StickerProvider from "./stickers/StickerProvider";
import About from "./pages/About";

/** Starts each page at the top. The guestbook opens over a page, so going to or from it leaves the scroll alone. */
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const previous = useRef(pathname);
  useEffect(() => {
    const from = previous.current;
    previous.current = pathname;
    const overlay = pathname === GUESTBOOK_PATH || from === GUESTBOOK_PATH;
    if (!hash && !overlay) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

/** The page, and the guestbook over it when that is open. */
function Pages() {
  const { pathname } = useLocation();
  const page = usePageLocation();
  return (
    <>
      <Routes location={page}>
        <Route path="/" element={<Home />}></Route>
        <Route path="/snowflakes" element={<Snowflakes />}></Route>
        <Route path="/cookies" element={<Cookies />}></Route>
        <Route path="/about" element={<About />}></Route>
        {/* Error page must be last */}
        <Route path="*" element={<Error404 />}></Route>
      </Routes>
      {pathname === GUESTBOOK_PATH && <GuestbookDialog />}
    </>
  );
}

function App() {
  return (
    <StickerProvider>
      <Router>
        <ScrollToTop />
        <EnvelopeGate>
          <Nav />
          <main>
            <Pages />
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
