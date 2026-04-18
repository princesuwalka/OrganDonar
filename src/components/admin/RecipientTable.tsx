import { Recipient, Status } from "@/types";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { useStore } from "@/store/useStore";

interface RecipientTableProps {
  recipients: Recipient[];
}

export function RecipientTable({ recipients }: RecipientTableProps) {
  const { updateRecipientStatus, deleteRecord } = useStore();

  const statusColors: Record<Status, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    verified: "bg-green-100 text-green-800",
    matched: "bg-blue-100 text-blue-800",
    rejected: "bg-red-100 text-red-800",
  };

  return (
    <Card className="border-none shadow-lg overflow-hidden">
      <CardHeader className="bg-white border-b pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" />
          Active Recipient Requests
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Blood Group</TableHead>
              <TableHead>Organ Needed</TableHead>
              <TableHead>Urgency</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recipients.map((recipient, idx) => (
              <TableRow key={`${recipient.id}-${idx}`}>
                <TableCell>
                  <div className="font-medium">{recipient.name}</div>
                  <div className="text-xs text-slate-500">{recipient.email}</div>
                </TableCell>
                <TableCell>{recipient.bloodGroup}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100">{recipient.organNeeded}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={recipient.urgency === 'high' ? 'destructive' : 'secondary'} className="capitalize">
                    {recipient.urgency}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[recipient.status]}>
                    {recipient.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="icon" variant="ghost" onClick={() => updateRecipientStatus(recipient.id, 'verified')}>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => updateRecipientStatus(recipient.id, 'rejected')}>
                      <XCircle className="h-4 w-4 text-red-600" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteRecord('recipients', recipient.id)}>
                      <Trash2 className="h-4 w-4 text-slate-400" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
