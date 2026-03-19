import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

const rows = [
  "Monthly budgeting",
  "Subscription monitoring",
  "Financial planning",
  "Cash flow forecasting",
  "Credit & bill support",
  "Tax organization",
  "Personal & business management",
  "All-in-one visibility",
];

const columns = [
  { name: "Basic Budget App", checks: [true, false, false, false, false, false, false, false] },
  { name: "Subscription Tracker", checks: [false, true, false, false, false, false, false, false] },
  { name: "Business Expense Tool", checks: [false, false, false, false, false, false, true, false] },
  { name: "Prism", checks: [true, true, true, true, true, true, true, true], highlight: true },
];

const PrismComparison = () => {
  return (
    <section className="py-20 md:py-28 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground mb-4">
            More than budgeting. More than tracking.
          </h2>
          <p className="text-muted-foreground text-lg">More than one more app.</p>
        </motion.div>

        <motion.div
          className="max-w-4xl mx-auto overflow-x-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
        >
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr>
                <th className="text-left py-4 px-3 font-medium text-muted-foreground" />
                {columns.map((col) => (
                  <th
                    key={col.name}
                    className={`py-4 px-3 text-center font-semibold text-xs uppercase tracking-wider ${
                      col.highlight
                        ? "bg-[hsl(170_50%_45%/0.08)] text-[hsl(170_50%_40%)] rounded-t-xl"
                        : "text-muted-foreground"
                    }`}
                  >
                    {col.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={row} className="border-t border-border/50">
                  <td className="py-3.5 px-3 font-medium text-foreground text-sm">{row}</td>
                  {columns.map((col) => (
                    <td
                      key={col.name}
                      className={`py-3.5 px-3 text-center ${
                        col.highlight ? "bg-[hsl(170_50%_45%/0.04)]" : ""
                      } ${ri === rows.length - 1 && col.highlight ? "rounded-b-xl" : ""}`}
                    >
                      {col.checks[ri] ? (
                        <Check className={`w-5 h-5 mx-auto ${col.highlight ? "text-[hsl(170_50%_45%)]" : "text-[hsl(140_50%_50%)]"}`} />
                      ) : (
                        <X className="w-4 h-4 mx-auto text-muted-foreground/30" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismComparison;
