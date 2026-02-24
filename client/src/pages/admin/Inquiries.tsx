import { AdminLayout } from "@/components/admin/AdminLayout";
import { useContacts } from "@/hooks/use-contacts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Mail } from "lucide-react";
import { format } from "date-fns";

export default function Inquiries() {
  const { data: contacts, isLoading } = useContacts();

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold">Inquiries</h1>
        <p className="text-muted-foreground">Messages received from the public contact form</p>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead>Date</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Message</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts?.map((c) => (
                <TableRow key={c.id} className="group">
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {c.createdAt ? format(new Date(c.createdAt), 'MMM d, yyyy') : 'N/A'}
                  </TableCell>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>
                    <a href={`mailto:${c.email}`} className="flex items-center text-primary hover:underline">
                      <Mail className="w-3 h-3 mr-2" /> {c.email}
                    </a>
                  </TableCell>
                  <TableCell className="max-w-md">
                    <p className="truncate text-sm text-muted-foreground group-hover:whitespace-normal group-hover:bg-muted/30 p-2 rounded transition-all">
                      {c.message}
                    </p>
                  </TableCell>
                </TableRow>
              ))}
              {contacts?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                    No inquiries received yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </AdminLayout>
  );
}
