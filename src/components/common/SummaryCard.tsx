import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SummaryCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  tone?: "default" | "success" | "accent";
}

export function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "default",
}: SummaryCardProps) {
  const iconToneClasses = {
    default: "bg-secondary text-primary",
    success: "bg-emerald-50 text-emerald-700",
    accent: "bg-blue-50 text-blue-700",
  };

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-md",
            iconToneClasses[tone]
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="truncate text-2xl font-bold tracking-tight text-foreground">
          {value}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
