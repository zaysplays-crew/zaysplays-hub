import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "./styles/tokens.css";
import "./styles/global.css";
import "./pages/pages.css";
import { DemoSessionProvider } from "./demo/demo-session";
import { LiveSessionProvider } from "./session/live-session";
import { ConfirmProvider } from "./components/ConfirmDialog";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Board } from "./pages/Board";
import { NewQuest } from "./pages/NewQuest";
import { Profile } from "./pages/Profile";
import { TrustFaq } from "./pages/TrustFaq";
import { NotFound } from "./pages/NotFound";

const root = document.getElementById("root");
if (!root) throw new Error("#root missing from index.html");

// `npm run dev:demo` runs with fake members and no login; everything else is the real thing.
const SessionProvider = import.meta.env.MODE === "demo" ? DemoSessionProvider : LiveSessionProvider;

createRoot(root).render(
  <StrictMode>
    <SessionProvider>
      <ConfirmProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="quests" element={<Board />} />
            <Route path="quests/new" element={<NewQuest />} />
            <Route path="profile" element={<Profile />} />
            <Route path="quests/how-trust-works" element={<TrustFaq />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </ConfirmProvider>
    </SessionProvider>
  </StrictMode>,
);
