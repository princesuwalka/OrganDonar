import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { v4 as uuidv4 } from 'uuid';
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { storageService } from "@/lib/storage";
import { LocationMap } from "./LocationMap";
import { BloodGroup, UserProfile } from "@/types";
import { Heart, UserPlus, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/store/useStore";

const signUpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["donor", "recipient", "admin"] as const),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  bloodGroup: z.string().min(1, "Please select a blood group"),
  location: z.string().min(3, "Location must be at least 3 characters"),
  adminSecret: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export function Auth() {
  const { login, signup, setCurrentPage } = useStore();
  const [tab, setTab] = useState<"signin" | "signup">("signin");

  const signUpForm = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "donor",
      phone: "",
      bloodGroup: "O+",
      location: "",
      adminSecret: "",
    },
  });

  const selectedRole = signUpForm.watch("role");

  const signInForm = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const onSignUpSubmit = (values: z.infer<typeof signUpSchema>) => {
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('lifelink_all_users') || '[]');
    if (users.find((u: any) => u.email === values.email)) {
      toast.error("User with this email already exists!");
      return;
    }

    const currentSecret = storageService.getAdminSecret();
    if (values.role === 'admin' && values.adminSecret !== currentSecret) {
      toast.error("Invalid Admin Secret Key. Please contact system owner.");
      return;
    }

    const newUser: UserProfile = {
      uid: uuidv4(),
      name: values.name,
      email: values.email,
      role: values.role,
      phone: values.phone,
      bloodGroup: values.bloodGroup as BloodGroup,
      location: values.location,
      latitude: values.latitude,
      longitude: values.longitude,
      password: values.password,
    };

    // Persist to all users list for login check
    users.push(newUser);
    localStorage.setItem('lifelink_all_users', JSON.stringify(users));

    signup(newUser);
    toast.success("Account created successfully!");
    setCurrentPage('home');
  };

  const onSignInSubmit = (values: z.infer<typeof signInSchema>) => {
    const users = JSON.parse(localStorage.getItem('lifelink_all_users') || '[]');
    const user = users.find((u: any) => u.email === values.email && u.password === values.password);

    if (user) {
      login(user);
      toast.success(`Welcome back, ${user.name}!`);
      setCurrentPage('home');
    } else {
      toast.error("Invalid email or password.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md shadow-2xl border-none">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto bg-red-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-4 rotate-3 hover:rotate-0 transition-transform duration-300 shadow-sm">
            <Heart className="h-8 w-8 text-red-500 fill-red-500" />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-slate-900">LifeLink</CardTitle>
          <CardDescription className="text-slate-500 text-base mt-2">
            Join the mission to save lives.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 bg-slate-100/80 p-1">
              <TabsTrigger value="signin" className="data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm transition-all py-2">
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
              </TabsTrigger>
              <TabsTrigger value="signup" className="data-[state=active]:bg-white data-[state=active]:text-red-600 data-[state=active]:shadow-sm transition-all py-2">
                <UserPlus className="h-4 w-4 mr-2" />
                Sign Up
              </TabsTrigger>
            </TabsList>

            <AnimatePresence mode="wait">
              <TabsContent key="signin-tab" value="signin" className="space-y-6 mt-0">
                <motion.div
                  key="signin-content"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                >
                  <Form {...signInForm}>
                    <form onSubmit={signInForm.handleSubmit(onSignInSubmit)} className="space-y-5">
                      <FormField
                        control={signInForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-700">Email Address</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your email" type="email" {...field} className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all font-medium" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signInForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-700">Password</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your password" type="password" {...field} className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" className="w-full py-6 bg-red-600 hover:bg-red-700 shadow-md hover:shadow-lg transition-all text-lg font-semibold mt-4">
                        Login
                      </Button>
                    </form>
                  </Form>
                </motion.div>
              </TabsContent>

              <TabsContent key="signup-tab" value="signup" className="space-y-6 mt-0">
                <motion.div
                  key="signup-content"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <Form {...signUpForm}>
                    <form onSubmit={signUpForm.handleSubmit(onSignUpSubmit)} className="space-y-5">
                      <FormField
                        control={signUpForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-700">Full Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your full name" {...field} className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signUpForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-700">Email Address</FormLabel>
                            <FormControl>
                              <Input placeholder="Enter your email" type="email" {...field} className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signUpForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-700">Password</FormLabel>
                            <FormControl>
                              <Input placeholder="Create a password" type="password" {...field} className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={signUpForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-700">Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="XXXXX XXXXX" {...field} className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={signUpForm.control}
                          name="bloodGroup"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-slate-700">Blood Group</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all">
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {bloodGroups.map((bg) => (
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
                        control={signUpForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-700">Residential Address (Verified)</FormLabel>
                            <FormControl>
                              <LocationMap
                                onLocationSelect={(address, lat, lng) => {
                                  field.onChange(address);
                                  if (lat !== undefined && lng !== undefined) {
                                    signUpForm.setValue('latitude', lat);
                                    signUpForm.setValue('longitude', lng);
                                  }
                                }}
                                initialAddress={field.value}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signUpForm.control}
                        name="role"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-slate-700">I am joining as a...</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all">
                                  <SelectValue placeholder="Select a role" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="donor">Organ Donor</SelectItem>
                                <SelectItem value="recipient">Organ Recipient</SelectItem>
                                <SelectItem value="admin">Administrator</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {selectedRole === 'admin' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="overflow-hidden"
                        >
                          <FormField
                            control={signUpForm.control}
                            name="adminSecret"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-slate-700">Admin Secret Key</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Enter current system authorization code..."
                                    className="py-5 bg-slate-50 border-slate-200 focus:bg-white transition-all shadow-sm"
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription className="text-[10px]">
                                  Check with an existing administrator for the current code.
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </motion.div>
                      )}

                      <Button type="submit" className="w-full py-6 bg-red-600 hover:bg-red-700 shadow-md hover:shadow-lg transition-all text-lg font-semibold mt-4">
                        Create My Account
                      </Button>
                    </form>
                  </Form>
                </motion.div>
              </TabsContent>
            </AnimatePresence>
          </Tabs>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              Demo environment — Data stored locally in browser.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
