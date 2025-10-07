import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebook,
  faGoogle,
  faMicrosoft,
} from "@fortawesome/free-brands-svg-icons";
import api from "../../Service/ByWay.API";
import { toast } from "react-toastify";

export default function LoginPage({ setIsAuthenticated }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Send login request to API
      const res = await api.post("/Auth/admin-login", {
        Email: form.email,
        Password: form.password,
      });

      if (res.data.token) {
        // ✅ Save token in localStorage
        localStorage.setItem("token", res.data.token);

        // Optionally save user email
        localStorage.setItem("user", JSON.stringify({ email: form.email }));

        // Update auth state
        setIsAuthenticated(true);

        // Redirect to dashboard
        navigate("/");
        toast.success("LogIn successfully");
      } else {
        setError("❌ Invalid response from server.");
      }
    } catch {
      setError("❌ Email or Password is incorrect");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-foreground">
      {/* Left Side - Form */}
      <div className="md:w-1/2 w-full flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-card shadow-lg rounded-xl p-8 border border-border">
          <h2 className="text-3xl font-bold text-center mb-6">
            Sign In to Your{" "}
            <span className="text-primary font-bold">Account</span>
          </h2>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Email */}
            <div>
              <label className="block text-muted-foreground mb-2 font-bold text-left">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full border border-border rounded-lg px-4 py-2 
                           focus:outline-none focus:ring-2 focus:ring-primary 
                           bg-background text-foreground"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-muted-foreground mb-2 font-bold text-left">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full border border-border rounded-lg px-4 py-2 
                           focus:outline-none focus:ring-2 focus:ring-primary 
                           bg-background text-foreground"
              />
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-red-500 text-sm font-semibold text-center">
                {error}
              </p>
            )}

            {/* Button */}
            <button
              disabled={loading}
              type="submit"
              className="w-full bg-primary text-primary-foreground py-2 rounded-lg hover:bg-primary/90 transition"
            >
              Log In
            </button>

            {/* Divider */}
            <div className="flex items-center my-6">
              <div className="flex-1 h-px bg-border"></div>
              <span className="px-3 text-sm text-muted-foreground">
                Sign up with
              </span>
              <div className="flex-1 h-px bg-border"></div>
            </div>

            {/* Social Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 border border-border rounded-lg py-2 hover:bg-muted transition text-primary"
              >
                <FontAwesomeIcon icon={faFacebook} />
                Facebook
              </button>

              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 border border-border rounded-lg py-2 hover:bg-muted transition text-red-500"
              >
                <FontAwesomeIcon icon={faGoogle} />
                Google
              </button>

              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 border border-border rounded-lg py-2 hover:bg-muted transition"
              >
                <FontAwesomeIcon icon={faMicrosoft} />
                Microsoft
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="md:w-1/2 w-full flex items-center justify-center bg-muted">
        <img
          src="https://cdn-blog.superprof.com/blog_gb/wp-content/uploads/2024/04/working-on-a-laptop-1729x1153.jpg"
          alt="Login illustration"
          className="w-full h-auto object-cover rounded-lg shadow-md"
        />
      </div>
    </div>
  );
}
