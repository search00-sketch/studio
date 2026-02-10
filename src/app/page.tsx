import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ClockItForm } from '@/app/components/clock-it-form';
import Image from 'next/image';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 font-body">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-[180px] w-[180px] items-center justify-center rounded-full bg-white p-2 text-primary">
              <Image 
                src="https://i.imgur.com/AsSHhJW.jpeg"
                alt="Logo"
                width={180}
                height={180}
                className="object-contain"
              />
            </div>
            <CardTitle className="font-headline text-3xl">PRESENTISMO DIGITAL</CardTitle>
          </CardHeader>
          <CardContent>
            <ClockItForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
