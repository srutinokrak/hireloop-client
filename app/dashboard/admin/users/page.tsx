import { redirect } from "next/navigation"

import { AdminUsersTable } from "./components/admin-users-table"
import { getUsers } from "@/lib/api/users"
import { getSession } from "@/lib/core/server"
type AdminUser = {
  _id: string
  name: string
  email: string
  role?: string
  createdAt: Date | string
  banned?: boolean
}
export default async function AdminUserPage() {
  const session = await getSession()

  if (!session) {
    redirect("/sign-in?redirectTo=%2Fdashboard%2Fadmin%2Fusers")
  }

  if (session.user.role !== "admin") {
    redirect("/dashboard")
  }

const { users, fetchedAt } = await getUsers()
  const adminUsers = users.map((user:AdminUser) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role ?? "seeker",
    createdAt: new Date(user.createdAt).toISOString(),
    banned: user.banned ?? false,
  }))

  return <AdminUsersTable users={adminUsers} now={fetchedAt} />
}
