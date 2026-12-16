import React from 'react'
import { NavLink, Outlet } from 'react-router';

const linkStyle = ({ isActive }) => ({
    fontStyle: "italic",
    fontWeight: isActive ? "bold" : "normal",
});

function Layout() {
    return (
    <div>
        <header>
            <h1>DriveEase Car Rental System</h1>
            <nav>
                <NavLink to="/" end style={linkStyle}>
                    Home
                </NavLink>{" "}
                |{" "}
                <NavLink to="/customers" end style={linkStyle}>
                    Customers
                </NavLink>{" "}
                |{" "}
                <NavLink to="/chauffeurs" end style={linkStyle}>
                    Chauffeurs
                </NavLink>{" "}
                |{" "}
                <NavLink to="/licence-categories" end style={linkStyle}>
                    Licence categories
                </NavLink>{" "}
                |{" "}
                <NavLink to="/vehicles" end style={linkStyle}>
                    Vehicles
                </NavLink>{" "}
                |{" "}
                <NavLink to="/rentals" end style={linkStyle}>
                    Rentals
                </NavLink>
            </nav>
        </header>
        <hr />
        <main>
            <Outlet />
        </main>
    </div>
    );
}

export default Layout;
