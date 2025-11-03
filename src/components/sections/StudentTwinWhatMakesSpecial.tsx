import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Award } from "lucide-react";

const StudentTwinWhatMakesSpecial = () => {
  return (
    <section className="py-8 sm:py-12 lg:py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
            What Makes It Special?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-teal/20 to-logo-teal/40 mb-8">
                <BookOpen className="h-10 w-10 text-logo-teal" />
              </div>
              <h3 className="text-base font-bold mb-4">
                Human-Taught, Not Internet-Trained
              </h3>
              <p className="text-foreground/70 text-sm">
                Your Twin learns directly from your work, not random internet
                data.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-logo-blue/20 to-logo-blue/40 mb-8">
                <BookOpen className="h-10 w-10 text-logo-blue" />
              </div>
              <h3 className="text-base font-bold mb-4">
                Built Through Real Schoolwork
              </h3>
              <p className="text-foreground/70 text-sm">
                Paper, pen, teacher feedback, and your own thoughts shape your
                Twin, not just typing on a keyboard.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-background shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-10 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-cyber-blue/20 to-cyber-blue/40 mb-8">
                <Award className="h-10 w-10 text-cyber-blue" />
              </div>
              <h3 className="text-base font-bold mb-4">
                Own Your AI, Own Your Future
              </h3>
              <p className="text-foreground/70 text-sm">
                Your Twin becomes a private tool you can use forever for
                study, exams, projects, and future work.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default StudentTwinWhatMakesSpecial;
