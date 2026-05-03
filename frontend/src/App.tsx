import { lazy, Suspense, useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import { PageSkeleton } from "./components/Skeleton";
import { useAuth } from "./store/auth";

const Properties = lazy(() => import("./pages/Properties"));
const PropertyDetail = lazy(() => import("./pages/PropertyDetail"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Contact = lazy(() => import("./pages/Contact"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const ClientArea = lazy(() => import("./pages/ClientArea"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const PropertiesAdmin = lazy(() => import("./pages/admin/PropertiesAdmin"));
const PropertyForm = lazy(() => import("./pages/admin/PropertyForm"));
const LeadsAdmin = lazy(() => import("./pages/admin/LeadsAdmin"));
const VisitsAdmin = lazy(() => import("./pages/admin/VisitsAdmin"));
const AgentsAdmin = lazy(() => import("./pages/admin/AgentsAdmin"));

export default function App() {
  const init = useAuth((s) => s.init);
  useEffect(() => { init(); }, [init]);

  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="imoveis" element={<Properties />} />
          <Route path="imoveis/:id" element={<PropertyDetail />} />
          <Route path="login" element={<Login />} />
          <Route path="cadastro" element={<Register />} />
          <Route path="contato" element={<Contact />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="cliente" element={<ClientArea />} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="imoveis" element={<PropertiesAdmin />} />
            <Route path="imoveis/novo" element={<PropertyForm />} />
            <Route path="imoveis/:id" element={<PropertyForm />} />
            <Route path="leads" element={<LeadsAdmin />} />
            <Route path="visitas" element={<VisitsAdmin />} />
            <Route path="corretores" element={<AgentsAdmin />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
