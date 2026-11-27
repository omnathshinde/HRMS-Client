import api from "./axios";

const authApi = {
    login: (data) =>
        api.post("/sign_in", data),
};

export default authApi;
