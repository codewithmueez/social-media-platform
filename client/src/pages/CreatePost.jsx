import { useNavigate } from "react-router-dom";
import PostForm from "../components/PostForm";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../utils/api";

function CreatePost() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(formData) {
    try {
      await apiRequest("/api/posts", { method: "POST", body: formData, token });
    } catch (error) {
      if (error.status === 401) logout(); // expired login: ProtectedRoute sends you to /login
      throw error; // PostForm shows the message
    }

    navigate("/", { state: { notice: "Post published!" } });
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <div className="card card-body p-4">
          <h1 className="h3 mb-1">Create a Post</h1>
          <p className="text-body-secondary">Share an article with the CampusBuzz community.</p>

          <PostForm
            submitLabel="Publish"
            loadingLabel="Publishing..."
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}

export default CreatePost;