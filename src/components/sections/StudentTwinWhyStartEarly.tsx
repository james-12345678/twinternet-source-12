import { Calendar, Users, Target } from "lucide-react";

const StudentTwinWhyStartEarly = () => {
  return (
    <section className="py-8 sm:py-12 lg:py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6">
            Why Start Early?
          </h2>
          <p className="text-sm sm:text-base text-foreground/75 mb-8">
            The younger you start, the more personal and skilled your Twin
            becomes, giving you a huge edge in exams, work, and life.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="p-6 rounded-lg bg-background border">
              <Calendar className="h-8 w-8 text-neural-blue mx-auto mb-4" />
              <h3 className="font-semibold mb-2 text-sm sm:text-base">
                Pilot schools in September
              </h3>
            </div>
            <div className="p-6 rounded-lg bg-background border">
              <Users className="h-8 w-8 text-electric-purple mx-auto mb-4" />
              <h3 className="font-semibold mb-2 text-sm sm:text-base">
                Teacher-powered training program
              </h3>
            </div>
            <div className="p-6 rounded-lg bg-background border">
              <Target className="h-8 w-8 text-cyber-teal mx-auto mb-4" />
              <h3 className="font-semibold mb-2 text-sm sm:text-base">
                100% human-supervised development
              </h3>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudentTwinWhyStartEarly;
