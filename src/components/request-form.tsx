'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Send } from 'lucide-react';
import type { RequestData } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

const requestFormSchema = z.object({
  url: z.string().url({ message: 'Por favor, insira uma URL válida.' }),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE'], {
    required_error: 'O método da requisição é obrigatório.',
  }),
  headers: z.string().optional(),
  body: z.string().optional(),
  useCache: z.boolean().default(false),
});

interface RequestFormProps {
  onSubmit: (data: RequestData) => Promise<void>;
  isProcessing: boolean;
}

export function RequestForm({ onSubmit, isProcessing }: RequestFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof requestFormSchema>>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: {
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      method: 'GET',
      headers: '{\n  "Content-Type": "application/json"\n}',
      body: '',
      useCache: false,
    },
  });

  const handleFormSubmit = (values: z.infer<typeof requestFormSchema>) => {
    let headersJson = {};
    if (values.headers) {
      try {
        headersJson = JSON.parse(values.headers);
      } catch (e) {
        form.setError('headers', {
          type: 'manual',
          message: 'Formato de JSON inválido para os cabeçalhos.',
        });
        return;
      }
    }

    if (values.body && (values.method === 'POST' || values.method === 'PUT')) {
      try {
        JSON.parse(values.body);
      } catch (e) {
        form.setError('body', {
          type: 'manual',
          message: 'Formato de JSON inválido para o corpo da requisição.',
        });
        return;
      }
    }

    onSubmit({ ...values, headers: values.headers });
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Enviar Requisição</CardTitle>
        <CardDescription>
          Preencha os detalhes para enviar através do proxy. Isso encapsula a requisição em um objeto (Padrão Command).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
            <div className="flex gap-2">
              <FormField
                control={form.control}
                name="method"
                render={({ field }) => (
                  <FormItem className="w-1/3">
                    <FormLabel>Método</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="GET">GET</SelectItem>
                        <SelectItem value="POST">POST</SelectItem>
                        <SelectItem value="PUT">PUT</SelectItem>
                        <SelectItem value="DELETE">DELETE</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem className="w-2/3">
                    <FormLabel>URL de Destino</FormLabel>
                    <FormControl>
                      <Input placeholder="https://api.example.com/data" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="headers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cabeçalhos (JSON)</FormLabel>
                  <FormControl>
                    <Textarea placeholder='{ "Authorization": "Bearer ..." }' className="font-code min-h-[100px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Corpo (JSON)</FormLabel>
                  <FormControl>
                    <Textarea placeholder='{ "key": "value" }' className="font-code min-h-[120px]" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="useCache"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Ativar Cache</FormLabel>
                    <FormDescription>
                      Adiciona dinamicamente a funcionalidade de cache (Padrão Decorator).
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isProcessing} className="w-full">
              {isProcessing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              {isProcessing ? 'Processando...' : 'Enviar'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
