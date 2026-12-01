"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        "group/tabs grid gap-4 overflow-x-clip data-[orientation=horizontal]:grid-cols-1 data-[orientation=vertical]:grid-cols-[auto_1fr] data-[orientation=vertical]:items-start",
        className,
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list relative z-0 inline-flex w-fit max-w-full items-center justify-start overflow-hidden rounded-md p-1 text-muted group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:items-stretch",
  {
    variants: {
      variant: {
        default: "border border-line bg-bg-subtle",
        line: "gap-3 rounded-none border-b border-line bg-transparent p-0 group-data-[orientation=vertical]/tabs:border-r group-data-[orientation=vertical]/tabs:border-b-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function TabsIndicator({
  className,
  renderBeforeHydration = true,
  ...props
}: TabsPrimitive.Indicator.Props) {
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      renderBeforeHydration={renderBeforeHydration}
      className={cn(
        "pointer-events-none absolute z-0 transition-[translate,width,height] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-snappy)]",
        "group-data-[variant=default]/tabs-list:top-0 group-data-[variant=default]/tabs-list:left-0 group-data-[variant=default]/tabs-list:h-[var(--active-tab-height)] group-data-[variant=default]/tabs-list:w-[var(--active-tab-width)] group-data-[variant=default]/tabs-list:translate-x-[var(--active-tab-left)] group-data-[variant=default]/tabs-list:translate-y-[var(--active-tab-top)] group-data-[variant=default]/tabs-list:rounded-sm group-data-[variant=default]/tabs-list:bg-surface group-data-[variant=default]/tabs-list:shadow-[var(--lm-shadow-sm)]",
        "group-data-[variant=line]/tabs-list:rounded-pill group-data-[variant=line]/tabs-list:bg-accent",
        "group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:bottom-0 group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:left-0 group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:h-0.5 group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:w-[var(--active-tab-width)] group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:translate-x-[var(--active-tab-left)]",
        "group-data-[variant=line]/tabs-list:data-[orientation=vertical]:top-0 group-data-[variant=line]/tabs-list:data-[orientation=vertical]:right-0 group-data-[variant=line]/tabs-list:data-[orientation=vertical]:h-[var(--active-tab-height)] group-data-[variant=line]/tabs-list:data-[orientation=vertical]:w-0.5 group-data-[variant=line]/tabs-list:data-[orientation=vertical]:translate-y-[var(--active-tab-top)]",
        className,
      )}
      {...props}
    />
  );
}

function TabsList({
  className,
  variant = "default",
  hideIndicator = false,
  children,
  ...props
}: TabsPrimitive.List.Props &
  VariantProps<typeof tabsListVariants> & {
    hideIndicator?: boolean;
  }) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      {!hideIndicator ? <TabsIndicator /> : null}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative z-[1] inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-transparent px-3 py-1.5 text-xs font-medium whitespace-nowrap text-ink-secondary transition-colors duration-[var(--lm-dur-1)] ease-[var(--lm-ease-snappy)] select-none group-data-[orientation=vertical]/tabs:justify-start hover:text-ink focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:text-ink",
        "group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:px-1 group-data-[variant=line]/tabs-list:pb-2.5 group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:pr-3 group-data-[orientation=vertical]/tabs:group-data-[variant=line]/tabs-list:pb-1.5",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      data-reduced-motion="fade"
      className={cn(
        "min-w-0 outline-none transition-[opacity,translate] duration-[var(--lm-dur-2)] ease-[var(--lm-ease-out)]",
        "group-data-[orientation=horizontal]/tabs:col-start-1 group-data-[orientation=horizontal]/tabs:row-start-2",
        "group-data-[orientation=vertical]/tabs:col-start-2 group-data-[orientation=vertical]/tabs:row-start-1",
        "data-[starting-style]:opacity-0",
        "data-[starting-style]:data-[activation-direction=right]:translate-x-2",
        "data-[starting-style]:data-[activation-direction=left]:-translate-x-2",
        "data-[starting-style]:data-[activation-direction=down]:translate-y-2",
        "data-[starting-style]:data-[activation-direction=up]:-translate-y-2",
        "data-[ending-style]:pointer-events-none data-[ending-style]:opacity-0",
        "data-[ending-style]:data-[activation-direction=right]:-translate-x-2",
        "data-[ending-style]:data-[activation-direction=left]:translate-x-2",
        "data-[ending-style]:data-[activation-direction=down]:-translate-y-2",
        "data-[ending-style]:data-[activation-direction=up]:translate-y-2",
        className,
      )}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsList,
  TabsIndicator,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
};
