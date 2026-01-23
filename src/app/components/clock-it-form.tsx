"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Camera,
  MapPin,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Image from "next/image";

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
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  dni: z
    .string()
    .min(7, "El DNI debe tener entre 7 y 8 dígitos.")
    .max(8, "El DNI debe tener entre 7 y 8 dígitos.")
    .regex(/^[0-9]+$/, "El DNI solo puede contener números."),
  shift: z.enum(["start", "end"], {
    required_error: "Debe seleccionar si es inicio o fin de jornada.",
  }),
});

type LocationState = {
  latitude: number;
  longitude: number;
} | null;

export function ClockItForm() {
  const { toast } = useToast();
  const [photo, setPhoto] = useState<string | null>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [location, setLocation] = useState<LocationState>(null);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const photoPlaceholder = PlaceHolderImages.find(
    (p) => p.id === "user-photo-placeholder"
  );

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dni: "",
    },
  });

  const handleTakePhoto = async () => {
    setIsTakingPhoto(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (photoPlaceholder) {
      setPhoto(photoPlaceholder.imageUrl);
    }
    setIsTakingPhoto(false);
  };

  const handleGetLocation = () => {
    setIsFetchingLocation(true);
    setLocationError(null);
    setLocation(null);

    if (!navigator.geolocation) {
      setLocationError("La geolocalización no es soportada por su navegador.");
      setIsFetchingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setIsFetchingLocation(false);
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Permiso de ubicación denegado.");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError("Información de ubicación no disponible.");
            break;
          case error.TIMEOUT:
            setLocationError("Se agotó el tiempo para obtener la ubicación.");
            break;
          default:
            setLocationError("Ocurrió un error desconocido.");
            break;
        }
        setIsFetchingLocation(false);
      }
    );
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!photo) {
      toast({
        title: "Error de validación",
        description: "Por favor, tómese una foto para continuar.",
        variant: "destructive",
      });
      return;
    }
    if (!location) {
      toast({
        title: "Error de validación",
        description: "Por favor, obtenga su ubicación para continuar.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    console.log({
      ...values,
      photoUrl: photo,
      location,
    });

    toast({
      title: "Registro Exitoso",
      description: "Su jornada ha sido registrada correctamente.",
      className: "bg-accent text-accent-foreground border-accent",
    });

    form.reset();
    setPhoto(null);
    setLocation(null);
    setLocationError(null);
    setIsSubmitting(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="dni"
          render={({ field }) => (
            <FormItem>
              <FormLabel>DNI</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ingrese su número de documento"
                  {...field}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="off"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="shift"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Tipo de Jornada</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="start" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Inicio de jornada
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="end" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      Fin de jornada
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-4">
          <FormLabel>Foto de Perfil</FormLabel>
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleTakePhoto}
              disabled={isTakingPhoto}
            >
              {isTakingPhoto ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Camera />
              )}
              {photo ? 'Tomar de Nuevo' : 'Tomar Foto'}
            </Button>
            {photo && photoPlaceholder && (
              <div className="relative h-20 w-20">
                <Image
                  src={photo}
                  alt="User photo"
                  data-ai-hint={photoPlaceholder.imageHint}
                  fill
                  className="rounded-full object-cover"
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <FormLabel>Ubicación</FormLabel>
          <Button
            type="button"
            variant="outline"
            onClick={handleGetLocation}
            disabled={isFetchingLocation}
          >
            {isFetchingLocation ? (
              <Loader2 className="animate-spin" />
            ) : (
              <MapPin />
            )}
            Obtener Ubicación
          </Button>
          {location && (
            <div className="flex items-center gap-2 rounded-md border border-accent/50 bg-accent/10 p-3 text-sm text-accent-foreground">
              <CheckCircle2 className="h-5 w-5 text-accent" />
              <div>
                <p className="font-semibold">Ubicación capturada</p>
                <p className="text-xs">
                  Lat: {location.latitude.toFixed(4)}, Lon:{" "}
                  {location.longitude.toFixed(4)}
                </p>
              </div>
            </div>
          )}
          {locationError && (
            <div className="flex items-center gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>{locationError}</p>
            </div>
          )}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting}
          size="lg"
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          Registrar Jornada
        </Button>
      </form>
    </Form>
  );
}
