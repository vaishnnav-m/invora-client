import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/Card';
import { KeyRound, Mail, ArrowRight } from 'lucide-react';

export default function Login() {
   const [email, setEmail] = useState('');
   const [password, setPassword] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const navigate = useNavigate();

   const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);

      // Simulate API call
      setTimeout(() => {
         setIsLoading(false);
         navigate('/');
      }, 1000);
   };

   return (
      <div className="min-h-screen flex items-center justify-center bg-muted p-4">
         <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center opacity-10" />

         <Card className="w-full max-w-md relative z-10 shadow-xl">
            <CardHeader className="space-y-1">
               <CardTitle className="text-2xl font-bold text-center">Welcome back</CardTitle>
               <CardDescription className="text-center">
                  Enter your credentials to access the inventory system
               </CardDescription>
            </CardHeader>
            <CardContent>
               <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                     <Label htmlFor="email">Email</Label>
                     <div className="relative">
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                           id="email"
                           type="email"
                           placeholder="admin@inventory.com"
                           className="pl-9"
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           required
                        />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label htmlFor="password">Password</Label>
                     <div className="relative">
                        <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                           id="password"
                           type="password"
                           className="pl-9"
                           value={password}
                           onChange={(e) => setPassword(e.target.value)}
                           required
                        />
                     </div>
                  </div>
                  <Button className="w-full" type="submit" isLoading={isLoading}>
                     Sign In <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
               </form>
            </CardContent>
            <CardFooter className="flex justify-center border-t border-border p-6">
               <p className="text-xs text-muted-foreground">
                  Demo credentials: Any email / Any password
               </p>
            </CardFooter>
         </Card>
      </div>
   );
}
