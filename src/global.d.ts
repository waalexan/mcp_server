export { };

declare global {
  interface Window {
    electronAPI: {
      ping: (msg: string) => Promise<string>;
      openFile: () => Promise<string | null>;
      readFile: (path: string) => Promise<string>;
      print: (html: string) => Promise<string | null>,
      openWindow: (url: string, width?: number, height?: number) => Promise<void>,
      resizeWindow: (action: "full" | "normal" | "center" | "maximize" | "modal" | { width: number; height: number }) => Promise<void>,
    };
  }
}
