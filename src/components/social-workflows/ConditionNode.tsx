import { Handle, Position } from "@xyflow/react";
import { GitBranch } from "lucide-react";

const ConditionNode = ({ data }: { data: any }) => (
  <div className="bg-card border-2 border-purple-500/50 rounded-xl px-4 py-3 min-w-[180px] shadow-lg">
    <Handle type="target" position={Position.Top} className="!bg-purple-500 !w-3 !h-3" />
    <Handle type="source" position={Position.Bottom} id="yes" className="!bg-green-500 !w-3 !h-3 !left-[30%]" />
    <Handle type="source" position={Position.Bottom} id="no" className="!bg-red-500 !w-3 !h-3 !left-[70%]" />
    <div className="flex items-center gap-2">
      <div className="p-1.5 rounded-lg bg-purple-500/10">
        <GitBranch className="w-4 h-4 text-purple-500" />
      </div>
      <div>
        <p className="text-[10px] text-purple-500 font-semibold uppercase tracking-wider">Condition</p>
        <p className="text-xs font-medium text-foreground">{data.label}</p>
      </div>
    </div>
  </div>
);

export default ConditionNode;
