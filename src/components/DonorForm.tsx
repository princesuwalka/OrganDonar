import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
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
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { OrganType } from "@/types";
import { LocationMap } from "./LocationMap";
import { toast } from "sonner";
import { useStore } from "@/store/useStore";

const donorSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const),
  organs: z.array(z.string()).min(1, "Select at least one organ"),
  location: z.string().min(3, "Location must be at least 3 characters"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export function DonorForm() {
  const { user, availableOrgans, addDonor, setCurrentPage } = useStore();
  
  const form = useForm<z.infer<typeof donorSchema>>({
    resolver: zodResolver(donorSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      bloodGroup: user?.bloodGroup || "O+",
      organs: [],
      location: user?.location || "",
      latitude: user?.latitude,
      longitude: user?.longitude,
    },
  });

  async function onSubmit(values: z.infer<typeof donorSchema>) {
    if (!user) {
      toast.error("Please sign in to register");
      return;
    }

    try {
      addDonor({
        ...values,
        organs: values.organs as OrganType[],
        uid: user.uid,
      });
      toast.success("Donor registration successful!");
      setCurrentPage('home');
    } catch (error) {
      console.error("Error adding donor:", error);
      toast.error("Failed to register. Please try again.");
    }
  }

  return (
    <Card className="max-w-2xl mx-auto shadow-xl border-none">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-slate-900 leading-tight">Register as an Organ Donor</CardTitle>
        <CardDescription className="text-slate-500 font-medium">
          Your decision to donate organs can save multiple lives. Please provide your details below.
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
                      <Input placeholder="john@example.com" {...field} disabled className="bg-slate-100 border-slate-200 cursor-not-allowed" />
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

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-slate-700 font-semibold">Current Location (GPS Verified)</FormLabel>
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

            <FormField
              control={form.control}
              name="organs"
              render={({ field }) => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base font-bold text-slate-800">Organs to Donate</FormLabel>
                    <FormDescription className="text-slate-500 font-medium pb-2">
                      Select the organs you are willing to donate at the right time.
                    </FormDescription>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {availableOrgans.map((organ) => (
                      <div
                        key={organ}
                        className="flex flex-row items-center space-x-3 space-y-0 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-red-100 transition-colors"
                      >
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(organ)}
                            onCheckedChange={(checked) => {
                              return checked
                                ? field.onChange([...field.value, organ])
                                : field.onChange(
                                    field.value?.filter(
                                      (value) => value !== organ
                                    )
                                  )
                            }}
                          />
                        </FormControl>
                        <FormLabel className="font-semibold text-slate-700 cursor-pointer text-sm">
                          {organ}
                        </FormLabel>
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full h-12 text-lg font-bold bg-red-600 hover:bg-red-700 transition-all shadow-md active:scale-95">
              Lock in Registration
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
