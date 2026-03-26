import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Save, Calculator, DollarSign, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format, addMonths } from "date-fns";
import DocumentAIAssistant from "@/components/documents/DocumentAIAssistant";

interface DefaultNoteData {
  title?: string;
  principalDollars?: string;
  interestRate?: string;
  interestType?: string;
  termMonths?: string;
  paymentFrequency?: string;
  lateFeeDollars?: string;
  lateFeeType?: string;
  gracePeriodDays?: string;
  defaultAfterDays?: string;
  defaultInterestRate?: string;
  additionalTerms?: string;
}

interface Props {
  noteId: string | null;
  onClose: () => void;
  onSaved: () => void;
  defaultData?: DefaultNoteData;
}

interface AmortizationRow {
  number: number;
  dueDate: string;
  principal: number;
  interest: number;
  total: number;
  balance: number;
}

function calculateAmortization(
  principalCents: number,
  ratePercent: number,
  termMonths: number,
  interestType: string,
  frequency: string,
  startDate: string
): AmortizationRow[] {
  if (principalCents <= 0 || termMonths <= 0) return [];

  const principal = principalCents / 100;
  const monthlyRate = ratePercent / 100 / 12;
  const rows: AmortizationRow[] = [];
  const start = new Date(startDate || new Date().toISOString().split("T")[0]);

  if (interestType === "simple") {
    const totalInterest = principal * (ratePercent / 100) * (termMonths / 12);
    const monthlyPrincipal = principal / termMonths;
    const monthlyInterest = totalInterest / termMonths;
    let balance = principal;

    for (let i = 1; i <= termMonths; i++) {
      balance -= monthlyPrincipal;
      rows.push({
        number: i,
        dueDate: format(addMonths(start, i), "yyyy-MM-dd"),
        principal: Math.round(monthlyPrincipal * 100),
        interest: Math.round(monthlyInterest * 100),
        total: Math.round((monthlyPrincipal + monthlyInterest) * 100),
        balance: Math.max(0, Math.round(balance * 100)),
      });
    }
  } else {
    // Compound (standard amortization)
    const monthlyPayment = monthlyRate > 0
      ? principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / (Math.pow(1 + monthlyRate, termMonths) - 1)
      : principal / termMonths;
    let balance = principal;

    for (let i = 1; i <= termMonths; i++) {
      const interestPortion = balance * monthlyRate;
      const principalPortion = monthlyPayment - interestPortion;
      balance -= principalPortion;
      rows.push({
        number: i,
        dueDate: format(addMonths(start, i), "yyyy-MM-dd"),
        principal: Math.round(principalPortion * 100),
        interest: Math.round(interestPortion * 100),
        total: Math.round(monthlyPayment * 100),
        balance: Math.max(0, Math.round(balance * 100)),
      });
    }
  }

  return rows;
}

const PromissoryNoteComposer = ({ noteId, onClose, onSaved, defaultData }: Props) => {
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState<string>("");
  const [principalDollars, setPrincipalDollars] = useState("");
  const [interestRate, setInterestRate] = useState("0");
  const [interestType, setInterestType] = useState("simple");
  const [termMonths, setTermMonths] = useState("12");
  const [paymentFrequency, setPaymentFrequency] = useState("monthly");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [lateFeeDollars, setLateFeeDollars] = useState("0");
  const [lateFeeType, setLateFeeType] = useState("flat");
  const [gracePeriodDays, setGracePeriodDays] = useState("15");
  const [defaultAfterDays, setDefaultAfterDays] = useState("30");
  const [defaultInterestRate, setDefaultInterestRate] = useState("0");
  const [additionalTerms, setAdditionalTerms] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [showSchedule, setShowSchedule] = useState(false);

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const { data } = await supabase.from("clients").select("id, name, company").order("name");
      return data || [];
    },
  });

  // Load existing note
  useEffect(() => {
    if (!noteId) return;
    supabase.from("promissory_notes").select("*").eq("id", noteId).single().then(({ data }) => {
      if (!data) return;
      setTitle(data.title);
      setClientId(data.client_id || "");
      setPrincipalDollars(String(data.principal_cents / 100));
      setInterestRate(String(data.interest_rate));
      setInterestType(data.interest_type);
      setTermMonths(String(data.term_months));
      setPaymentFrequency(data.payment_frequency);
      setStartDate(data.start_date || new Date().toISOString().split("T")[0]);
      setLateFeeDollars(String((data.late_fee_cents || 0) / 100));
      setLateFeeType(data.late_fee_type || "flat");
      setGracePeriodDays(String(data.grace_period_days || 15));
      setDefaultAfterDays(String(data.default_after_days || 30));
      setDefaultInterestRate(String(data.default_interest_rate || 0));
      setAdditionalTerms(data.additional_terms || "");
      setValidUntil(data.valid_until || "");
    });
  }, [noteId]);

  // Apply default data from template
  useEffect(() => {
    if (!defaultData || noteId) return;
    if (defaultData.title) setTitle(defaultData.title);
    if (defaultData.principalDollars) setPrincipalDollars(defaultData.principalDollars);
    if (defaultData.interestRate) setInterestRate(defaultData.interestRate);
    if (defaultData.interestType) setInterestType(defaultData.interestType);
    if (defaultData.termMonths) setTermMonths(defaultData.termMonths);
    if (defaultData.paymentFrequency) setPaymentFrequency(defaultData.paymentFrequency);
    if (defaultData.lateFeeDollars) setLateFeeDollars(defaultData.lateFeeDollars);
    if (defaultData.lateFeeType) setLateFeeType(defaultData.lateFeeType);
    if (defaultData.gracePeriodDays) setGracePeriodDays(defaultData.gracePeriodDays);
    if (defaultData.defaultAfterDays) setDefaultAfterDays(defaultData.defaultAfterDays);
    if (defaultData.defaultInterestRate) setDefaultInterestRate(defaultData.defaultInterestRate);
    if (defaultData.additionalTerms) setAdditionalTerms(defaultData.additionalTerms);
  }, [defaultData, noteId]);

  const amortization = useMemo(() =>
    calculateAmortization(
      Math.round(parseFloat(principalDollars || "0") * 100),
      parseFloat(interestRate || "0"),
      parseInt(termMonths || "0"),
      interestType,
      paymentFrequency,
      startDate
    ), [principalDollars, interestRate, termMonths, interestType, paymentFrequency, startDate]
  );

  const totalInterest = amortization.reduce((sum, r) => sum + r.interest, 0);
  const totalRepayment = amortization.reduce((sum, r) => sum + r.total, 0);
  const monthlyPayment = amortization.length > 0 ? amortization[0].total : 0;

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const payload = {
        user_id: session.user.id,
        title: title || "Untitled Promissory Note",
        client_id: clientId || null,
        principal_cents: Math.round(parseFloat(principalDollars || "0") * 100),
        interest_rate: parseFloat(interestRate || "0"),
        interest_type: interestType,
        term_months: parseInt(termMonths || "12"),
        payment_frequency: paymentFrequency,
        start_date: startDate || null,
        late_fee_cents: Math.round(parseFloat(lateFeeDollars || "0") * 100),
        late_fee_type: lateFeeType,
        grace_period_days: parseInt(gracePeriodDays || "15"),
        default_after_days: parseInt(defaultAfterDays || "30"),
        default_interest_rate: parseFloat(defaultInterestRate || "0"),
        additional_terms: additionalTerms || null,
        valid_until: validUntil || null,
      };

      let noteIdResult = noteId;

      if (noteId) {
        const { error } = await supabase.from("promissory_notes").update(payload).eq("id", noteId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("promissory_notes").insert(payload).select("id").single();
        if (error) throw error;
        noteIdResult = data.id;
      }

      // Generate payment schedule
      if (amortization.length > 0 && noteIdResult) {
        // Delete existing payments first
        await supabase.from("promissory_payments").delete().eq("note_id", noteIdResult);
        
        const payments = amortization.map((row) => ({
          note_id: noteIdResult!,
          payment_number: row.number,
          due_date: row.dueDate,
          principal_cents: row.principal,
          interest_cents: row.interest,
          total_cents: row.total,
        }));
        const { error: payErr } = await supabase.from("promissory_payments").insert(payments);
        if (payErr) throw payErr;
      }
    },
    onSuccess: () => {
      toast.success("Promissory note saved!");
      onSaved();
    },
    onError: (err: any) => toast.error(err.message),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onClose}><ArrowLeft className="w-4 h-4" /></Button>
        <h2 className="text-xl font-display font-bold">{noteId ? "Edit" : "New"} Promissory Note</h2>
        <div className="ml-auto">
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2">
            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </Button>
        </div>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader><CardTitle className="text-base">Loan Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Note Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Personal Loan – John Doe" />
            </div>
            <div className="space-y-2">
              <Label>Borrower (Client)</Label>
              <Select value={clientId} onValueChange={setClientId}>
                <SelectTrigger><SelectValue placeholder="Select borrower" /></SelectTrigger>
                <SelectContent>
                  {clients?.map((c: any) => (
                    <SelectItem key={c.id} value={c.id}>{c.company || c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Principal Amount ($)</Label>
              <Input type="number" value={principalDollars} onChange={(e) => setPrincipalDollars(e.target.value)} placeholder="5000" />
            </div>
            <div className="space-y-2">
              <Label>Interest Rate (%)</Label>
              <Input type="number" step="0.25" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} placeholder="5.0" />
            </div>
            <div className="space-y-2">
              <Label>Interest Type</Label>
              <Select value={interestType} onValueChange={setInterestType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="simple">Simple</SelectItem>
                  <SelectItem value="compound">Compound</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Term (months)</Label>
              <Input type="number" value={termMonths} onChange={(e) => setTermMonths(e.target.value)} placeholder="12" />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Payment Frequency</Label>
              <Select value={paymentFrequency} onValueChange={setPaymentFrequency}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="bi-weekly">Bi-Weekly</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Valid Until</Label>
              <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interest Calculator Summary */}
      {parseFloat(principalDollars || "0") > 0 && (
        <Card className="border-accent/20">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calculator className="w-4 h-4 text-accent" /> Loan Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Principal</p>
                <p className="text-lg font-bold">${parseFloat(principalDollars).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Total Interest</p>
                <p className="text-lg font-bold">${(totalInterest / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Total Repayment</p>
                <p className="text-lg font-bold text-accent">${(totalRepayment / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/50">
                <p className="text-xs text-muted-foreground mb-1">Monthly Payment</p>
                <p className="text-lg font-bold">${(monthlyPayment / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Late Fees & Default */}
      <Card>
        <CardHeader><CardTitle className="text-base">Late Fees & Default Terms</CardTitle></CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label>Late Fee ($)</Label>
              <Input type="number" value={lateFeeDollars} onChange={(e) => setLateFeeDollars(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Fee Type</Label>
              <Select value={lateFeeType} onValueChange={setLateFeeType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="flat">Flat</SelectItem>
                  <SelectItem value="percentage">% of Payment</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Grace Period (days)</Label>
              <Input type="number" value={gracePeriodDays} onChange={(e) => setGracePeriodDays(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Default After (days)</Label>
              <Input type="number" value={defaultAfterDays} onChange={(e) => setDefaultAfterDays(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Default Rate (%)</Label>
              <Input type="number" step="0.25" value={defaultInterestRate} onChange={(e) => setDefaultInterestRate(e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Terms */}
      <Card>
        <CardHeader><CardTitle className="text-base">Additional Terms</CardTitle></CardHeader>
        <CardContent>
          <Textarea
            value={additionalTerms}
            onChange={(e) => setAdditionalTerms(e.target.value)}
            placeholder="Any additional terms, conditions, or special arrangements..."
            rows={4}
          />
        </CardContent>
      </Card>

      {/* Amortization Schedule */}
      {amortization.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-accent" /> Amortization Schedule
              </span>
              <Button variant="outline" size="sm" onClick={() => setShowSchedule(!showSchedule)}>
                {showSchedule ? "Hide" : "Show"} Schedule
              </Button>
            </CardTitle>
          </CardHeader>
          {showSchedule && (
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-2 text-left font-medium">#</th>
                      <th className="pb-2 text-left font-medium">Due Date</th>
                      <th className="pb-2 text-right font-medium">Principal</th>
                      <th className="pb-2 text-right font-medium">Interest</th>
                      <th className="pb-2 text-right font-medium">Payment</th>
                      <th className="pb-2 text-right font-medium">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {amortization.map((row) => (
                      <tr key={row.number} className="border-b border-border/50">
                        <td className="py-2">{row.number}</td>
                        <td className="py-2">{format(new Date(row.dueDate), "MMM d, yyyy")}</td>
                        <td className="py-2 text-right">${(row.principal / 100).toFixed(2)}</td>
                        <td className="py-2 text-right">${(row.interest / 100).toFixed(2)}</td>
                        <td className="py-2 text-right font-medium">${(row.total / 100).toFixed(2)}</td>
                        <td className="py-2 text-right">${(row.balance / 100).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* AI Assistant */}
      <DocumentAIAssistant
        documentType="promissory-note"
        context={{ title, principalDollars, interestRate, termMonths, clientName: clients?.find((c: any) => c.id === clientId)?.name }}
        onInsertText={(text) => setAdditionalTerms((prev) => prev ? prev + "\n\n" + text : text)}
      />
    </div>
  );
};

export default PromissoryNoteComposer;
