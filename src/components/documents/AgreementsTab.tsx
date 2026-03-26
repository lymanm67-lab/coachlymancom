import AdminAgreementsPage from "@/pages/AdminAgreements";

interface Props {
  templateData?: any;
  onTemplateConsumed?: () => void;
}

const AgreementsTab = ({ templateData, onTemplateConsumed }: Props) => {
  return <AdminAgreementsPage embedded templateData={templateData} onTemplateConsumed={onTemplateConsumed} />;
};

export default AgreementsTab;
