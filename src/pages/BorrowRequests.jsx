import { useEffect, useState } from "react";
import { getMyBorrowRequests, cancelBorrowRequest } from "../services/borrowService";
import LoadingSpinner from "../components/LoadingSpinner";

function BorrowRequests() {

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    // State for Cancel Confirmation Modal
    const [cancelModalConfig, setCancelModalConfig] = useState({
        isOpen: false,
        requestId: null,
        bookTitle: ""
    });

    useEffect(() => {

        async function fetchRequests() {

            try {

                const data = await getMyBorrowRequests();
                setRequests(data);

            }
            catch (error) {

                console.error(error);

            }
            finally {

                setLoading(false);

            }

        }

        fetchRequests();

    }, []);

    function openCancelModal(request) {
        setCancelModalConfig({
            isOpen: true,
            requestId: request.id,
            bookTitle: request.bookTitle
        });
    }

    function closeCancelModal() {
        setCancelModalConfig({
            isOpen: false,
            requestId: null,
            bookTitle: ""
        });
    }

    async function confirmCancel() {
        const id = cancelModalConfig.requestId;
        if (!id) return;

        try {
            await cancelBorrowRequest(id);

            setRequests(currentRequests =>
                currentRequests.map(req =>
                    req.id === id ? { ...req, status: "Cancelled" } : req
                )
            );

            closeCancelModal();
        }
        catch (error) {
            console.error(error);

            alert(
                error.response?.data?.message ||
                error.response?.data ||
                "Failed to cancel borrow request."
            );

            closeCancelModal();
        }
    }

    if (loading) {
        return (
            <LoadingSpinner text="Loading borrow requests..." />
        );
    }

    return (

        <div className="container my-5">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>

                    <h2 className="fw-bold mb-1">
                        <i className="bi bi-clipboard-check me-2"></i>
                        My Borrow Requests
                    </h2>

                    <p className="text-muted mb-0">
                        Track the status of your borrowing requests.
                    </p>

                </div>

                <div className="card shadow-sm border-0">

                    <div className="card-body text-center px-4 py-3">

                        <h4 className="fw-bold mb-0">
                            {requests.length}
                        </h4>

                        <small className="text-muted">
                            Request{requests.length !== 1 && "s"}
                        </small>

                    </div>

                </div>

            </div>

            <div className="card shadow-sm border-0">

                <div className="card-body p-0">

                    {requests.length === 0 ? (

                        <div className="text-center py-5">

                            <i className="bi bi-journal-x display-4 text-secondary"></i>

                            <h5 className="mt-3">
                                No borrow requests found
                            </h5>

                            <p className="text-muted mb-0">
                                You haven't submitted any borrow requests yet.
                            </p>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table table-hover align-middle mb-0">

                                <thead className="table-dark">

                                    <tr>

                                        <th>Book</th>
                                        <th>Borrow Date</th>
                                        <th>Expected Return</th>
                                        <th>Status</th>
                                        <th className="text-end">Action</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {requests.map(request => (

                                        <tr key={request.id}>

                                            <td className="fw-semibold">
                                                {request.bookTitle}
                                            </td>

                                            <td>
                                                {new Date(
                                                    request.borrowDate
                                                ).toLocaleDateString()}
                                            </td>

                                            <td>
                                                {new Date(
                                                    request.expectedReturnDate
                                                ).toLocaleDateString()}
                                            </td>

                                            <td>

                                                {request.status === "Approved" && (
                                                    <span className="badge bg-success">
                                                        Approved
                                                    </span>
                                                )}

                                                {request.status === "Pending" && (
                                                    <span className="badge bg-warning text-dark">
                                                        Pending
                                                    </span>
                                                )}

                                                {request.status === "Rejected" && (
                                                    <span className="badge bg-danger">
                                                        Rejected
                                                    </span>
                                                )}

                                                {request.status === "Returned" && (
                                                    <span className="badge bg-secondary">
                                                        Returned
                                                    </span>
                                                )}

                                                {request.status === "Cancelled" && (
                                                    <span className="badge bg-dark">
                                                        Cancelled
                                                    </span>
                                                )}

                                            </td>

                                            <td className="text-end">
                                                {request.status === "Pending" ? (
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => openCancelModal(request)}
                                                    >
                                                        Cancel
                                                    </button>
                                                ) : (
                                                    <span className="text-muted small">-</span>
                                                )}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            {/* Cancel Confirmation Modal */}
            {cancelModalConfig.isOpen && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold text-danger m-0">
                                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                                    Cancel Borrow Request
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={closeCancelModal}
                                ></button>
                            </div>
                            <div className="modal-body py-4">
                                <p className="mb-0">
                                    Are you sure you want to cancel your borrow request for <strong>"{cancelModalConfig.bookTitle}"</strong>?
                                </p>
                            </div>
                            <div className="modal-footer border-0">
                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={closeCancelModal}
                                >
                                    Keep Request
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={confirmCancel}
                                >
                                    Yes, Cancel Request
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>

    );
}

export default BorrowRequests;