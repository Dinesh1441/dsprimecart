export const users = [
  {
    id: 1,
    name: "John Doe",
    email: "john@gmail.com",
    phone: "9876543210",
    profileImage: "",
    role: "Super Admin",
    status: "Active",
  },
  {
    id: 2,
    name: "Sarah Smith",
    email: "sarah@gmail.com",
    phone: "9876543211",
    profileImage: "",
    role: "Admin",
    status: "Active",
  },
  {
    id: 3,
    name: "Mike Johnson",
    email: "mike@gmail.com",
    phone: "",
    profileImage: "",
    role: "Salesperson",
    status: "Inactive",
  },
]

export function getUserById(id) {
  return users.find((user) => String(user.id) === String(id))
}