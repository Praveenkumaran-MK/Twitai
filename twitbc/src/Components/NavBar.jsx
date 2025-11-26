import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const BottomNavbar = ({ currentUser, notificationCount = 0, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { label: "Home", path: "/", icon: "🏠" },
    { label: "Explore", path: "/explore", icon: "🔍" },
    { label: "Create", path: "/create-post", icon: "➕" },
    {
      label: "Notifications",
      path: "/notifications",
      icon: "🔔",
      badge: notificationCount,
    },
    { label: "Profile", path: "/profile", icon: "👤" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-dark-800 border-t border-dark-700">
      <nav className="flex items-center justify-around h-20 px-4 max-w-md mx-auto md:max-w-full">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-colors relative ${
              currentPath === item.path
                ? "text-purple-500"
                : "text-dark-400 hover:text-white"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            {item.path === "/profile" && currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt="profile"
                className={`w-7 h-7 rounded-full object-cover ${
                  currentPath === item.path ? "border-2 border-purple-500" : ""
                }`}
              />
            ) : null}
            <span className="text-xs whitespace-nowrap hidden sm:block">
              {item.label}
            </span>
            {item.badge > 0 && (
              <span className="absolute top-0 right-0 bg-purple-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {item.badge}
              </span>
            )}
          </button>
        ))}
        <button
          onClick={onLogout}
          className="text-dark-400 hover:text-white text-xs transition-colors"
        >
          Logout
        </button>
      </nav>
    </div>
  );
};

export default BottomNavbar;
