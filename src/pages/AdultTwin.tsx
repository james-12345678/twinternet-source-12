import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageNavigation from "@/components/PageNavigation";
import AdultTwinHero from "@/components/sections/AdultTwinHero";
import AdultTwinWhy from "@/components/sections/AdultTwinWhy";
import AdultTwinHowItWorks from "@/components/sections/AdultTwinHowItWorks";
import AdultTwinTargetAudience from "@/components/sections/AdultTwinTargetAudience";
import AdultTwinCourseDisciplines from "@/components/sections/AdultTwinCourseDisciplines";
import AdultTwinWhyDifferent from "@/components/sections/AdultTwinWhyDifferent";

const AdultTwin = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Page Navigation */}
      <div className="container mx-auto px-4 pt-6">
        <PageNavigation
          fallbackPath="/"
          showNext={true}
          nextPath="/products/enterprise-twin"
          nextLabel="Enterprise Twin"
        />
      </div>

      <AdultTwinHero />

      <AdultTwinWhy />

      <AdultTwinHowItWorks />

      <AdultTwinTargetAudience />

      <AdultTwinCourseDisciplines />

      <AdultTwinWhyDifferent />

      <Footer />
    </div>
  );
};

export default AdultTwin;
