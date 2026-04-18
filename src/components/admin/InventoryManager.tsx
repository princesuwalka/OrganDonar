import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Heart, Trash2 } from "lucide-react";

export function InventoryManager() {
  const { availableOrgans, addOrgan, deleteOrgan } = useStore();
  const [newOrgan, setNewOrgan] = useState("");

  const handleAdd = () => {
    if (!newOrgan.trim()) return;
    addOrgan(newOrgan.trim());
    setNewOrgan("");
  };

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-red-600" />
          Medical Inventory Optimization
        </CardTitle>
        <CardDescription>Expand the network's capacity by adding secondary organ or tissue types.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-4 max-w-md">
          <Input 
            placeholder="E.g., Cartilage, Stem Cells..." 
            value={newOrgan}
            onChange={(e) => setNewOrgan(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <Button onClick={handleAdd} className="bg-red-600 hover:bg-red-700">Add Type</Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {availableOrgans.map((organ) => (
            <div key={organ} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl group transition-all hover:border-red-100 hover:bg-white">
              <span className="font-medium text-slate-700">{organ}</span>
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 hover:bg-red-50"
                onClick={() => deleteOrgan(organ)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
