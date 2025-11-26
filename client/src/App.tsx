import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LeitstellenBoard } from "./modules/dashboard/Board";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DutyPage } from "./modules/duty/DutyPage";
import "./App.css";
import { useThemeStore } from "./store/themeStore";

const queryClient = new QueryClient();

const App = () => {
  const hydrateTheme = useThemeStore((state) => state.hydrate);

  useEffect(() => {
    hydrateTheme();
  }, [hydrateTheme]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="app-viewport">
          <Routes>
            <Route path="/" element={<LeitstellenBoard />} />
            <Route path="/dienst" element={<DutyPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
