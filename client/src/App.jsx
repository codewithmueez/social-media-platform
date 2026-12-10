import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";

const pages = {
  "/": Home,
  "/login": Login,
  "/register": Register,
  "/profile": Profile,
};

function App() {
  const Page = pages[window.location.pathname] || Home;

  return (
    <Layout>
      <Page />
    </Layout>
  );
}

export default App;