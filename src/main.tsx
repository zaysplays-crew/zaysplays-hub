import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/atkinson-hyperlegible-next";
import "./styles/tokens.css";
import "./styles/global.css";
import "./pages/pages.css";
import { DemoSessionProvider } from "./demo/demo-session";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Board } from "./pages/Board";
import { NewQuest } from "./pages/NewQuest";
import { TrustFaq } from "./pages/TrustFaq";
import { NotFound } from "./pages/NotFound";

const root = document.getElementById("root");
if (!root) throw new Error("#root missing from index.html");

createRoot(root).render(
  <StrictMode>
    <DemoSessionProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="quests" element={<Board />} />
            <Route path="quests/new" element={<NewQuest />} />
            <Route path="quests/how-trust-works" element={<TrustFaq />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DemoSessionProvider>
  </StrictMode>,
);
