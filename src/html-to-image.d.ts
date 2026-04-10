declare module "html-to-image" {
  interface Options {
    pixelRatio?: number;
    skipFonts?: boolean;
    filter?: (node: Node) => boolean;
  }
  export function toCanvas(node: HTMLElement, options?: Options): Promise<HTMLCanvasElement>;
}
