"use client";

import { useState, useEffect, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Camera,
  Loader2,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { saveRegistration } from "@/lib/firebase/actions";
import { AlertCircle } from "lucide-react";


const formSchema = z.object({
  dni: z
    .string()
    .min(7, "El DNI debe tener entre 7 y 8 dígitos.")
    .max(8, "El DNI debe tener entre 7 y 8 dígitos.")
    .regex(/^[0-9]+$/, "El DNI solo puede contener números."),
  shift: z.enum(["start", "end", "half"], {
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
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [location, setLocation] = useState<LocationState>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      dni: "",
    },
  });

  useEffect(() => {
    const getLocation = () => {
      if (!navigator.geolocation) {
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          // Error handling is removed as per user request.
        }
      );
    };
    getLocation();
  }, []);

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();
  }, []);

  const handleTakePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPhoto(dataUrl);
      }
    }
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
        description: "Por favor, active su ubicación para continuar.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("La operación tardó demasiado y fue cancelada.")), 20000) // 20 second timeout
      );

      await Promise.race([
        saveRegistration({
          dni: values.dni,
          shift: values.shift,
          photo: photo,
          location: location,
        }),
        timeoutPromise
      ]);
      
      toast({
        title: "Registro Exitoso",
        description: "Su jornada ha sido registrada correctamente.",
        className: "bg-accent text-accent-foreground border-accent",
      });
    
      form.reset();
      setPhoto(null);
    } catch(e: any) {
      toast({
        title: "Error en el Registro",
        description: e.message || "Hubo un problema al guardar su registro. Intente nuevamente.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
            <FormItem>
              <FormLabel>Tipo de Jornada</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione una opción" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="start">Inicio de jornada</SelectItem>
                  <SelectItem value="end">Fin de jornada</SelectItem>
                  <SelectItem value="half">Media jornada</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-4">
          <FormLabel>Foto de Perfil</FormLabel>
          {hasCameraPermission === false && (
             <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Se requiere acceso a la cámara</AlertTitle>
                <AlertDescription>
                  Por favor, permita el acceso a la cámara en su navegador para usar esta función.
                </AlertDescription>
              </Alert>
          )}
          <div className="flex items-center gap-4">
            <div className="w-full space-y-2">
                <video ref={videoRef} className="w-full aspect-video rounded-md bg-secondary" autoPlay muted playsInline />
                <Button
                  type="button"
                  onClick={handleTakePhoto}
                  disabled={hasCameraPermission !== true}
                  className="w-full"
                >
                  <Camera />
                  {photo ? 'Capturar de Nuevo' : 'Capturar Foto'}
                </Button>
            </div>
            {photo && (
              <div className="relative h-28 w-28 flex-shrink-0">
                <Image
                  src={photo}
                  alt="User photo"
                  fill
                  className="rounded-full object-cover"
                />
              </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || !photo || !location}
          size="lg"
        >
          {isSubmitting && <Loader2 className="animate-spin" />}
          Registrar Jornada
        </Button>
      </form>
    </Form>
  );
}
