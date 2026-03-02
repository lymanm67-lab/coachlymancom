import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const PaymentCanceled = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      {isMobile && <Header />}
      <Helmet>
        <title>Payment Canceled | CoachLyman</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="text-center space-y-6 max-w-md px-4">
        <XCircle className="w-16 h-16 text-red-500 mx-auto" />
        <h1 className="text-3xl font-bold">Payment Canceled</h1>
        <p className="text-muted-foreground">
          Your payment was not processed. If you have questions, please contact us.
        </p>
        <Button onClick={() => navigate("/")}>Return Home</Button>
      </div>
    </div>
  );
};

export default PaymentCanceled;
