import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ClockItForm } from '@/app/components/clock-it-form';
import { Clock } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 font-body">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Clock className="h-8 w-8" />
            </div>
            <CardTitle className="font-headline text-3xl">ClockIt</CardTitle>
            <CardDescription>
              Registre su jornada laboral de forma rápida y segura.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClockItForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
