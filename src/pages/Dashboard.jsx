import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import api from "../services/api";
import { getBorrowRequests } from "../services/borrowService";

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
}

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

function Dashboard() {
    const [requests, setRequests] = useState([]);
    const [totalBooks, setTotalBooks] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const username = localStorage.getItem("username") || "Admin";
    const firstName = username.trim().split(/\s+/)[0];

    useEffect(() => {
        let isMounted = true;

        async function loadDashboardData() {
            try {
                const [requestsRes, booksRes] = await Promise.allSettled([
                    getBorrowRequests(),
                    api.get("/Books")
                ]);

                if (!isMounted) return;

                if (requestsRes.status === "fulfilled" && Array.isArray(requestsRes.value)) {
                    setRequests(requestsRes.value);
                } else {
                    setError("Could not load borrow requests.");
                }

                if (booksRes.status === "fulfilled" && Array.isArray(booksRes.value?.data)) {
                    setTotalBooks(booksRes.value.data.length);
                }
            } catch (err) {
                if (!isMounted) return;
                console.error(err);
                setError("Failed to load dashboard data.");
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadDashboardData();

        return () => {
            isMounted = false;
        };
    }, []);

    const stats = useMemo(() => {
        const counts = {
            Pending: 0,
            Approved: 0,
            Returned: 0,
            Rejected: 0,
            Cancelled: 0
        };

        requests.forEach((req) => {
            if (Object.prototype.hasOwnProperty.call(counts, req.status)) {
                counts[req.status] += 1;
            }
        });

        return {
            totalRequests: requests.length,
            pending: counts.Pending,
            approved: counts.Approved,
            returned: counts.Returned,
            rejected: counts.Rejected,
            cancelled: counts.Cancelled,
            closed: counts.Rejected + counts.Cancelled
        };
    }, [requests]);

    const donutStyle = useMemo(() => {
        const total = stats.totalRequests;
        if (total === 0) {
            return { background: "#E9ECEF" };
        }

        const pPending = (stats.pending / total) * 100;
        const pApproved = pPending + (stats.approved / total) * 100;
        const pReturned = pApproved + (stats.returned / total) * 100;
        const pRejected = pReturned + (stats.rejected / total) * 100;

        return {
            background: `conic-gradient(
                #F59E0B 0% ${pPending}%,
                #198754 ${pPending}% ${pApproved}%,
                #6C757D ${pApproved}% ${pReturned}%,
                #DC3545 ${pReturned}% ${pRejected}%,
                #212529 ${pRejected}% 100%
            )`
        };
    }, [stats]);

    const recentRequests = useMemo(() => {
        return [...requests].sort((a, b) => b.id - a.id).slice(0, 5);
    }, [requests]);

    const todayLabel = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });

    if (loading) {
        return (
            <div className="container my-5 text-center py-5">
                <div className="spinner-border" style={{ color: "#5C3D2E" }} role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 text-muted">Loading dashboard...</p>
            </div>
        );
    }

    const statCards = [
        {
            label: "Total Books",
            value: totalBooks,
            icon: "bi-journal-bookmark",
            bg: "#E8F4FD",
            color: "#0D6EFD"
        },
        {
            label: "Total Requests",
            value: stats.totalRequests,
            icon: "bi-clipboard-data",
            bg: "#F1F3F5",
            color: "#495057"
        },
        {
            label: "Pending",
            value: stats.pending,
            icon: "bi-clock-history",
            bg: "#FFF3CD",
            color: "#B45309"
        },
        {
            label: "Approved",
            value: stats.approved,
            icon: "bi-check-circle",
            bg: "#D1E7DD",
            color: "#198754"
        },
        {
            label: "Returned",
            value: stats.returned,
            icon: "bi-arrow-return-left",
            bg: "#E2E3E5",
            color: "#495057"
        },
        {
            label: "Rejected / Cancelled",
            value: stats.closed,
            icon: "bi-x-circle",
            bg: "#F8D7DA",
            color: "#DC3545"
        }
    ];

    const legendItems = [
        { label: "Pending", count: stats.pending, color: "#F59E0B" },
        { label: "Approved", count: stats.approved, color: "#198754" },
        { label: "Returned", count: stats.returned, color: "#6C757D" },
        { label: "Rejected", count: stats.rejected, color: "#DC3545" },
        { label: "Cancelled", count: stats.cancelled, color: "#212529" }
    ];

    return (
        <div className="container my-4 my-md-5">

            {/* Page Title */}
            <div className="mb-3">
                <h2 className="fw-bold mb-1" style={{ color: "#2B1E17" }}>
                    Dashboard
                </h2>
                <p className="text-muted small mb-0">{todayLabel}</p>
            </div>

            {/* 1. Dark Welcome Banner */}
            <div
                className="rounded-4 p-4 p-md-5 mb-4 shadow-sm d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3"
                style={{ backgroundColor: "#1E2126" }}
            >
                <div>
                    <div
                        className="small fw-semibold text-uppercase mb-2"
                        style={{ color: "#C89B3C", letterSpacing: "0.08em" }}
                    >
                        <i className="bi bi-speedometer2 me-2"></i>
                        Overview
                    </div>
                    <h1 className="fw-bold text-white mb-2">
                        {getGreeting()}, {firstName}
                    </h1>
                    <p className="text-white-50 mb-0">
                        Welcome back! Here is what is happening in BookNest today.
                    </p>
                </div>

                <div className="d-flex flex-wrap gap-2">
                    <NavLink
                        to="/admin/borrow-requests"
                        className="btn fw-semibold px-3 py-2"
                        style={{
                            backgroundColor: "#C89B3C",
                            color: "#1E2126",
                            border: "none"
                        }}
                    >
                        <i className="bi bi-clipboard-check me-2"></i>
                        Manage Requests
                    </NavLink>
                    <NavLink
                        to="/books"
                        className="btn btn-outline-light px-3 py-2"
                    >
                        <i className="bi bi-journal-bookmark me-2"></i>
                        Browse Books
                    </NavLink>
                </div>
            </div>

            {error && (
                <div className="alert alert-danger py-2 px-3 small mb-4" role="alert">
                    <i className="bi bi-exclamation-circle me-2"></i>
                    {error}
                </div>
            )}

            {/* 2. KPI Stat Cards */}
            <div className="row g-3 mb-4">
                {statCards.map((card) => (
                    <div className="col-6 col-md-4" key={card.label}>
                        <div className="card border-0 shadow-sm rounded-4 h-100">
                            <div className="card-body d-flex justify-content-between align-items-center p-3 p-md-4">
                                <div>
                                    <div
                                        className="text-muted text-uppercase fw-semibold mb-1"
                                        style={{ fontSize: "0.72rem", letterSpacing: "0.05em" }}
                                    >
                                        {card.label}
                                    </div>
                                    <div className="h3 fw-bold mb-0" style={{ color: "#2B1E17" }}>
                                        {card.value}
                                    </div>
                                </div>
                                <div
                                    className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{
                                        width: "46px",
                                        height: "46px",
                                        backgroundColor: card.bg,
                                        color: card.color
                                    }}
                                >
                                    <i className={`bi ${card.icon} fs-5`}></i>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* 3. Donut Chart + 4. Recent Requests Table */}
            <div className="row g-4">

                {/* Request Status Donut Chart */}
                <div className="col-lg-5">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-4 d-flex flex-column">
                            <h5 className="fw-bold mb-4" style={{ color: "#2B1E17" }}>
                                Request Status
                            </h5>

                            <div className="d-flex justify-content-center align-items-center my-2">
                                <div
                                    className="rounded-circle position-relative d-flex align-items-center justify-content-center"
                                    style={{
                                        width: "190px",
                                        height: "190px",
                                        ...donutStyle
                                    }}
                                >
                                    <div
                                        className="rounded-circle bg-white d-flex flex-column align-items-center justify-content-center shadow-sm"
                                        style={{ width: "120px", height: "120px" }}
                                    >
                                        <span className="h3 fw-bold mb-0" style={{ color: "#2B1E17" }}>
                                            {stats.totalRequests}
                                        </span>
                                        <small className="text-muted">Total</small>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 pt-2 border-top">
                                <div className="row g-2">
                                    {legendItems.map((item) => (
                                        <div className="col-6 d-flex align-items-center justify-content-between small" key={item.label}>
                                            <div className="d-flex align-items-center gap-2">
                                                <span
                                                    className="rounded-circle d-inline-block"
                                                    style={{
                                                        width: "10px",
                                                        height: "10px",
                                                        backgroundColor: item.color
                                                    }}
                                                ></span>
                                                <span className="text-muted">{item.label}</span>
                                            </div>
                                            <span className="fw-semibold" style={{ color: "#2B1E17" }}>
                                                {item.count}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Borrow Requests */}
                <div className="col-lg-7">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-4 d-flex flex-column">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="fw-bold mb-0" style={{ color: "#2B1E17" }}>
                                    Recent Borrow Requests
                                </h5>
                                <NavLink
                                    to="/admin/borrow-requests"
                                    className="small fw-semibold text-decoration-none"
                                    style={{ color: "#5C3D2E" }}
                                >
                                    View all
                                </NavLink>
                            </div>

                            {recentRequests.length === 0 ? (
                                <div className="text-center py-5 text-muted">
                                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                                    No borrow requests yet.
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light">
                                            <tr className="small text-muted text-uppercase">
                                                <th>Borrower</th>
                                                <th>Book</th>
                                                <th>Date</th>
                                                <th className="text-end">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {recentRequests.map((req) => (
                                                <tr key={req.id}>
                                                    <td className="fw-semibold">
                                                        {req.borrowerName || "Unknown"}
                                                    </td>
                                                    <td className="text-muted">
                                                        {req.bookTitle}
                                                    </td>
                                                    <td className="small text-muted">
                                                        {req.borrowDate
                                                            ? new Date(req.borrowDate).toLocaleDateString()
                                                            : "-"}
                                                    </td>
                                                    <td className="text-end">
                                                        <span className={`badge ${getStatusBadgeClass(req.status)}`}>
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Dashboard;