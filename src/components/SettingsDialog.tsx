import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTheme } from "@/lib/ThemeContext";
import { Check } from "lucide-react";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { theme, setTheme, themes } = useTheme();

  const darkThemes = themes.filter((t) => t.type === "dark");
  const lightThemes = themes.filter((t) => t.type === "light");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <h3 className="text-sm font-medium mb-4">Theme</h3>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-6">
              <div>
                <h4 className="text-xs uppercase text-muted-foreground mb-3">
                  Dark Themes
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {darkThemes.map((t) => (
                    <ThemeCard
                      key={t.id}
                      themeOption={t}
                      isSelected={theme.id === t.id}
                      onSelect={() => setTheme(t.id)}
                    />
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs uppercase text-muted-foreground mb-3">
                  Light Themes
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {lightThemes.map((t) => (
                    <ThemeCard
                      key={t.id}
                      themeOption={t}
                      isSelected={theme.id === t.id}
                      onSelect={() => setTheme(t.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ThemeCardProps {
  themeOption: {
    id: string;
    name: string;
    colors: {
      background: string;
      foreground: string;
      primary: string;
      accent: string;
      sidebar: string;
    };
  };
  isSelected: boolean;
  onSelect: () => void;
}

function ThemeCard({ themeOption, isSelected, onSelect }: ThemeCardProps) {
  const { colors } = themeOption;

  return (
    <button
      onClick={onSelect}
      className={`relative p-2 rounded-lg border-2 transition-all ${
        isSelected
          ? "border-primary ring-2 ring-primary/20"
          : "border-transparent hover:border-muted-foreground/30"
      }`}
    >
      {/* Theme Preview */}
      <div
        className="w-full h-16 rounded-md overflow-hidden flex"
        style={{ backgroundColor: colors.background }}
      >
        {/* Sidebar preview */}
        <div
          className="w-1/3 h-full"
          style={{ backgroundColor: colors.sidebar }}
        >
          <div
            className="w-full h-2 mt-2 mx-1 rounded-sm opacity-40"
            style={{ backgroundColor: colors.foreground, width: "70%" }}
          />
          <div
            className="w-full h-1.5 mt-1.5 mx-1 rounded-sm opacity-20"
            style={{ backgroundColor: colors.foreground, width: "50%" }}
          />
          <div
            className="w-full h-1.5 mt-1 mx-1 rounded-sm opacity-20"
            style={{ backgroundColor: colors.foreground, width: "60%" }}
          />
        </div>
        {/* Editor preview */}
        <div className="flex-1 p-2">
          <div
            className="h-2 rounded-sm mb-1.5 opacity-60"
            style={{ backgroundColor: colors.foreground, width: "60%" }}
          />
          <div
            className="h-1.5 rounded-sm mb-1 opacity-30"
            style={{ backgroundColor: colors.foreground, width: "80%" }}
          />
          <div
            className="h-1.5 rounded-sm opacity-30"
            style={{ backgroundColor: colors.foreground, width: "70%" }}
          />
          <div
            className="h-2 rounded-sm mt-2"
            style={{ backgroundColor: colors.primary, width: "30%" }}
          />
        </div>
      </div>
      {/* Theme Name */}
      <div className="mt-2 text-xs font-medium truncate">{themeOption.name}</div>
      {/* Selected Check */}
      {isSelected && (
        <div className="absolute top-1 right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
          <Check className="w-3 h-3 text-primary-foreground" />
        </div>
      )}
    </button>
  );
}
