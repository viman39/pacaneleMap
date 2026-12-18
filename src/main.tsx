import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { MapContextProvider } from "./context/MapContextProvider.tsx";
import { RouterProvider } from "react-router-dom";
import { router } from "./app/App.tsx";
import "./admin.css";
import { Provider } from "react-redux";
import { store } from "./app/store.ts";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <MapContextProvider>
        <RouterProvider router={router} />
      </MapContextProvider>
    </Provider>
  </StrictMode>,
);
