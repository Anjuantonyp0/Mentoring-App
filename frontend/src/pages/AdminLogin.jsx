import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ICTLogo from "../assets/ICT-Logo.png";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card"; // ✅ use relative path
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Loader2, Lock, Mail } from "lucide-react";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const API_URL = "http://localhost:5000/api/v1/users/login";

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await axios.post(API_URL, { email, password });
      const { token, user } = response.data;

      if (user.role === "admin") {
        localStorage.setItem("token", token);
        navigate("/admin/dashboard");
      } else {
        setError("Access denied. Only admins can log in here.");
        localStorage.removeItem("token");
      }
    } catch (error) {
      setError(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-white via-blue-50 to-blue-100 p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-0 flex items-center justify-center">
        <Card className="w-full max-w-xs sm:max-w-sm px-8 py-10">
          {/* Header */}
          <CardHeader className="flex flex-col items-center space-y-3 w-full">
            <img
              src={ICTLogo}
              alt="ICTAK Logo"
              className="w-20 h-20 mb-2 rounded-full border-4 border-blue-100 shadow-lg object-cover"
            />
          </CardHeader>

          {/* Form */}
          <CardContent className="w-full flex flex-col justify-center items-center">
            <div className="flex flex-col justify-center items-center w-full h-full">
              <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-xs flex flex-col items-center">
                <CardTitle className="text-2xl sm:text-3xl font-extrabold text-blue-700 tracking-tight">
                  Admin Login
                </CardTitle>
                <p className="text-gray-500 text-base font-medium text-center mt-2">
                  Welcome back! Please sign in to continue.
                </p>
                <div className="w-14 h-1 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full mt-4 mb-4" />
                <form
                  onSubmit={handleLogin}
                  className="space-y-6 w-full"
                >
                  {/* Email */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700">Email</label>
                    <div className="relative mt-1">
                      <Mail className="absolute left-3 top-3 text-blue-400 h-5 w-5" />
                      <Input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@example.com"
                        className="pl-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-white/80 w-full"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700">
                      Password
                    </label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-3 text-blue-400 h-5 w-5" />
                      <Input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="pl-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-white/80 w-full"
                      />
                    </div>
                  </div>

                  {/* Error */}
                  {error && (
                    <p className="text-red-600 text-sm font-medium text-center">{error}</p>
                  )}

                  {/* Button */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2 px-4 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-bold rounded-lg shadow-lg transition duration-200 flex items-center justify-center"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>
                </form>
              </div>
              {/* Footer */}
              <p className="text-center text-xs text-gray-400 mt-6">
                © {new Date().getFullYear()} ICT Academy &mdash; Secure Access Only
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminLogin;
