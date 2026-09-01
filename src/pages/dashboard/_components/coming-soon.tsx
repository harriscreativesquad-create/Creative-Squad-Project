import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import { toast } from "sonner";

interface ComingSoonProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export default function ComingSoon({ title, description, icon }: ComingSoonProps) {
  const navigate = useNavigate();
  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <h2 className="text-2xl font-bold font-serif">{title}</h2>
      <p className="text-muted-foreground max-w-sm">{description}</p>
      <Button
        variant="secondary"
        onClick={() => {
          toast.info("Coming soon in a future milestone!");
          navigate("/dashboard");
        }}
      >
        Back to Overview
      </Button>
    </div>
  );
}
