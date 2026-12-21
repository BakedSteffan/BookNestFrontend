import { useEffect, useState } from "react";
import { getProfile, updateProfile } from "../services/authService";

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
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function fetchProfile() {
            try {
                const data = await getProfile();
                if (!isMounted) return;

                setProfile(data);
                setForm({
                    username: data.username || "",
                    email: data.email || "",
                    contactNumber: data.contactNumber || ""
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

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleEditClick = () => {
        setSuccess("");
        setError("");
        setForm({
            username: profile.username || "",
            email: profile.email || "",
            contactNumber: profile.contactNumber || ""
        });
        setIsEditing(true);
    };

    const handleCancel = () => {
        setError("");
        setForm({
            username: profile.username || "",
            email: profile.email || "",
            contactNumber: profile.contactNumber || ""
        });
        setIsEditing(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const data = await updateProfile(form);

            setProfile({
                username: data.username,
                email: data.email,
                contactNumber: data.contactNumber || "",
                role: data.role
            });

            localStorage.setItem("username", data.username);
            window.dispatchEvent(new Event("profileUpdated"));

            setSuccess(data.message || "Profile updated successfully.");
            setIsEditing(false);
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

    return (
        <div className="row justify-content-center">
            <div className="col-lg-7 col-md-9">
                <div className="card shadow-sm border-0 rounded-4">
                    <div className="card-body p-4 p-md-5">

                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div className="d-flex align-items-center gap-3">
                                <i
                                    className="bi bi-person-circle"
                                    style={{ fontSize: "2.8rem", color: "#5C3D2E" }}
                                ></i>
                                <div>
                                    <h2 className="fw-bold mb-0" style={{ color: "#5C3D2E" }}>
                                        My Profile
                                    </h2>
                                    <span className="badge bg-secondary mt-1">
                                        {profile.role || "Member"}
                                    </span>
                                </div>
                            </div>

                            {!isEditing && (
                                <button
                                    type="button"
                                    className="btn"
                                    style={{ backgroundColor: "#5C3D2E", color: "white" }}
                                    onClick={handleEditClick}
                                >
                                    <i className="bi bi-pencil-square me-2"></i>
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        {error && (
                            <div className="alert alert-danger" role="alert">
                                <i className="bi bi-exclamation-circle me-2"></i>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="alert alert-success" role="alert">
                                <i className="bi bi-check-circle me-2"></i>
                                {success}
                            </div>
                        )}

                        {!isEditing ? (
                            <div className="list-group list-group-flush">
                                <div className="list-group-item px-0 py-3">
                                    <small className="text-muted d-block">Full Name / Username</small>
                                    <span className="fs-5 fw-semibold">{profile.username || "Not set"}</span>
                                </div>
                                <div className="list-group-item px-0 py-3">
                                    <small className="text-muted d-block">Email Address</small>
                                    <span className="fs-5">{profile.email || "Not set"}</span>
                                </div>
                                <div className="list-group-item px-0 py-3">
                                    <small className="text-muted d-block">Contact Number</small>
                                    <span className="fs-5">
                                        {profile.contactNumber ? profile.contactNumber : (
                                            <span className="text-muted fst-italic">Not provided</span>
                                        )}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Full Name / Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        className="form-control"
                                        value={form.username}
                                        onChange={handleChange}
                                        maxLength={50}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-control"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">Contact Number</label>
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

                                <div className="d-flex gap-2">
                                    <button
                                        type="submit"
                                        className="btn"
                                        style={{ backgroundColor: "#5C3D2E", color: "white" }}
                                        disabled={saving}
                                    >
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={handleCancel}
                                        disabled={saving}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;