import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { ClockItForm } from '@/app/components/clock-it-form';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 font-body">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white p-2 text-primary">
              <Image 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Logo_del_Gobierno_de_la_Ciudad_de_Buenos_Aires_2023.svg/1200px-Logo_del_Gobierno_de_la_Ciudad_de_Buenos_Aires_2023.svg.png"
                alt="Logo GCBA"
                width={80}
                height={80}
                className="object-contain"
              />
            </div>
            <CardTitle className="font-headline text-3xl">Presentismo digital</CardTitle>
            <CardDescription>
              Registre su jornada laboral de forma rápida y segura.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ClockItForm />
          </CardContent>
          <CardFooter>
            <Button asChild variant="secondary" className="w-full">
              <Link href="/registrations">Ver registros</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
