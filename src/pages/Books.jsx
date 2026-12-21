import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBooks, deleteBook } from "../services/bookService";
import "../styles/Books.css";
import BookCard from "../components/BookCard";
import LoadingSpinner from "../components/LoadingSpinner";

function Books() {

    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchTerm, setSearchTerm] = useState("");
    const [availableOnly, setAvailableOnly] = useState(false);
    const [sortBy, setSortBy] = useState("title-asc");

    // State for Delete Confirmation Modal
    const [deleteModalConfig, setDeleteModalConfig] = useState({
        isOpen: false,
        bookId: null,
        bookTitle: ""
    });

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const booksPerPage = 9;

    const role = localStorage.getItem("role");

    useEffect(() => {
        let active = true;

        async function fetchBooks() {
            try {
                const data = await getBooks();
                if (active) {
                    setBooks(data);
                }
            }
            catch (error) {
                console.error(error);
            }
            finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchBooks();

        return () => {
            active = false;
        };
    }, []);

    // Triggered when "Delete" button on a BookCard is clicked
    function openDeleteModal(id) {
        const bookToDelete = books.find(b => b.id === id);
        setDeleteModalConfig({
            isOpen: true,
            bookId: id,
            bookTitle: bookToDelete ? bookToDelete.title : "this book"
        });
    }

    // Close modal and clear state
    function closeDeleteModal() {
        setDeleteModalConfig({
            isOpen: false,
            bookId: null,
            bookTitle: ""
        });
    }

    // Executes the deletion after user confirms in the modal
    async function confirmDelete() {
        const id = deleteModalConfig.bookId;
        if (!id) return;

        try {

            await deleteBook(id);

            setBooks(currentBooks =>
                currentBooks.filter(book => book.id !== id)
            );

            closeDeleteModal();

        }
        catch (error) {

            console.error(error);

            alert(
                error.response?.data ||
                "Failed to delete book."
            );

            closeDeleteModal();

        }

    }

    const categories = [...new Set(books.map(book => book.category))];

    // 1. Filter books (category, search, availability)
    const filteredBooks = books.filter(book => {

        const matchesCategory =
            selectedCategory === "All" ||
            book.category === selectedCategory;

        const matchesSearch =
            book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
            book.category.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesAvailability =
            !availableOnly || book.isAvailable;

        return matchesCategory && matchesSearch && matchesAvailability;

    });

    // 2. Sort filtered books
    const sortedBooks = [...filteredBooks].sort((a, b) => {
        switch (sortBy) {
            case "title-asc":
                return (a.title || "").localeCompare(b.title || "");
            case "author-asc":
                return (a.author || "").localeCompare(b.author || "");
            case "year-newest":
                return (Number(b.publicationYear) || 0) - (Number(a.publicationYear) || 0);
            case "year-oldest":
                return (Number(a.publicationYear) || 0) - (Number(b.publicationYear) || 0);
            default:
                return 0;
        }
    });

    // 3. Pagination (with safe bounds so deleting last item on last page falls back)
    const totalPages = Math.ceil(sortedBooks.length / booksPerPage);
    const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages || 1);

    const indexOfLastBook = validCurrentPage * booksPerPage;
    const indexOfFirstBook = indexOfLastBook - booksPerPage;

    const currentBooks = sortedBooks.slice(
        indexOfFirstBook,
        indexOfLastBook
    );

    if (loading) {
        return (
            <LoadingSpinner text="Loading books..." />
        );
    }

    return (

        <div className="container my-5">

            {/* Header */}

            <div className="books-header shadow-sm rounded-4 p-4 mb-4">

                <div className="text-center">

                    <h1 className="fw-bold mb-2">
                        BookNest Library
                    </h1>

                    <p className="text-muted mb-3">
                        Discover your next favorite book. Browse by category or search by title, author, or genre.
                    </p>

                    {role === "Admin" && (

                        <Link
                            to="/books/add"
                            className="btn btn-success px-4"
                        >
                            <i className="bi bi-plus-circle me-2"></i>
                            Add Book
                        </Link>

                    )}

                </div>

            </div>

            {/* Search + Sort + Availability + Categories */}

            <div className="card shadow-sm border-0 rounded-4 mb-4">

                <div className="card-body">

                    <div className="row g-3 align-items-center">

                        <div className="col-12 col-md-6">
                            <div className="input-group">

                                <span className="input-group-text bg-white border-end-0">
                                    <i className="bi bi-search"></i>
                                </span>

                                <input
                                    type="text"
                                    className="form-control border-start-0"
                                    placeholder="Search books, authors or categories..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                />

                            </div>
                        </div>

                        <div className="col-12 col-sm-6 col-md-3">
                            <select
                                className="form-select"
                                aria-label="Sort books by"
                                value={sortBy}
                                onChange={(e) => {
                                    setSortBy(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="title-asc">Sort: Title (A–Z)</option>
                                <option value="author-asc">Sort: Author (A–Z)</option>
                                <option value="year-newest">Sort: Newest publication year</option>
                                <option value="year-oldest">Sort: Oldest publication year</option>
                            </select>
                        </div>

                        <div className="col-12 col-sm-6 col-md-3 d-flex justify-content-md-end">
                            <div className="form-check form-switch mb-0">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    role="switch"
                                    id="availableOnlySwitch"
                                    checked={availableOnly}
                                    onChange={(e) => {
                                        setAvailableOnly(e.target.checked);
                                        setCurrentPage(1);
                                    }}
                                />
                                <label
                                    className="form-check-label fw-semibold"
                                    htmlFor="availableOnlySwitch"
                                >
                                    Available only
                                </label>
                            </div>
                        </div>

                    </div>

                    <div className="category-buttons mt-4">

                        <button
                            className={`btn ${selectedCategory === "All"
                                ? "btn-dark"
                                : "btn-outline-dark"
                                }`}
                            onClick={() => {
                                setSelectedCategory("All");
                                setCurrentPage(1);
                            }}
                        >
                            All
                        </button>

                        {categories.map(category => (

                            <button
                                key={category}
                                className={`btn ${selectedCategory === category
                                    ? "btn-dark"
                                    : "btn-outline-dark"
                                    }`}
                                onClick={() => {
                                    setSelectedCategory(category);
                                    setCurrentPage(1);
                                }}
                            >
                                {category}
                            </button>

                        ))}

                    </div>

                </div>

            </div>

            {/* Books */}

            <div className="row">

                {currentBooks.length > 0 ? (

                    currentBooks.map(book => (

                        <BookCard
                            key={book.id}
                            id={book.id}
                            title={book.title}
                            author={book.author}
                            category={book.category}
                            year={book.publicationYear}
                            image={book.coverImageUrl}
                            isAvailable={book.isAvailable}
                            isAdmin={role === "Admin"}
                            onDelete={openDeleteModal}
                        />

                    ))

                ) : (

                    <div className="col-12 text-center py-5">

                        <h4 className="text-muted">
                            No books found
                        </h4>

                        <p className="text-secondary mb-0">
                            Try changing your search, category, or availability filter.
                        </p>

                    </div>

                )}

            </div>

            {/* Pagination */}

            {totalPages > 1 && (
                <nav className="mt-5">
                    <ul className="pagination justify-content-center">

                        <li className={`page-item ${validCurrentPage === 1 ? "disabled" : ""}`}>
                            <button
                                className="page-link"
                                onClick={() => setCurrentPage(validCurrentPage - 1)}
                            >
                                Previous
                            </button>
                        </li>

                        {[...Array(totalPages)].map((_, index) => (
                            <li
                                key={index}
                                className={`page-item ${validCurrentPage === index + 1 ? "active" : ""}`}
                            >
                                <button
                                    className="page-link"
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            </li>
                        ))}

                        <li className={`page-item ${validCurrentPage === totalPages ? "disabled" : ""}`}>
                            <button
                                className="page-link"
                                onClick={() => setCurrentPage(validCurrentPage + 1)}
                            >
                                Next
                            </button>
                        </li>

                    </ul>
                </nav>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModalConfig.isOpen && (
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
                                    Confirm Book Deletion
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={closeDeleteModal}
                                ></button>
                            </div>
                            <div className="modal-body py-4">
                                <p className="mb-0">
                                    Are you sure you want to permanently delete <strong>"{deleteModalConfig.bookTitle}"</strong>? This action cannot be undone.
                                </p>
                            </div>
                            <div className="modal-footer border-0">
                                <button
                                    type="button"
                                    className="btn btn-light"
                                    onClick={closeDeleteModal}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={confirmDelete}
                                >
                                    <i className="bi bi-trash me-1"></i>
                                    Delete Book
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>

    );
}

export default Books;