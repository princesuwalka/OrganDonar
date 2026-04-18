import { Donor, Status } from "@/types";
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
import { Heart, CheckCircle, XCircle, Trash2 } from "lucide-react";
import { useStore } from "@/store/useStore";

interface DonorTableProps {
  donors: Donor[];
}

export function DonorTable({ donors }: DonorTableProps) {
  const { updateDonorStatus, deleteRecord } = useStore();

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
          <Heart className="h-5 w-5 text-red-600" />
          Active Donors Portfolio
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Blood Group</TableHead>
              <TableHead>Organs</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {donors.map((donor, idx) => (
              <TableRow key={`${donor.id}-${idx}`}>
                <TableCell>
                  <div className="font-medium">{donor.name}</div>
                  <div className="text-xs text-slate-500">{donor.email}</div>
                </TableCell>
                <TableCell>{donor.bloodGroup}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {donor.organs.map((o, idx) => (
                      <Badge key={`${donor.id}-${o}-${idx}`} variant="secondary" className="text-[10px]">{o}</Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{donor.location}</TableCell>
                <TableCell>
                  <Badge className={statusColors[donor.status]}>
                    {donor.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button size="icon" variant="ghost" onClick={() => updateDonorStatus(donor.id, 'verified')}>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => updateDonorStatus(donor.id, 'rejected')}>
                      <XCircle className="h-4 w-4 text-red-600" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteRecord('donors', donor.id)}>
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
