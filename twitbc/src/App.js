import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import AuthPages from "./View/AuthPage.jsx";
import Home from "./View/Home.jsx";
import Explore from "./View/Explore.jsx";
import CreatePost from "./View/CreatePost.jsx";
import ProfilePage from "./View/Profile.jsx";
import BottomNavbar from "./Components/NavBar.jsx";

function AppContent({
  isAuthenticated,
  currentUser,
  handleLogin,
  handleLogout,
}) {
  const location = useLocation();
  const hideNavbar = location.pathname === "/create-post";

  if (!isAuthenticated) {
    return <AuthPages onLogin={handleLogin} />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Routes>
        <Route path="/" element={<Home currentUser={currentUser} />} />
        <Route
          path="/explore"
          element={<Explore currentUser={currentUser} />}
        />
        <Route
          path="/create-post"
          element={<CreatePost currentUser={currentUser} />}
        />
        <Route
          path="/profile"
          element={<ProfilePage currentUser={currentUser} />}
        />
      </Routes>
      {!hideNavbar && (
        <BottomNavbar
          currentUser={currentUser}
          notificationCount={0}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (user && token) {
      try {
        setCurrentUser(JSON.parse(user));
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Failed to parse user data:", error);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <AppContent
        isAuthenticated={isAuthenticated}
        currentUser={currentUser}
        handleLogin={handleLogin}
        handleLogout={handleLogout}
      />
    </Router>
  );
}

export default App;
