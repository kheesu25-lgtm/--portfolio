import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import HomePage from "../pages/HomePage";
import ProjectPage from "../pages/ProjectPage";
import DetailPage from "../pages/DetailPage";
import AboutPage from "../pages/AboutPage";
import AboutDetailPage from "../pages/AboutDetailPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", element: <AboutPage /> },
      { path: "about/detail", element: <AboutDetailPage /> },
      { path: "projects/:id", element: <ProjectPage /> },
      { path: "projects/:id/detail", element: <DetailPage /> },
      { path: "*", element: <ProjectPage /> },
    ],
  },
]);
