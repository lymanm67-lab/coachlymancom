import AICommandCenter from "./command/AICommandCenter";

interface AIModuleProps {
  onOpenAssistant: () => void;
}

const AIModule = ({ onOpenAssistant }: AIModuleProps) => {
  return <AICommandCenter onOpenAssistant={onOpenAssistant} />;
};

export default AIModule;
