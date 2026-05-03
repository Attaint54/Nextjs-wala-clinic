"use client";
import { useAuth } from "./context/AuthContext";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function Home() {
  const { user, role, loading, loginWithFacebook } = useAuth();
  const router = useRouter();
  const [selectingRole, setSelectingRole] = useState(false);

  if (loading) return <div className="p-8">Loading...</div>;

  // If logged in and role selected, redirect
  if (user && role) {
    router.push(role === "company" ? "/company" : "/user");
    return null;
  }

  const handleLogin = async (selectedRole: string) => {
    setSelectingRole(true);
    await loginWithFacebook(selectedRole);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      {!user ? (
        <button onClick={() => setSelectingRole(true)} className="bg-blue-600 text-white px-6 py-3 rounded shadow">
          Login with Facebook
        </button>
      ) : (
        <div className="text-center space-y-4">
          <p>Welcome, {user.displayName}! Select your role:</p>
          <div className="space-y-3">
            <button onClick={() => handleLogin("company")} className="block w-full bg-indigo-600 text-white p-4 rounded shadow">
              Are you a company?
            </button>
            <button onClick={() => handleLogin("user")} className="block w-full bg-green-600 text-white p-4 rounded shadow">
              Finding/waiting for tokens?
            </button>
          </div>
        </div>
      )}
    </div>
  );
}