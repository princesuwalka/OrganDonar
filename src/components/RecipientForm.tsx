import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LocationMap } from "./LocationMap";
import { toast } from "sonner";
import { useStore } from "@/store/useStore";

const recipientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const),
  organNeeded: z.string().min(1, "Select an organ"),
  urgency: z.enum(['low', 'medium', 'high'] as const),
  location: z.string().min(3, "Location must be at least 3 characters"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export function RecipientForm() {
  const { user, availableOrgans, addRecipient, setCurrentPage } = useStore();
  
  const form = useForm<z.infer<typeof recipientSchema>>({
    resolver: zodResolver(recipientSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      bloodGroup: user?.bloodGroup || "O+",
      organNeeded: availableOrgans[0] || "Kidney",
      urgency: "medium",
      location: user?.location || "",
      latitude: user?.latitude,
      longitude: user?.longitude,
    },
  });

  async function onSubmit(values: z.infer<typeof recipientSchema>) {
    if (!user) {
      toast.error("Please sign in to register");
      return;
    }

    try {
      addRecipient({
        ...values,
        uid: user.uid,
      });
      toast.success("Recipient registration successful!");
      setCurrentPage('home');
    } catch (error) {
      console.error("Error adding recipient:", error);
      toast.error("Failed to register. Please try again.");
    }
  }

  return (
    <Card className="max-w-2xl mx-auto shadow-xl border-none">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-slate-900 leading-tight">Request an Organ Transplant</CardTitle>
        <CardDescription className="text-slate-500 font-medium pb-2 text-sm">
          Please provide your medical details and the organ you need. This information will be used to accurately find a match within the network.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-semibold">Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} className="bg-slate-50 border-slate-200" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-semibold">Email</FormLabel>
                    <FormControl>
                      <Input placeholder="jane@example.com" {...field} disabled className="bg-slate-100 border-slate-200 cursor-not-allowed" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-semibold">Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="XXXXX XXXXX" {...field} className="bg-slate-50 border-slate-200" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bloodGroup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-semibold">Blood Group</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-slate-50 border-slate-200">
                          <SelectValue placeholder="Select blood group" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                          <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="organNeeded"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-semibold">Organ Needed</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-slate-50 border-slate-200">
                          <SelectValue placeholder="Select organ" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableOrgans.map((organ) => (
                          <SelectItem key={organ} value={organ}>{organ}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="urgency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 font-semibold">Urgency Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-slate-50 border-slate-200">
                          <SelectValue placeholder="Select urgency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-700 font-semibold">Transfer Location (Verified Address)</FormLabel>
                  <FormControl>
                    <LocationMap 
                      onLocationSelect={(address, lat, lng) => {
                        field.onChange(address);
                        if (lat !== undefined && lng !== undefined) {
                          form.setValue('latitude', lat);
                          form.setValue('longitude', lng);
                        }
                      }} 
                      initialAddress={field.value} 
                      initialLat={user?.latitude}
                      initialLng={user?.longitude}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full h-12 text-lg font-bold bg-blue-600 hover:bg-blue-700 transition-all shadow-md active:scale-95">
              Submit Secure Request
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
