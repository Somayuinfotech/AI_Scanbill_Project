declare module 'next/server' {
  export class NextRequest extends Request {
    cookies: {
      get(name: string): { name: string; value: string } | undefined;
      getAll(): Array<{ name: string; value: string }>;
      set(name: string, value: string, options?: any): void;
      delete(name: string): void;
    };
    nextUrl: URL;
  }

  export class NextResponse extends Response {
    static json(data: any, init?: ResponseInit): NextResponse;
    cookies: {
      set(name: string, value: string, options?: any): void;
      delete(name: string): void;
    };
  }
}
