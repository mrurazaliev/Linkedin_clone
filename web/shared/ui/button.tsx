import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";

// LinkedIn pill buttons: solid blue, blue outline, grey ghost
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white hover:bg-primary-hover",
        outline: "text-primary ring-1 ring-inset ring-primary hover:bg-primary-soft hover:ring-2",
        ghost: "text-muted-foreground hover:bg-black/5 hover:text-foreground",
        danger: "bg-danger text-white hover:bg-danger/90",
      },
      size: {
        sm: "h-8 px-4 text-sm",
        md: "h-10 px-5 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "sm" },
  },
);

type Props = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: Props) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
