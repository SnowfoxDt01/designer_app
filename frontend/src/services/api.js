import axios from "axios";
const api = axios.create({
  // Nếu dùng php artisan serve thì giữ nguyên, nếu dùng XAMPP thì sửa lại như dưới
  baseURL: "http://localhost:8000/api",
//   baseURL: "http://localhost/designer_app/backend/public/api",
  timeout: 10000,
});

export const getProjects = () => api.get("/projects")
export const getProject = (id) => api.get(`/projects/${id}`)