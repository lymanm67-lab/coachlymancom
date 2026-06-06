import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, X } from "lucide-react";
import { Helmet } from "react-helmet-async";

import iassc from "@/assets/credentials/iassc-ata.png.asset.json";
import sixSigmaBB from "@/assets/credentials/six-sigma-bb.jpg.asset.json";
import sixSigmaBBEdited from "@/assets/credentials/six-sigma-bb-edited.jpg.asset.json";
import sixSigmaProject from "@/assets/credentials/six-sigma-project.jpg.asset.json";
import certifiedManager from "@/assets/credentials/certified-manager.jpg.asset.json";
import businessConsultant from "@/assets/credentials/business-consultant.jpg.asset.json";
import ipmaCp from "@/assets/credentials/ipma-cp.jpg.asset.json";
import clrp from "@/assets/credentials/clrp.jpg.asset.json";
import naspVps from "@/assets/credentials/nasp-vps.jpg.asset.json";
import ncm from "@/assets/credentials/ncm-mediator.jpg.asset.json";

type Cred = {
  title: string;
  issuer: string;
  year: string;
  url: string;
  desc: string;
};

const credentials: Cred[] = [
  { title: "IASSC Accredited Training Associate", issuer: "International Association for Six Sigma Certification", year: "Since Oct 2014", url: iassc.url, desc: "Accreditation #01-2188. Independently verified Lean Six Sigma training authority." },
  { title: "Six Sigma Black Belt", issuer: "Aveta Business Institute / S.S.C.", year: "Jul 2014", url: sixSigmaBB.url, desc: "Certificate #7783264052105. Demonstrated mastery of Six Sigma methodology." },
  { title: "Six Sigma Black Belt (Achievement)", issuer: "Aveta Business Institute", year: "Jul 2014", url: sixSigmaBBEdited.url, desc: "Certificate of Achievement for completing the Black Belt curriculum." },
  { title: "Six Sigma Black Belt Project Completion", issuer: "Aveta Business Institute", year: "Jul 2014", url: sixSigmaProject.url, desc: "Successfully implemented Six Sigma methodology in a real business environment." },
  { title: "Certified Manager (CM)", issuer: "Institute of Certified Professional Managers, James Madison University", year: "2015", url: certifiedManager.url, desc: "CM #11941. Recognized knowledge, skill, education, experience, and ethics in management." },
  { title: "Certified Business Consultant (CBC)", issuer: "The Institute of Certified Business Consultants", year: "Feb 2014", url: businessConsultant.url, desc: "Registration #2168. Chartered under the laws of Washington State, USA." },
  { title: "IPMA-CP", issuer: "International Public Management Association for HR", year: "Feb 2014", url: ipmaCp.url, desc: "International Public Management Association Certified Professional in HR." },
  { title: "Certified Labor Relations Professional (CLRP)", issuer: "National Public Employer Labor Relations Association (NPELRA)", year: "2014", url: clrp.url, desc: "Completed Academy I, II, and III. Authored 'Negotiating Using Martial Arts Techniques (Nu MAT).'" },
  { title: "Workplace Violence Prevention Specialist (VPS)", issuer: "National Association of Safety Professionals (NASP)", year: "Jan 2014", url: naspVps.url, desc: "Trainer Certification #503380. Certified to deliver workplace violence prevention training." },
  { title: "National Professional Certification in Mediation", issuer: "National Association of Certified Mediators", year: "2014", url: ncm.url, desc: "Certificate #778375. Qualified mediator with full rights and privileges." },
];

const Credentials = () => {
  const [active, setActive] = useState<Cred | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Credentials & Certifications | Dr. Lyman Montgomery</title>
        <meta name="description" content="Verified certifications of Dr. Lyman Montgomery: Six Sigma Black Belt, Certified Manager, IPMA-CP, CLRP, Certified Business Consultant, and more." />
        <link rel="canonical" href="https://www.coachlyman.com/credentials" />
      </Helmet>

      <div className="container mx-auto px-4 py-12 md:py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>

        <header className="max-w-3xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent mb-3">Verified Credentials</p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-4">
            Certifications & Accreditations
          </h1>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
            A decade of independently verified credentials in process excellence, human resources, labor relations, mediation, safety, and management.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {credentials.map((c) => (
            <button
              key={c.title}
              onClick={() => setActive(c)}
              className="group text-left rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg hover:border-accent/40 transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden bg-muted flex items-center justify-center p-2">
                <img
                  src={c.url}
                  alt={`${c.title} certificate issued by ${c.issuer}`}
                  loading="lazy"
                  className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4">
                <h2 className="font-heading font-bold text-base leading-tight mb-1">{c.title}</h2>
                <p className="text-xs text-muted-foreground mb-2">{c.issuer}</p>
                <p className="text-xs text-accent font-medium">{c.year}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActive(null)}
        >
          <button
            onClick={() => setActive(null)}
            className="absolute top-4 right-4 text-white p-2 rounded-full hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-5xl max-h-[90vh] flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <img src={active.url} alt={active.title} className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl" />
            <div className="text-center text-white max-w-2xl">
              <h3 className="font-heading font-bold text-lg">{active.title}</h3>
              <p className="text-sm text-white/70">{active.issuer} · {active.year}</p>
              <p className="text-xs text-white/60 mt-2">{active.desc}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Credentials;
