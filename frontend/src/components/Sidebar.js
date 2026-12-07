import { NavLink } from "react-router-dom";
import { Film, LayoutDashboard, Sparkles, Star, Heart,ChartNoAxesCombined } from "lucide-react";

function Sidebar() {
  const links = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/catalogue", label: "Catalogue", icon: Film },
    { to: "/favorites", label: "Favorites", icon: Heart },
    { to: "/recommendations", label: "Recommendations", icon: Sparkles },
    { to: "/ratings", label: "My ratings", icon: Star },
    { to: "/statistics", label: "Statistics", icon: ChartNoAxesCombined }
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Film size={23} />
        </div>

        <span>
          Movie<span className="brand-accent">Recom</span>
        </span>
      </div>

      <p className="sidebar-label">MENU PRINCIPAL</p>

      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon size={19} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
