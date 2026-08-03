import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4E342E] via-[#6D4C41] to-[#8D6E63]">
      <Outlet />
    </div>
  );
}