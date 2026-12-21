import api from "./api";

export async function register(user) {
    const response = await api.post("/Auth/register", user);
    return response.data;
}

export async function login(user) {
    const response = await api.post("/Auth/login", user);
    return response.data;
}

export async function getProfile() {
    const response = await api.get("/Auth/profile");
    return response.data;
}

export async function updateProfile(profile) {
    const response = await api.put("/Auth/profile", profile);
    return response.data;
}