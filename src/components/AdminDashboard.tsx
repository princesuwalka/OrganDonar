import { useState, useMemo } from "react";
import { useStore } from "@/store/useStore";
import { 
  Users, 
  Map as MapIcon, 
  Heart, 
  LayoutList,
  Search
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { NetworkMap } from "./NetworkMap";
import { DonorTable } from "./admin/DonorTable";
import { RecipientTable } from "./admin/RecipientTable";
import { UserList } from "./admin/UserList";
import { InventoryManager } from "./admin/InventoryManager";
import { SecuritySettings } from "./admin/SecuritySettings";
import { OrganType } from "@/types";

export function AdminDashboard() {
  const { donors, recipients, availableOrgans } = useStore();
  const [search, setSearch] = useState("");
  const [bloodFilter, setBloodFilter] = useState<string>("all");
  const [organFilter, setOrganFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const allUsersList = useMemo(() => {
    return JSON.parse(localStorage.getItem('lifelink_all_users') || '[]');
  }, []);

  const filteredDonors = useMemo(() => donors.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.email.toLowerCase().includes(search.toLowerCase());
    const matchesBlood = bloodFilter === "all" || d.bloodGroup === bloodFilter;
    const matchesOrgan = organFilter === "all" || d.organs.includes(organFilter as OrganType);
    return matchesSearch && matchesBlood && matchesOrgan;
  }), [donors, search, bloodFilter, organFilter]);

  const filteredRecipients = useMemo(() => recipients.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.email.toLowerCase().includes(search.toLowerCase());
    const matchesBlood = bloodFilter === "all" || r.bloodGroup === bloodFilter;
    const matchesOrgan = organFilter === "all" || r.organNeeded === organFilter;
    return matchesSearch && matchesBlood && matchesOrgan;
  }), [recipients, search, bloodFilter, organFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Admin Dashboard</h2>
          <p className="text-slate-500 text-sm mt-1">Manage network participants and monitor the LifeLink infrastructure.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <Button 
              variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
              size="sm" 
              onClick={() => setViewMode('list')}
              className={viewMode === 'list' ? 'bg-white shadow-sm' : ''}
            >
              <LayoutList className="h-4 w-4 mr-2" />
              List
            </Button>
            <Button 
              variant={viewMode === 'map' ? 'secondary' : 'ghost'} 
              size="sm" 
              onClick={() => setViewMode('map')}
              className={viewMode === 'map' ? 'bg-white shadow-sm' : ''}
            >
              <MapIcon className="h-4 w-4 mr-2" />
              Map
            </Button>
          </div>
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name or email..."
              className="pl-9 h-11 bg-white border-slate-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Select value={bloodFilter} onValueChange={setBloodFilter}>
          <SelectTrigger className="bg-white border-slate-200 h-11">
            <SelectValue placeholder="Blood Group" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Blood Groups</SelectItem>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
              <SelectItem key={bg} value={bg}>{bg}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={organFilter} onValueChange={setOrganFilter}>
          <SelectTrigger className="bg-white border-slate-200 h-11">
            <SelectValue placeholder="Organ" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Organs</SelectItem>
            {availableOrgans.map(organ => (
              <SelectItem key={organ} value={organ}>{organ}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {viewMode === 'map' && (
        <Card className="border-none shadow-xl overflow-hidden bg-white/50 backdrop-blur-sm p-1">
          <CardHeader className="bg-white/80 p-6">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <MapIcon className="h-5 w-5 text-red-600" />
                  Network Visualization
                </CardTitle>
                <CardDescription>Real-time location data for donors and recipients across the globe.</CardDescription>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 bg-red-500 rounded-full" />
                  <span className="text-xs font-semibold text-slate-600">Donors</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 bg-blue-500 rounded-full" />
                  <span className="text-xs font-semibold text-slate-600">Recipients</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <NetworkMap donors={filteredDonors} recipients={filteredRecipients} />
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="donors" className="w-full">
        <TabsList className="grid w-full max-w-3xl grid-cols-5 bg-slate-100/80 p-1 mb-6">
          <TabsTrigger value="donors" className="data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm">Donors ({filteredDonors.length})</TabsTrigger>
          <TabsTrigger value="recipients" className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm">Recipients ({filteredRecipients.length})</TabsTrigger>
          <TabsTrigger value="users" className="data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">Users</TabsTrigger>
          <TabsTrigger value="inventory" className="data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm">Organs</TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm">Security</TabsTrigger>
        </TabsList>

        <TabsContent key="donors-admin-tab" value="donors" className="space-y-4">
          <DonorTable donors={filteredDonors} />
        </TabsContent>

        <TabsContent key="recipients-admin-tab" value="recipients" className="space-y-4">
          <RecipientTable recipients={filteredRecipients} />
        </TabsContent>

        <TabsContent key="users-admin-tab" value="users" className="space-y-4">
          <UserList users={allUsersList} />
        </TabsContent>

        <TabsContent key="inventory-admin-tab" value="inventory" className="space-y-4">
          <InventoryManager />
        </TabsContent>

        <TabsContent key="security-admin-tab" value="security" className="space-y-4">
          <SecuritySettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
