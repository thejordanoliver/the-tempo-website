declare const __TEMPO_API_URL__: string;

declare module "*.png" {
  const url: string;
  export default url;
}

declare module "*.css" {}

declare module "react-ionicons/lib/*.js" {
  const Icon: import("react").ComponentType<{
    color?: string;
    width?: string;
    height?: string;
  }>;
  export default Icon;
}
