import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "react-hot-toast";
import Layout from "./components/layout/Layout";
import Dashboard from "./pages/Dashboard";
import Documents from "./pages/Documents";
import ContentTypes from "./pages/ContentTypes";
import Slices from "./pages/Slices";
import Assets from "./pages/Assets";
import DocumentEditor from "./pages/Documents/DocumentEditor";
import ContentTypeEditor from "./pages/ContentTypes/ContentTypeEditor";
import SliceEditor from "./pages/Slices/SliceEditor";
import AssetUploadModal from "./components/modals/AssetUploadModal";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/documents/new" element={<DocumentEditor />} />
            <Route path="/documents/:uid/edit" element={<DocumentEditor />} />
            <Route path="/content-types" element={<ContentTypes />} />
            <Route path="/content-types/new" element={<ContentTypeEditor />} />
            <Route
              path="/content-types/:name/edit"
              element={<ContentTypeEditor />}
            />
            <Route path="/slices" element={<Slices />} />
            <Route path="/slices/new" element={<SliceEditor />} />
            <Route path="/slices/:sliceType/edit" element={<SliceEditor />} />
            <Route path="/assets" element={<Assets />} />
          </Routes>
        </Layout>
        <AssetUploadModal />
      </Router>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
    </QueryClientProvider>
  );
}

export default App;
