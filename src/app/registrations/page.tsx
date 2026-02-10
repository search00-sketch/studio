'use client';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

type Registration = {
    id: string;
    registrationId: number;
    dni: string;
    shift: 'start' | 'end' | 'half';
    photo: string;
    location: {
        latitude: number;
        longitude: number;
    };
    createdAt: {
        seconds: number;
        nanoseconds: number;
    };
};

export default function RegistrationsPage() {
  const firestore = useFirestore();
  const registrationsQuery = firestore ? query(collection(firestore, 'registrations'), orderBy('registrationId', 'desc')) : null;
  const { data: registrations, loading, error } = useCollection<Registration>(registrationsQuery);

  const getShiftLabel = (shift: Registration['shift']) => {
    switch (shift) {
      case 'start':
        return 'Inicio';
      case 'end':
        return 'Fin';
      case 'half':
        return 'Media Jornada';
      default:
        return 'N/A';
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 font-body">
        <div className="w-full max-w-4xl">
            <Card className="shadow-2xl">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="font-headline text-3xl">Registros de Presentismo</CardTitle>
                            <CardDescription>
                                Aquí se muestran todos los registros de jornada laboral.
                            </CardDescription>
                        </div>
                        <Button asChild variant="outline">
                            <Link href="/">Volver al formulario</Link>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading && (
                        <div className="space-y-2">
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-20 w-full" />
                        </div>
                    )}
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Error</AlertTitle>
                            <AlertDescription>
                                No se pudieron cargar los registros. Es posible que no tengas permisos para verlos.
                            </AlertDescription>
                        </Alert>
                    )}
                    {!loading && !error && registrations && (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>Foto</TableHead>
                                    <TableHead>DNI</TableHead>
                                    <TableHead>Tipo de Jornada</TableHead>
                                    <TableHead>Fecha y Hora</TableHead>
                                    <TableHead>Ubicación</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {registrations.map((reg) => (
                                    <TableRow key={reg.id}>
                                        <TableCell className="font-medium">{reg.registrationId}</TableCell>
                                        <TableCell>
                                            <div className="relative h-16 w-16">
                                                <Image
                                                    src={reg.photo}
                                                    alt={`Foto de ${reg.dni}`}
                                                    fill
                                                    className="rounded-full object-cover"
                                                />
                                            </div>
                                        </TableCell>
                                        <TableCell>{reg.dni}</TableCell>
                                        <TableCell>{getShiftLabel(reg.shift)}</TableCell>
                                        <TableCell>
                                            {reg.createdAt ? format(new Date(reg.createdAt.seconds * 1000), "dd/MM/yyyy HH:mm:ss") : 'N/A'}
                                        </TableCell>
                                        <TableCell>
                                            <a
                                                href={`https://www.google.com/maps?q=${reg.location.latitude},${reg.location.longitude}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-primary underline"
                                            >
                                                Ver en mapa
                                            </a>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                     {!loading && !error && (!registrations || registrations.length === 0) && (
                        <p className="text-center text-muted-foreground pt-4">No hay registros para mostrar.</p>
                     )}
                </CardContent>
            </Card>
        </div>
    </main>
  );
}
