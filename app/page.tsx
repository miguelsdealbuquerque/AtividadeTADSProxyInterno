'use client';

import { useState } from 'react';
import { processRequest, type RequestData, type ServerResponse } from '@/lib/actions';
import { RequestForm } from '@/components/request-form';
import { ResponseLog, type LogEntry } from '@/components/response-log';
import { LogoIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [log, setLog] = useState<LogEntry[]>([]);
  const { toast } = useToast();

  const handleRequestSubmit = async (data: RequestData) => {
    const pendingId = `req-${Date.now()}`;
    const newRequestEntry: LogEntry = {
      id: pendingId,
      request: data,
      status: 'pending',
      response: null,
      timestamp: new Date().toISOString(),
    };

    setLog((prevLog) => [newRequestEntry, ...prevLog]);

    try {
      const result: ServerResponse = await processRequest(data);
      
      setLog((prevLog) =>
        prevLog.map((item) =>
          item.id === pendingId
            ? { ...item, status: result.status, response: result.response, timestamp: result.timestamp }
            : item
        )
      );

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
      setLog((prevLog) =>
        prevLog.map((item) =>
          item.id === pendingId
            ? { ...item, status: 'error', response: { message: errorMessage } }
            : item
        )
      );
      toast({
        variant: 'destructive',
        title: 'Erro ao Processar Requisição',
        description: errorMessage,
      });
    }
  };
  
  const clearLog = () => {
    setLog([]);
    toast({
      title: 'Log Limpo',
      description: 'O histórico de requisições foi removido.',
    });
  };

  return (
    <main className="min-h-screen container mx-auto p-4 md:p-8">
      <header className="flex flex-col md:flex-row items-center justify-between mb-8">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <LogoIcon className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-3xl md:text-4xl font-bold font-headline tracking-tight text-foreground">
              ProxyMaster
            </h1>
            <p className="text-muted-foreground">
              Demonstração de um serviço de proxy com padrões de projeto.
            </p>
          </div>
        </div>
        {log.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearLog}>
            <Trash2 className="mr-2 h-4 w-4" />
            Limpar Log
          </Button>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="lg:sticky lg:top-8">
          <RequestForm onSubmit={handleRequestSubmit} isProcessing={log[0]?.status === 'pending'} />
        </div>
        
        <ResponseLog log={log} />
      </div>
      
      <footer className="text-center mt-12 text-sm text-muted-foreground">
        <p>Padrões demonstrados: Command, Singleton, Decorator, Iterator, Observer.</p>
      </footer>
    </main>
  );
}
