import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Layout({ children }) {
  return (
    <div className="wrapper">
      <Sidebar />

      <div className="main">
        <Navbar />

        <main className="content">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default Layout;