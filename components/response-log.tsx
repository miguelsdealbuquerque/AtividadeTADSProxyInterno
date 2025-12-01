'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Loader2, Database, ServerCrash } from 'lucide-react';
import { type RequestData } from '@/lib/actions';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export type LogEntry = {
  id: string;
  request: RequestData;
  status: 'pending' | 'success' | 'error' | 'cached';
  response: any;
  timestamp: string;
};

interface ResponseLogProps {
  log: LogEntry[];
}

const StatusIndicator = ({ status }: { status: LogEntry['status'] }) => {
  switch (status) {
    case 'pending':
      return <Badge variant="secondary"><Loader2 className="mr-1 h-3 w-3 animate-spin" />Pendente</Badge>;
    case 'success':
      return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle2 className="mr-1 h-3 w-3" />Sucesso</Badge>;
    case 'cached':
      return <Badge variant="default"><Database className="mr-1 h-3 w-3" />Cache</Badge>;
    case 'error':
      return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Erro</Badge>;
    default:
      return null;
  }
};

export function ResponseLog({ log }: ResponseLogProps) {
  if (log.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center text-center min-h-[300px] border-dashed">
         <CardHeader>
           <ServerCrash className="mx-auto h-12 w-12 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <CardTitle className="text-xl font-medium">Nenhuma Requisição</CardTitle>
          <CardDescription className="mt-2">
            O log de requisições está vazio. Envie uma requisição para ver o resultado aqui.
          </CardDescription>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Log de Respostas</CardTitle>
        <CardDescription>
          Histórico de requisições processadas. A UI "observa" o estado e itera sobre a lista (Padrões Observer/Iterator).
        </CardDescription>
      </CardHeader>
      <CardContent className="max-h-[80vh] overflow-y-auto">
        <Accordion type="single" collapsible className="w-full">
          {log.map((entry) => (
            <AccordionItem value={entry.id} key={entry.id}>
              <AccordionTrigger>
                <div className="flex justify-between items-center w-full pr-4">
                  <div className="flex items-center gap-2 truncate">
                    <StatusIndicator status={entry.status} />
                    <span className="font-mono text-sm truncate">{entry.request.method} {entry.request.url}</span>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true, locale: ptBR })}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="p-4 bg-muted/50 rounded-b-md">
                <h4 className="font-semibold mb-2">Detalhes da Resposta</h4>
                {entry.status === 'pending' ? (
                  <p className="text-sm text-muted-foreground">Aguardando resposta do servidor...</p>
                ) : (
                  <pre className="text-xs bg-background p-3 rounded-md max-h-96 overflow-auto font-code">
                    {JSON.stringify(entry.response, null, 2)}
                  </pre>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
