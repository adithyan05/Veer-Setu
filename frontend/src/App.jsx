
import {
  ShieldCheck,
  BriefcaseBusiness,
  GraduationCap,
  FileText,
  ArrowRight,
  Users,
  Search,
  Menu,
  Star,
  CheckCircle2
} from "lucide-react";

function App() {
  const features = [
    {
      icon: BriefcaseBusiness,
      title: "Find Suitable Jobs",
      description:
        "Discover civilian career opportunities based on your military experience, qualifications and skills."
    },
    {
      icon: FileText,
      title: "Build Your Resume",
      description:
        "Generate a professional civilian resume using your military service details and achievements."
    },
    {
      icon: GraduationCap,
      title: "Upgrade Your Skills",
      description:
        "Explore professional courses and certifications to prepare for your next career."
    }
  ];

  const steps = [
    "Create your veteran profile",
    "Add your military experience and skills",
    "Receive suitable job recommendations",
    "Build your resume and apply for opportunities"
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <a href="#" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-950 text-amber-400">
              <ShieldCheck size={27} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide text-blue-950">
                VEER SETU
              </h1>
              <p className="text-xs text-slate-500">
                Veteran Career Platform
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#home" className="hover:text-amber-600">Home</a>
            <a href="#about" className="hover:text-amber-600">About</a>
            <a href="#features" className="hover:text-amber-600">Features</a>
            <a href="#courses" className="hover:text-amber-600">Courses</a>
            <a href="#jobs" className="hover:text-amber-600">Jobs</a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href="/login"
              className="rounded-lg px-5 py-2.5 font-semibold text-blue-950 hover:bg-slate-100"
            >
              Login
            </a>

            <a
              href="/register"
              className="rounded-lg bg-blue-950 px-5 py-2.5 font-semibold text-white hover:bg-blue-900"
            >
              Join Veer Setu
            </a>
          </div>

          <button className="md:hidden" aria-label="Open navigation">
            <Menu />
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative overflow-hidden bg-blue-950"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-950 to-slate-950" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32">

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-300">
              <Star size={15} />
              Honouring Service. Empowering Futures.
            </span>

            <h2 className="mt-7 text-4xl font-bold leading-tight text-white md:text-6xl">
              Your Service Built a Legacy.
              <span className="mt-2 block text-amber-400">
                Your Next Chapter Starts Here.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Veer Setu helps retired Indian Armed Forces personnel
              discover meaningful civilian careers, build professional
              resumes and upgrade their skills through relevant courses.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-7 py-4 font-bold text-blue-950 transition hover:bg-amber-300"
              >
                Start Your Journey
                <ArrowRight size={19} />
              </a>

              <a
                href="#features"
                className="rounded-lg border border-white/30 px-7 py-4 font-semibold text-white hover:bg-white/10"
              >
                Explore Platform
              </a>
            </div>

            <div className="mt-12 flex flex-wrap gap-7 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="text-amber-400" size={18} />
                Skill-based jobs
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="text-amber-400" size={18} />
                Resume builder
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur">
              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=1000"
                alt="Professional career portrait"
                className="h-[420px] w-full rounded-2xl object-cover"
              />

              <div className="absolute -bottom-6 -left-5 rounded-2xl bg-white p-5 shadow-xl md:-left-8">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
                    <BriefcaseBusiness size={25} />
                  </div>
                  <div>
                    <p className="font-bold text-blue-950">
                      New Opportunities
                    </p>
                    <p className="text-sm text-slate-500">
                      Your experience has value
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-20 text-center">
        <p className="font-bold uppercase tracking-widest text-amber-600">
          About Veer Setu
        </p>

        <h2 className="mt-4 text-3xl font-bold text-blue-950 md:text-4xl">
          From Military Service to Civilian Success
        </h2>

        <p className="mx-auto mt-6 max-w-3xl leading-8 text-slate-600">
          Years of military service build exceptional leadership,
          discipline, teamwork and operational skills. Veer Setu helps
          veterans translate those strengths into civilian career
          opportunities and professional development.
        </p>
      </section>

      {/* FEATURES */}
      <section id="features" className="bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-amber-600">
              What We Offer
            </p>
            <h2 className="mt-3 text-3xl font-bold text-blue-950">
              Everything You Need for Your Next Career
            </h2>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-white p-8 transition hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="inline-flex rounded-xl bg-blue-950 p-4 text-amber-400">
                    <Icon size={30} />
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-blue-950">
                    {feature.title}
                  </h3>

                  <p className="mt-4 leading-7 text-slate-600">
                    {feature.description}
                  </p>

                  <a
                    href="/register"
                    className="mt-6 inline-flex items-center gap-2 font-semibold text-amber-700"
                  >
                    Get Started <ArrowRight size={17} />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid items-center gap-12 md:grid-cols-2">

          <div>
            <p className="font-bold uppercase tracking-widest text-amber-600">
              Simple Process
            </p>

            <h2 className="mt-3 text-3xl font-bold text-blue-950">
              Your Journey to a New Career
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Create your profile and let Veer Setu help connect
              your military experience with civilian opportunities.
            </p>
          </div>

          <div className="space-y-5">
            {steps.map((step, index) => (
              <div key={step} className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-950 font-bold text-amber-400">
                  {index + 1}
                </div>
                <p className="font-semibold text-slate-700">
                  {step}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* COURSES AND JOBS */}
      <section id="courses" className="bg-blue-950 px-6 py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <GraduationCap className="mx-auto text-amber-400" size={48} />

          <h2 className="mt-5 text-3xl font-bold text-white">
            Learn New Skills. Discover New Opportunities.
          </h2>

          <p className="mt-5 leading-8 text-slate-300">
            Explore professional training opportunities and civilian
            career roles that value your service experience.
          </p>

          <a
            id="jobs"
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-amber-400 px-7 py-4 font-bold text-blue-950 hover:bg-amber-300"
          >
            Join Veer Setu <ArrowRight size={18} />
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 px-6 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 md:flex-row">

          <div>
            <h2 className="text-xl font-bold tracking-wider text-amber-400">
              VEER SETU
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Honouring Service. Empowering Futures.
            </p>
          </div>

          <p className="text-sm text-slate-400">
            © 2026 Veer Setu. Academic project.
          </p>

        </div>
      </footer>

    </div>
  );
}

export default App;
