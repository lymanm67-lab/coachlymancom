import { Handle, Position } from "@xyflow/react";
import { Zap } from "lucide-react";

const TriggerNode = ({ data }: { data: any }) => (
  <div className="bg-card border-2 border-amber-500/50 rounded-xl px-4 py-3 min-w-[180px] shadow-lg">
    <Handle type="source" position={Position.Bottom} className="!bg-amber-500 !w-3 !h-3" />
    <div className="flex items-center gap-2">
      <div className="p-1.5 rounded-lg bg-amber-500/10">
        <Zap className="w-4 h-4 text-amber-500" />
      </div>
      <div>
        <p className="text-[10px] text-amber-500 font-semibold uppercase tracking-wider">Trigger</p>
        <p className="text-xs font-medium text-foreground">{data.label}</p>
      </div>
    </div>
  </div>
);

export default TriggerNode;
