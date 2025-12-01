import { RequestCommand } from './command';

// Singleton Pattern: A single instance of ServiceClient is created and exported.
// This ensures that any proxy services use the same client instance.
class ServiceClient {
  constructor() {
    console.log("ServiceClient Singleton Instantiated");
  }

  async fetch(command: RequestCommand): Promise<any> {
    const { url, method, headers, body } = command;

    const options: RequestInit = {
      method,
      headers: headers as HeadersInit,
    };

    if ((method === 'POST' || method === 'PUT') && body) {
      options.body = body;
    }

    try {
      const response = await fetch(url, options);

      if (!response.ok) {
        let errorBody;
        try {
          errorBody = await response.json();
        } catch (e) {
          errorBody = await response.text();
        }
        throw new Error(`HTTP error! status: ${response.status}, body: ${JSON.stringify(errorBody)}`);
      }
      
      // Handle cases with no content
      if (response.status === 204 || response.headers.get('content-length') === '0') {
          return { status: response.status, statusText: response.statusText };
      }

      return await response.json();
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch failed')) {
         throw new Error(`Não foi possível conectar a ${url}. Verifique a URL e a conectividade de rede.`);
      }
      throw error;
    }
  }
}

export const serviceClient = new ServiceClient();
