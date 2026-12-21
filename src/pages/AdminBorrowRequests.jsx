import { useEffect, useState } from "react";
import {
    getBorrowRequests,
    approveBorrowRequest,
    rejectBorrowRequest,
    returnBorrowRequest
} from "../services/borrowService";
import LoadingSpinner from "../components/LoadingSpinner";

function AdminBorrowRequests() {

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [statusFilter, setStatusFilter] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");

    // Pagination States
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // State for managing the confirmation modal
    const [modalConfig, setModalConfig] = useState({
        isOpen: false,
        requestId: null,
        actionType: null, // 'approve' | 'reject' | 'return'
        bookTitle: "",
        borrowerName: ""
    });

    async function fetchRequests(showSpinner = false) {
        if (showSpinner) {
            setRefreshing(true);
        }

        try {
            const data = await getBorrowRequests();
            setRequests(Array.isArray(data) ? data : []);
        }
        catch (error) {
            console.error(error);
        }
        finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    useEffect(() => {
        let active = true;

        const loadData = async () => {
            if (active) {
                await fetchRequests();
            }
        };

        loadData();

        return () => {
            active = false;
        };
    }, []);

    // Summary counts for dashboard KPI cards
    const totalCount = requests.length;
    const pendingCount = requests.filter((r) => r.status === "Pending").length;
    const approvedCount = requests.filter((r) => r.status === "Approved").length;
    const returnedCount = requests.filter((r) => r.status === "Returned").length;
    const rejectedCount = requests.filter((r) => r.status === "Rejected").length;
    const cancelledCount = requests.filter((r) => r.status === "Cancelled").length;

    const statusOptions = [
        "All",
        "Pending",
        "Approved",
        "Returned",
        "Rejected",
        "Cancelled"
    ];

    const getStatusCount = (status) => {
        if (status === "All") return totalCount;
        if (status === "Pending") return pendingCount;
        if (status === "Approved") return approvedCount;
        if (status === "Returned") return returnedCount;
        if (status === "Rejected") return rejectedCount;
        if (status === "Cancelled") return cancelledCount;
        return 0;
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case "Approved":
                return "bg-success";
            case "Rejected":
                return "bg-danger";
            case "Returned":
                return "bg-secondary";
            case "Cancelled":
                return "bg-dark";
            default:
                return "bg-warning text-dark";
        }
    };

    // Open confirmation modal instead of triggering immediately
    function openConfirmationModal(request, actionType) {
        setModalConfig({
            isOpen: true,
            requestId: request.id,
            actionType: actionType,
            bookTitle: request.bookTitle,
            borrowerName: request.borrowerName
        });
    }

    // Close modal and clear state
    function closeModal() {
        setModalConfig({
            isOpen: false,
            requestId: null,
            actionType: null,
            bookTitle: "",
            borrowerName: ""
        });
    }

    // Triggered upon confirming action inside the modal
    async function handleConfirmModalAction() {
        const { requestId, actionType } = modalConfig;

        if (actionType === "approve") {
            await handleApprove(requestId);
        } else if (actionType === "reject") {
            await handleReject(requestId);
        } else if (actionType === "return") {
            await handleReturn(requestId);
        }

        closeModal();
    }

    async function handleApprove(id) {
        try {
            await approveBorrowRequest(id);
            await fetchRequests();
        }
        catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ??
                "Failed to approve request."
            );
        }
    }

    async function handleReject(id) {
        try {
            await rejectBorrowRequest(id);
            await fetchRequests();
        }
        catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ??
                "Failed to reject request."
            );
        }
    }

    async function handleReturn(id) {
        try {
            await returnBorrowRequest(id);
            await fetchRequests();
        }
        catch (error) {
            console.error(error);
            alert(
                error.response?.data?.message ??
                "Failed to return book."
            );
        }
    }

    // --- Status Filter & Search Logic ---
    const filteredRequests = requests.filter((request) => {
        const matchesStatus = statusFilter === "All"
            ? true
            : request.status === statusFilter;

        const query = searchQuery.trim().toLowerCase();
        const matchesSearch = query === ""
            ? true
            : (request.bookTitle || "").toLowerCase().includes(query) ||
            (request.borrowerName || "").toLowerCase().includes(query) ||
            String(request.id).includes(query);

        return matchesStatus && matchesSearch;
    });

    const handleStatusFilterChange = (status) => {
        setStatusFilter(status);
        setCurrentPage(1);
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    // --- Pagination Logic ---
    const totalItems = filteredRequests.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
    const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

    const indexOfLastItem = validCurrentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentRequests = filteredRequests.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
        }
    };

    const handleItemsPerPageChange = (e) => {
        setItemsPerPage(Number(e.target.value));
        setCurrentPage(1);
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxPagesToShow = 5;

        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            if (validCurrentPage <= 3) {
                pages.push(1, 2, 3, 4, "...", totalPages);
            } else if (validCurrentPage >= totalPages - 2) {
                pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
            } else {
                pages.push(1, "...", validCurrentPage - 1, validCurrentPage, validCurrentPage + 1, "...", totalPages);
            }
        }
        return pages;
    };

    if (loading) {
        return (
            <LoadingSpinner text="Loading borrow requests..." />
        );
    }

    return (

        <div className="container my-5">

            {/* Dashboard Header */}
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold mb-1">
                        <i className="bi bi-speedometer2 me-2"></i>
                        Admin Borrow Request Dashboard
                    </h2>
                    <p className="text-muted mb-0">
                        Monitor, search, approve, reject, and process returned books from one place.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-dark btn-sm align-self-start align-self-md-center"
                    onClick={() => fetchRequests(true)}
                    disabled={refreshing}
                >
                    <i className={`bi bi-arrow-clockwise me-1 ${refreshing ? "spinner-border spinner-border-sm" : ""}`}></i>
                    {refreshing ? "Refreshing..." : "Refresh Data"}
                </button>
            </div>

            {/* KPI Summary Cards */}
            <div className="row g-3 mb-4">
                <div className="col-6 col-md-3">
                    <div
                        className={`card shadow-sm border-0 h-100 ${statusFilter === "All" ? "border-start border-4 border-dark" : ""}`}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleStatusFilterChange("All")}
                    >
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="text-muted small fw-semibold">Total Requests</span>
                                <i className="bi bi-collection text-dark"></i>
                            </div>
                            <h3 className="fw-bold mb-0">{totalCount}</h3>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-md-3">
                    <div
                        className={`card shadow-sm border-0 h-100 ${statusFilter === "Pending" ? "border-start border-4 border-warning" : ""}`}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleStatusFilterChange("Pending")}
                    >
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="text-muted small fw-semibold">Pending Review</span>
                                <i className="bi bi-hourglass-split text-warning"></i>
                            </div>
                            <h3 className="fw-bold mb-0 text-warning">{pendingCount}</h3>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-md-3">
                    <div
                        className={`card shadow-sm border-0 h-100 ${statusFilter === "Approved" ? "border-start border-4 border-success" : ""}`}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleStatusFilterChange("Approved")}
                    >
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="text-muted small fw-semibold">Currently Borrowed</span>
                                <i className="bi bi-book text-success"></i>
                            </div>
                            <h3 className="fw-bold mb-0 text-success">{approvedCount}</h3>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-md-3">
                    <div
                        className={`card shadow-sm border-0 h-100 ${statusFilter === "Returned" ? "border-start border-4 border-secondary" : ""}`}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleStatusFilterChange("Returned")}
                    >
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="text-muted small fw-semibold">Returned</span>
                                <i className="bi bi-check2-circle text-secondary"></i>
                            </div>
                            <h3 className="fw-bold mb-0 text-secondary">{returnedCount}</h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search & Status Filter Toolbar */}
            <div className="card shadow-sm border-0 mb-3">
                <div className="card-body d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
                    <div className="d-flex flex-wrap gap-2">
                        {statusOptions.map((status) => (
                            <button
                                key={status}
                                type="button"
                                className={`btn btn-sm ${statusFilter === status
                                    ? "btn-dark"
                                    : "btn-outline-dark"
                                    }`}
                                onClick={() => handleStatusFilterChange(status)}
                            >
                                {status}
                                <span className={`badge ms-2 ${statusFilter === status
                                    ? "bg-light text-dark"
                                    : "bg-secondary"
                                    }`}>
                                    {getStatusCount(status)}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="input-group input-group-sm" style={{ maxWidth: "320px" }}>
                        <span className="input-group-text bg-white">
                            <i className="bi bi-search text-muted"></i>
                        </span>
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search borrower, book, or ID..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => {
                                    setSearchQuery("");
                                    setCurrentPage(1);
                                }}
                            >
                                <i className="bi bi-x"></i>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Requests Table Card */}
            <div className="card shadow-sm border-0">
                <div className="card-body p-0">

                    {filteredRequests.length === 0 ? (

                        <div className="text-center py-5">
                            <i className="bi bi-journal-x display-4 text-secondary"></i>
                            <h5 className="mt-3">No borrow requests found</h5>
                            <p className="text-muted mb-0">
                                {searchQuery
                                    ? `No requests match "${searchQuery}".`
                                    : statusFilter === "All"
                                        ? "There are currently no borrow requests."
                                        : `There are currently no ${statusFilter.toLowerCase()} borrow requests.`}
                            </p>
                        </div>

                    ) : (

                        <>
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead className="table-dark">
                                        <tr>
                                            <th>ID</th>
                                            <th>Borrower</th>
                                            <th>Book</th>
                                            <th>Borrow Date</th>
                                            <th>Expected Return</th>
                                            <th>Status</th>
                                            <th className="text-center">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {currentRequests.map((request) => (
                                            <tr key={request.id}>
                                                <td>
                                                    <strong>#{request.id}</strong>
                                                </td>

                                                <td>{request.borrowerName}</td>

                                                <td className="fw-semibold">
                                                    {request.bookTitle}
                                                </td>

                                                <td>
                                                    {new Date(request.borrowDate).toLocaleDateString()}
                                                </td>

                                                <td>
                                                    {new Date(request.expectedReturnDate).toLocaleDateString()}
                                                </td>

                                                <td>
                                                    <span className={`badge ${getStatusBadgeClass(request.status)}`}>
                                                        {request.status}
                                                    </span>
                                                </td>

                                                <td className="text-center">
                                                    {request.status === "Pending" && (
                                                        <div className="d-flex justify-content-center gap-2">
                                                            <button
                                                                className="btn btn-success btn-sm"
                                                                onClick={() => openConfirmationModal(request, "approve")}
                                                            >
                                                                <i className="bi bi-check-lg me-1"></i>
                                                                Approve
                                                            </button>

                                                            <button
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() => openConfirmationModal(request, "reject")}
                                                            >
                                                                <i className="bi bi-x-lg me-1"></i>
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}

                                                    {request.status === "Approved" && (
                                                        <button
                                                            className="btn btn-primary btn-sm"
                                                            onClick={() => openConfirmationModal(request, "return")}
                                                        >
                                                            <i className="bi bi-arrow-return-left me-1"></i>
                                                            Mark Returned
                                                        </button>
                                                    )}

                                                    {(request.status === "Returned" ||
                                                        request.status === "Rejected" ||
                                                        request.status === "Cancelled") && (
                                                            <span className="text-muted small">
                                                                N/A
                                                            </span>
                                                        )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Integrated Pagination Footer */}
                            <div className="card-footer bg-white border-0 py-3 px-4 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
                                <div className="d-flex align-items-center">
                                    <span className="text-muted me-2 small">Show</span>
                                    <select
                                        className="form-select form-select-sm"
                                        value={itemsPerPage}
                                        onChange={handleItemsPerPageChange}
                                        style={{ width: "80px" }}
                                    >
                                        <option value={5}>5</option>
                                        <option value={10}>10</option>
                                        <option value={20}>20</option>
                                        <option value={50}>50</option>
                                    </select>
                                    <span className="text-muted ms-2 small">entries per page</span>
                                </div>

                                <div className="small text-muted">
                                    Showing <span className="fw-semibold">{totalItems === 0 ? 0 : indexOfFirstItem + 1}</span> to{" "}
                                    <span className="fw-semibold">{Math.min(indexOfLastItem, totalItems)}</span> of{" "}
                                    <span className="fw-semibold">{totalItems}</span> request{totalItems !== 1 && "s"}
                                </div>

                                {totalPages > 1 && (
                                    <nav aria-label="Table navigation">
                                        <ul className="pagination pagination-sm mb-0">
                                            <li className={`page-item ${validCurrentPage === 1 ? "disabled" : ""}`}>
                                                <button
                                                    className="page-link"
                                                    onClick={() => handlePageChange(validCurrentPage - 1)}
                                                >
                                                    <i className="bi bi-chevron-left"></i>
                                                </button>
                                            </li>

                                            {getPageNumbers().map((page, index) =>
                                                page === "..." ? (
                                                    <li key={`ellipsis-${index}`} className="page-item disabled">
                                                        <span className="page-link">...</span>
                                                    </li>
                                                ) : (
                                                    <li
                                                        key={page}
                                                        className={`page-item ${validCurrentPage === page ? "active" : ""}`}
                                                    >
                                                        <button
                                                            className="page-link"
                                                            onClick={() => handlePageChange(page)}
                                                        >
                                                            {page}
                                                        </button>
                                                    </li>
                                                )
                                            )}

                                            <li className={`page-item ${validCurrentPage === totalPages ? "disabled" : ""}`}>
                                                <button
                                                    className="page-link"
                                                    onClick={() => handlePageChange(validCurrentPage + 1)}
                                                >
                                                    <i className="bi bi-chevron-right"></i>
                                                </button>
                                            </li>
                                        </ul>
                                    </nav>
                                )}
                            </div>
                        </>

                    )}

                </div>
            </div>

            {/* Confirmation Modal */}
            {modalConfig.isOpen && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header">
                                <h5 className="fw-bold m-0">
                                    <i
                                        className={`bi ${modalConfig.actionType === "approve"
                                                ? "bi-check-circle text-success"
                                                : modalConfig.actionType === "reject"
                                                    ? "bi-exclamation-triangle text-danger"
                                                    : "bi-arrow-return-left text-primary"
                                            } me-2`}
                                    ></i>
                                    Confirm Action
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={closeModal}
                                ></button>
                            </div>
                            <div className="modal-body py-4">
                                <p className="mb-0">
                                    Are you sure you want to{" "}
                                    <strong>
                                        {modalConfig.actionType === "return"
                                            ? "mark as returned"
                                            : modalConfig.actionType}
                                    </strong>{" "}
                                    the borrow request for <strong>"{modalConfig.bookTitle}"</strong> by{" "}
                                    <strong>{modalConfig.borrowerName}</strong>?
                                </p>
                            </div>
                            <div className="modal-footer border-0">
                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={closeModal}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className={`btn ${modalConfig.actionType === "approve"
                                            ? "btn-success"
                                            : modalConfig.actionType === "reject"
                                                ? "btn-danger"
                                                : "btn-primary"
                                        }`}
                                    onClick={handleConfirmModalAction}
                                >
                                    {modalConfig.actionType === "approve"
                                        ? "Confirm Approval"
                                        : modalConfig.actionType === "reject"
                                            ? "Confirm Rejection"
                                            : "Confirm Return"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>

    );
}

export default AdminBorrowRequests;