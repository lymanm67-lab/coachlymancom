import { Handle, Position } from "@xyflow/react";
import { MessageSquare } from "lucide-react";

const ActionNode = ({ data }: { data: any }) => (
  <div className="bg-card border-2 border-blue-500/50 rounded-xl px-4 py-3 min-w-[180px] shadow-lg">
    <Handle type="target" position={Position.Top} className="!bg-blue-500 !w-3 !h-3" />
    <Handle type="source" position={Position.Bottom} className="!bg-blue-500 !w-3 !h-3" />
    <div className="flex items-center gap-2">
      <div className="p-1.5 rounded-lg bg-blue-500/10">
        <MessageSquare className="w-4 h-4 text-blue-500" />
      </div>
      <div>
        <p className="text-[10px] text-blue-500 font-semibold uppercase tracking-wider">Action</p>
        <p className="text-xs font-medium text-foreground">{data.label}</p>
      </div>
    </div>
  </div>
);

export default ActionNode;
