import { useEffect, useState, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { getMyBorrowRequests } from "../services/borrowService";
import "../styles/Navbar.css";

function getStatusBadgeClass(status) {
    switch (status) {
        case "Approved":
            return "bg-success";
        case "Pending":
            return "bg-warning text-dark";
        case "Rejected":
            return "bg-danger";
        case "Returned":
            return "bg-secondary";
        case "Cancelled":
            return "bg-dark";
        default:
            return "bg-secondary";
    }
}

function getStatusMessage(req) {
    switch (req.status) {
        case "Approved":
            return `Your request for "${req.bookTitle}" was approved.`;
        case "Rejected":
            return `Your request for "${req.bookTitle}" was rejected.`;
        case "Cancelled":
            return `Your request for "${req.bookTitle}" was cancelled.`;
        case "Returned":
            return `"${req.bookTitle}" has been marked as returned.`;
        default:
            return `Your request for "${req.bookTitle}" is pending review.`;
    }
}

function Navbar() {
    const navigate = useNavigate();

    const [username, setUsername] = useState(localStorage.getItem("username"));
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotif, setShowNotif] = useState(false);
    const notifRef = useRef(null);

    const storageKey = `booknest_seen_statuses_${username || "user"}`;

    useEffect(() => {
        const handleProfileUpdate = () => {
            setUsername(localStorage.getItem("username"));
        };

        window.addEventListener("profileUpdated", handleProfileUpdate);
        return () => window.removeEventListener("profileUpdated", handleProfileUpdate);
    }, []);

    useEffect(() => {
        if (!token) return;

        let isMounted = true;

        async function fetchNotifications() {
            try {
                const data = await getMyBorrowRequests();
                if (!isMounted || !Array.isArray(data)) return;

                let seenMap = {};
                try {
                    seenMap = JSON.parse(localStorage.getItem(storageKey) || "{}");
                } catch {
                    seenMap = {};
                }

                const sorted = [...data].sort((a, b) => b.id - a.id);

                const items = sorted.slice(0, 8).map((req) => {
                    const isUnread = seenMap[req.id] !== req.status;
                    return {
                        id: req.id,
                        bookTitle: req.bookTitle,
                        status: req.status,
                        message: getStatusMessage(req),
                        date: req.borrowDate
                            ? new Date(req.borrowDate).toLocaleDateString()
                            : "",
                        isUnread
                    };
                });

                setNotifications(items);
                setUnreadCount(items.filter((i) => i.isUnread).length);
            } catch (err) {
                console.error("Failed to fetch notifications:", err);
            }
        }

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 60000);

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, [token, storageKey]);

    useEffect(() => {
        function handleClickOutside(e) {
            if (notifRef.current && !notifRef.current.contains(e.target)) {
                setShowNotif(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const markAllAsRead = () => {
        const seenMap = {};
        notifications.forEach((n) => {
            seenMap[n.id] = n.status;
        });

        localStorage.setItem(storageKey, JSON.stringify(seenMap));
        setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
        setUnreadCount(0);
    };

    const handleNotificationClick = () => {
        markAllAsRead();
        setShowNotif(false);
        navigate("/borrow-requests");
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("role");

        navigate("/login");
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-booknest">

            <div className="container">

                <NavLink
                    className="navbar-brand"
                    to={role === "Admin" ? "/admin/dashboard" : "/"}
                >
                    <i className="bi bi-book-half me-2"></i>
                    BookNest
                </NavLink>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarNav"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarNav">

                    <ul className="navbar-nav me-auto">

                        {role === "Admin" && (
                            <>
                                <li className="nav-item">
                                    <NavLink
                                        to="/admin/dashboard"
                                        className={({ isActive }) =>
                                            isActive ? "nav-link active" : "nav-link"
                                        }
                                    >
                                        <i className="bi bi-speedometer2 me-1"></i>
                                        Dashboard
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/admin/borrow-requests"
                                        className={({ isActive }) =>
                                            isActive ? "nav-link active" : "nav-link"
                                        }
                                    >
                                        <i className="bi bi-shield-lock me-1"></i>
                                        Admin Requests
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {token && (
                            <>
                                {role !== "Admin" && (
                                    <li className="nav-item">
                                        <NavLink
                                            to="/"
                                            end
                                            className={({ isActive }) =>
                                                isActive ? "nav-link active" : "nav-link"
                                            }
                                        >
                                            <i className="bi bi-house-door me-1"></i>
                                            Home
                                        </NavLink>
                                    </li>
                                )}

                                <li className="nav-item">
                                    <NavLink
                                        to="/books"
                                        className={({ isActive }) =>
                                            isActive ? "nav-link active" : "nav-link"
                                        }
                                    >
                                        <i className="bi bi-journal-bookmark me-1"></i>
                                        Books
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/borrow-requests"
                                        className={({ isActive }) =>
                                            isActive ? "nav-link active" : "nav-link"
                                        }
                                    >
                                        <i className="bi bi-clipboard-check me-1"></i>
                                        My Requests
                                    </NavLink>
                                </li>

                                <li className="nav-item">
                                    <NavLink
                                        to="/borrow-history"
                                        className={({ isActive }) =>
                                            isActive ? "nav-link active" : "nav-link"
                                        }
                                    >
                                        <i className="bi bi-clock-history me-1"></i>
                                        {role === "Admin" ? "Borrow History" : "My History"}
                                    </NavLink>
                                </li>
                            </>
                        )}

                    </ul>

                    {token ? (
                        <div className="d-flex align-items-center gap-3">

                            {/* Notifications Bell */}
                            <div className="position-relative" ref={notifRef}>
                                <button
                                    type="button"
                                    className="btn btn-link text-light position-relative p-1"
                                    onClick={() => setShowNotif((prev) => !prev)}
                                    title="Request Status Notifications"
                                    style={{ textDecoration: "none" }}
                                >
                                    <i className="bi bi-bell fs-5"></i>
                                    {unreadCount > 0 && (
                                        <span
                                            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                                            style={{ fontSize: "0.65rem" }}
                                        >
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>

                                {showNotif && (
                                    <div
                                        className="dropdown-menu dropdown-menu-end show shadow border-0 p-0"
                                        style={{
                                            width: "320px",
                                            maxHeight: "400px",
                                            overflowY: "auto",
                                            position: "absolute",
                                            right: 0,
                                            top: "100%",
                                            marginTop: "0.5rem",
                                            zIndex: 1050
                                        }}
                                    >
                                        <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom bg-light">
                                            <span className="fw-bold small">Notifications</span>
                                            {unreadCount > 0 && (
                                                <button
                                                    type="button"
                                                    className="btn btn-link btn-sm p-0 text-decoration-none"
                                                    onClick={markAllAsRead}
                                                >
                                                    Mark all read
                                                </button>
                                            )}
                                        </div>

                                        {notifications.length === 0 ? (
                                            <div className="p-3 text-center text-muted small">
                                                No request updates yet.
                                            </div>
                                        ) : (
                                            notifications.map((item) => (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    className={`dropdown-item text-wrap py-2 px-3 border-bottom ${item.isUnread ? "bg-light" : ""
                                                        }`}
                                                    onClick={handleNotificationClick}
                                                >
                                                    <div className="d-flex justify-content-between align-items-center mb-1">
                                                        <span className={`badge ${getStatusBadgeClass(item.status)}`}>
                                                            {item.status}
                                                        </span>
                                                        <small className="text-muted">{item.date}</small>
                                                    </div>
                                                    <div className={`small ${item.isUnread ? "fw-semibold" : "text-muted"}`}>
                                                        {item.message}
                                                    </div>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>

                            <NavLink
                                to="/profile"
                                className="navbar-username text-decoration-none"
                                title="View Profile"
                            >
                                <i className="bi bi-person-circle me-2"></i>
                                {username || localStorage.getItem("username")}
                            </NavLink>

                            <button
                                className="btn login-btn"
                                onClick={handleLogout}
                            >
                                <i className="bi bi-box-arrow-right me-2"></i>
                                Logout
                            </button>

                        </div>
                    ) : (
                        <div className="d-flex gap-2">

                            <NavLink className="btn login-btn" to="/login">
                                Login
                            </NavLink>

                            <NavLink className="btn btn-outline-light" to="/register">
                                Register
                            </NavLink>

                        </div>
                    )}

                </div>

            </div>

        </nav>
    );
}

export default Navbar;