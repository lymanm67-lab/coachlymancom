import CampaignIntakeForm from "../marketing/CampaignIntakeForm";

const NewCampaign = () => {
  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">New Campaign</h1>
        <p className="text-sm text-muted-foreground mt-1">Submit your idea and let the AI team build your campaign</p>
      </div>
      <CampaignIntakeForm />
    </div>
  );
};

export default NewCampaign;
