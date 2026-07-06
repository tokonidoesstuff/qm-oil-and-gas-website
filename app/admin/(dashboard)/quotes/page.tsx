import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Trash2, Eye } from "lucide-react"

export const metadata = {
  title: "Quote Requests | Admin",
  description: "Manage customer quote requests",
}

interface QuoteRequest {
  id: string
  company_name: string
  address: string
  quantity: number
  contact: string
  email: string
  status: string
  created_at: string
}

export default async function QuotesPage() {
  const supabase = await createClient()

  // Check authentication
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect("/admin/login")
  }

  // Check if admin
  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .single()

  if (!adminUser) {
    redirect("/admin")
  }

  // Fetch quote requests
  const { data: quotes = [] } = await supabase
    .from("quote_requests")
    .select("*")
    .order("created_at", { ascending: false })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-50 text-blue-700 border-blue-200"
      case "replied":
        return "bg-green-50 text-green-700 border-green-200"
      case "completed":
        return "bg-emerald-50 text-emerald-700 border-emerald-200"
      case "rejected":
        return "bg-red-50 text-red-700 border-red-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quote Requests</h1>
          <p className="text-muted-foreground mt-1">
            Manage all customer quote requests
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="text-sm text-muted-foreground">Total Requests</div>
          <div className="text-2xl font-bold text-foreground mt-1">
            {quotes.length}
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="text-sm text-muted-foreground">New</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {quotes.filter((q: QuoteRequest) => q.status === "new").length}
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="text-sm text-muted-foreground">Replied</div>
          <div className="text-2xl font-bold text-green-600 mt-1">
            {quotes.filter((q: QuoteRequest) => q.status === "replied").length}
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="text-sm text-muted-foreground">Completed</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {quotes.filter((q: QuoteRequest) => q.status === "completed").length}
          </div>
        </div>
      </div>

      {/* Quotes Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        {quotes.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-muted-foreground">No quote requests found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted border-b border-border">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Quantity (L)
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote: QuoteRequest) => (
                  <tr
                    key={quote.id}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-foreground">
                        {quote.company_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground/80">
                      {quote.address}
                    </td>
                    <td className="px-6 py-4 text-sm text-foreground/80">
                      {quote.email}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">
                      {quote.quantity.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant="outline"
                        className={`${getStatusColor(quote.status)} capitalize`}
                      >
                        {quote.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {formatDate(quote.created_at)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/quotes/${quote.id}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-8 h-8 p-0"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
