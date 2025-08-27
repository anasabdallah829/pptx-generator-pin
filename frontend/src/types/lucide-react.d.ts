declare module 'lucide-react' {
  import { ComponentType, SVGProps } from 'react';
  
  export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    absoluteStrokeWidth?: boolean;
  }
  
  export const Upload: ComponentType<IconProps>;
  export const FileText: ComponentType<IconProps>;
  export const AlertCircle: ComponentType<IconProps>;
  export const CheckCircle: ComponentType<IconProps>;
  export const Loader2: ComponentType<IconProps>;
  export const Download: ComponentType<IconProps>;
  export const FolderOpen: ComponentType<IconProps>;
  export const Image: ComponentType<IconProps>;
  export const Type: ComponentType<IconProps>;
  export const Heading: ComponentType<IconProps>;
  export const Info: ComponentType<IconProps>;
  export const Eye: ComponentType<IconProps>;
  export const EyeOff: ComponentType<IconProps>;
  export const Settings: ComponentType<IconProps>;
  export const Save: ComponentType<IconProps>;
  export const RotateCcw: ComponentType<IconProps>;
}
