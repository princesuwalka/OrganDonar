import { UserProfile } from "@/types";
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Trash2 } from "lucide-react";
import { useStore } from "@/store/useStore";

interface UserListProps {
  users: UserProfile[];
}

export function UserList({ users }: UserListProps) {
  const { deleteRecord } = useStore();

  return (
    <Card className="border-none shadow-lg overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="h-5 w-5 text-slate-700" />
          User Management
        </CardTitle>
        <CardDescription>View and manage all registered users in the LifeLink network.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.uid}>
                <TableCell>
                  <div className="font-medium text-slate-900">{u.name}</div>
                  <div className="text-xs text-slate-500 font-mono">{u.email}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="uppercase tracking-widest text-[9px] font-bold">
                    {u.role}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-slate-600">{u.phone || "---"}</TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => deleteRecord('users', u.uid)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Account
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
