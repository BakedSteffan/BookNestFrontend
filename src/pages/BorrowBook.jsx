import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getBookById } from "../services/bookService";
import { createBorrowRequest } from "../services/borrowService";
import LoadingSpinner from "../components/LoadingSpinner";

function BorrowBook() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expectedReturnDate, setExpectedReturnDate] = useState("");

    // Calculate today's date in YYYY-MM-DD format for input validation
    const today = new Date().toISOString().split("T")[0];

    useEffect(() => {

        let active = true;

        async function fetchBook() {

            try {

                const data = await getBookById(id);

                if (active) {
                    setBook(data);
                }

            }
            catch (error) {

                console.error(error);

                if (active) {
                    setBook(null);
                }

            }
            finally {

                if (active) {
                    setLoading(false);
                }

            }

        }

        fetchBook();

        return () => {
            active = false;
        };

    }, [id]);

    const handleBorrow = async () => {

        if (!book || !book.isAvailable) {
            alert("This book is currently borrowed and cannot be requested.");
            return;
        }

        // Extra client-side validation check before API call
        if (expectedReturnDate < today) {
            alert("Expected return date cannot be in the past.");
            return;
        }

        try {

            await createBorrowRequest({

                bookId: book.id,

                expectedReturnDate: expectedReturnDate

            });

            alert("Borrow request submitted successfully!");

            navigate("/borrow-requests");

        }
        catch (error) {

            console.error(error);

            alert(
                error.response?.data?.message ??
                "Failed to submit borrow request."
            );

        }

    };

    if (loading) {
        return (
            <LoadingSpinner text="Loading book..." />
        );
    }

    if (!book) {
        return (
            <div className="container py-5 text-center">
                <div className="card shadow-sm border-0 rounded-4 p-5 mx-auto" style={{ maxWidth: "500px" }}>
                    <h2 className="fw-bold text-muted mb-3">Book not found</h2>
                    <p className="text-secondary mb-4">
                        The book you are looking for does not exist or may have been removed.
                    </p>
                    <Link to="/books" className="btn btn-outline-secondary">
                        Back to Books
                    </Link>
                </div>
            </div>
        );
    }

    return (

        <div className="container my-5">

            <div className="row">

                <div className="col-md-4">

                    <img
                        src={book.coverImageUrl || "/default-book.png"}
                        alt={book.title}
                        className="img-fluid rounded shadow"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/default-book.png";
                        }}
                    />

                </div>

                <div className="col-md-8">

                    <h2>{book.title}</h2>

                    <p>
                        <strong>Author:</strong> {book.author}
                    </p>

                    <p>
                        <strong>Category:</strong> {book.category}
                    </p>

                    <p>
                        <strong>Published:</strong> {book.publicationYear}
                    </p>

                    <p>
                        <strong>Status:</strong>{" "}
                        {book.isAvailable ? "Available" : "Unavailable"}
                    </p>

                    {!book.isAvailable && (
                        <div className="alert alert-warning mt-3" role="alert">
                            This book is currently borrowed and cannot be requested.
                        </div>
                    )}

                    <div className="mt-4">

                        <label className="form-label">
                            Expected Return Date
                        </label>

                        <input
                            type="date"
                            className="form-control"
                            value={expectedReturnDate}
                            min={today}
                            disabled={!book.isAvailable}
                            onChange={(e) => setExpectedReturnDate(e.target.value)}
                        />

                    </div>

                    <div className="d-flex gap-3 mt-4">
                        <button
                            className="btn btn-success"
                            onClick={handleBorrow}
                            disabled={!book.isAvailable || !expectedReturnDate}
                        >
                            Submit Borrow Request
                        </button>

                        <Link
                            to="/books"
                            className="btn btn-outline-secondary"
                        >
                            Back to Books
                        </Link>
                    </div>

                </div>

            </div>

        </div>

    );
}

export default BorrowBook;