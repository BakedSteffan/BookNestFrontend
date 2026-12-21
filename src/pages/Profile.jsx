import { useEffect, useState } from "react";
import { getProfile, updateProfile } from "../services/authService";

function getInitials(name) {
    if (!name) return "U";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function Profile() {
    const [profile, setProfile] = useState({
        username: "",
        email: "",
        contactNumber: "",
        role: ""
    });

    const [form, setForm] = useState({
        username: "",
        email: "",
        contactNumber: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function fetchProfile() {
            try {
                const data = await getProfile();
                if (!isMounted) return;

                const loaded = {
                    username: data.username || "",
                    email: data.email || "",
                    contactNumber: data.contactNumber || "",
                    role: data.role || "Member"
                };

                setProfile(loaded);
                setForm({
                    username: loaded.username,
                    email: loaded.email,
                    contactNumber: loaded.contactNumber
                });
            } catch (err) {
                if (!isMounted) return;
                console.error(err);
                setError(err.response?.data?.message || "Failed to load profile.");
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        fetchProfile();

        return () => {
            isMounted = false;
        };
    }, []);

    const hasChanges =
        form.username.trim() !== (profile.username || "").trim() ||
        form.email.trim() !== (profile.email || "").trim() ||
        form.contactNumber.trim() !== (profile.contactNumber || "").trim();

    const handleChange = (e) => {
        setSuccess("");
        setError("");
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleReset = () => {
        setError("");
        setSuccess("");
        setForm({
            username: profile.username || "",
            email: profile.email || "",
            contactNumber: profile.contactNumber || ""
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!hasChanges) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const data = await updateProfile(form);

            const updated = {
                username: data.username || "",
                email: data.email || "",
                contactNumber: data.contactNumber || "",
                role: data.role || profile.role
            };

            setProfile(updated);
            setForm({
                username: updated.username,
                email: updated.email,
                contactNumber: updated.contactNumber
            });

            localStorage.setItem("username", updated.username);
            window.dispatchEvent(new Event("profileUpdated"));

            setSuccess(data.message || "Profile updated successfully.");
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border" style={{ color: "#5C3D2E" }} role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3 text-muted">Loading profile...</p>
            </div>
        );
    }

    const todayLabel = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    });

    return (
        <div className="row justify-content-center">
            <div className="col-lg-7 col-md-9">

                {/* Page Heading */}
                <div className="mb-4">
                    <h2 className="fw-bold mb-1" style={{ color: "#2B1E17" }}>
                        My Profile
                    </h2>
                    <p className="text-muted small mb-0">{todayLabel}</p>
                </div>

                {/* Main Card */}
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">

                    {/* Card Section Header */}
                    <div className="bg-white border-bottom px-4 py-3 d-flex align-items-center gap-2">
                        <i className="bi bi-person-fill fs-5" style={{ color: "#C89B3C" }}></i>
                        <span className="fw-bold" style={{ color: "#2B1E17" }}>
                            Profile Details
                        </span>
                    </div>

                    <div className="card-body p-4">

                        {/* Dark Banner */}
                        <div
                            className="rounded-3 p-3 px-4 mb-4 d-flex align-items-center gap-3"
                            style={{ backgroundColor: "#1E2126" }}
                        >
                            <div
                                className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                                style={{
                                    width: "56px",
                                    height: "56px",
                                    backgroundColor: "#C89B3C",
                                    color: "#1E2126",
                                    fontSize: "1.2rem"
                                }}
                            >
                                {getInitials(profile.username)}
                            </div>
                            <div className="text-truncate">
                                <h5 className="fw-bold text-white mb-1 text-truncate">
                                    {profile.username || "BookNest User"}
                                </h5>
                                <div className="small fw-medium" style={{ color: "#C89B3C" }}>
                                    {profile.role || "Member"}
                                </div>
                            </div>
                        </div>

                        {/* Alerts */}
                        {error && (
                            <div className="alert alert-danger py-2 px-3 small" role="alert">
                                <i className="bi bi-exclamation-circle me-2"></i>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="alert alert-success py-2 px-3 small" role="alert">
                                <i className="bi bi-check-circle me-2"></i>
                                {success}
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit}>

                            <div className="mb-3">
                                <label className="form-label fw-semibold small" style={{ color: "#2B1E17" }}>
                                    Email Address
                                </label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light text-muted">
                                        <i className="bi bi-envelope"></i>
                                    </span>
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                        required
                                    />
                                </div>
                                <div className="form-text">
                                    Used for signing in to your BookNest account.
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold small" style={{ color: "#2B1E17" }}>
                                    Full Name / Username
                                </label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light text-muted">
                                        <i className="bi bi-person"></i>
                                    </span>
                                    <input
                                        type="text"
                                        name="username"
                                        className="form-control"
                                        value={form.username}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                        maxLength={50}
                                        required
                                    />
                                </div>
                                <div className="form-text">
                                    Your borrow requests and history will show this name.
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-semibold small" style={{ color: "#2B1E17" }}>
                                    Contact Number
                                </label>
                                <div className="input-group">
                                    <span className="input-group-text bg-light text-muted">
                                        <i className="bi bi-telephone"></i>
                                    </span>
                                    <input
                                        type="text"
                                        name="contactNumber"
                                        className="form-control"
                                        value={form.contactNumber}
                                        onChange={handleChange}
                                        placeholder="e.g. 09171234567"
                                        maxLength={20}
                                    />
                                </div>
                                <div className="form-text">
                                    Optional — helps the library reach you about your requests.
                                </div>
                            </div>

                            <div className="d-flex justify-content-end gap-2 pt-2 border-top">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary px-4"
                                    onClick={handleReset}
                                    disabled={!hasChanges || saving}
                                >
                                    Reset
                                </button>
                                <button
                                    type="submit"
                                    className="btn px-4 fw-semibold"
                                    style={{
                                        backgroundColor: hasChanges ? "#5C3D2E" : "#D6C9BE",
                                        borderColor: hasChanges ? "#5C3D2E" : "#D6C9BE",
                                        color: "#FFFFFF"
                                    }}
                                    disabled={!hasChanges || saving}
                                >
                                    {saving ? (
                                        <>
                                            <span
                                                className="spinner-border spinner-border-sm me-2"
                                                role="status"
                                                aria-hidden="true"
                                            ></span>
                                            Saving...
                                        </>
                                    ) : (
                                        "Save Changes"
                                    )}
                                </button>
                            </div>

                        </form>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Profile;