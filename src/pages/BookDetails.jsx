import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getBookById } from "../services/bookService";
import LoadingSpinner from "../components/LoadingSpinner";

function BookDetails() {

    const { id } = useParams();

    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);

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

        <div className="container py-5">

            <div className="row justify-content-center">

                <div className="col-lg-10">

                    <div className="card shadow border-0">

                        <div className="row g-0">

                            <div className="col-md-4">

                                <img
                                    src={book.coverImageUrl || "/default-book.png"}
                                    alt={book.title}
                                    className="img-fluid rounded-start h-100"
                                    style={{ objectFit: "cover" }}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "/default-book.png";
                                    }}
                                />

                            </div>

                            <div className="col-md-8">

                                <div className="card-body p-4">

                                    <h2 className="fw-bold">
                                        {book.title}
                                    </h2>

                                    <h5 className="text-muted mb-4">
                                        {book.author}
                                    </h5>

                                    <p>
                                        <strong>Category:</strong> {book.category}
                                    </p>

                                    <p>
                                        <strong>Publication Year:</strong> {book.publicationYear}
                                    </p>

                                    <p>
                                        <strong>ISBN:</strong> {book.isbn}
                                    </p>

                                    <p>
                                        <strong>Status:</strong>{" "}
                                        <span
                                            className={`badge ${book.isAvailable
                                                ? "bg-success"
                                                : "bg-danger"
                                                }`}
                                        >
                                            {book.isAvailable
                                                ? "Available"
                                                : "Borrowed"}
                                        </span>
                                    </p>

                                    <div className="d-flex gap-3 mt-4">

                                        {book.isAvailable ? (
                                            <Link
                                                to={`/borrow/${book.id}`}
                                                className="btn btn-success"
                                            >
                                                Borrow Book
                                            </Link>
                                        ) : (
                                            <button
                                                type="button"
                                                className="btn btn-secondary"
                                                disabled
                                            >
                                                Borrow Book
                                            </button>
                                        )}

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

                    </div>

                </div>

            </div>

        </div>

    );
}

export default BookDetails;