import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Film, Users, Briefcase, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">FilmHub Network</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="container py-24 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              The Social Network for the{' '}
              <span className="text-primary">Film Industry</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Connect with actors, filmmakers, and industry professionals. Find
              opportunities, rent equipment, and collaborate on projects that
              matter.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <Link href="/register">
                <Button size="lg">Join FilmHub</Button>
              </Link>
              <Link href="/explore">
                <Button size="lg" variant="outline">
                  Explore
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t bg-muted/50 py-24">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold">Everything You Need</h2>
              <p className="mt-4 text-muted-foreground">
                All the tools to grow your film career in one place
              </p>
            </div>

            <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border bg-card p-6">
                <Users className="h-12 w-12 text-primary" />
                <h3 className="mt-4 text-xl font-semibold">
                  Professional Networking
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Build your network with industry professionals. Connect with
                  actors, directors, producers, and crew members.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <Briefcase className="h-12 w-12 text-primary" />
                <h3 className="mt-4 text-xl font-semibold">Find Opportunities</h3>
                <p className="mt-2 text-muted-foreground">
                  Browse casting calls, job postings, and project opportunities.
                  Apply directly and manage your applications.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <TrendingUp className="h-12 w-12 text-primary" />
                <h3 className="mt-4 text-xl font-semibold">
                  Marketplace & Rentals
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Rent equipment, book locations, and find services. Monetize
                  your resources and stay busy between projects.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <Film className="h-12 w-12 text-primary" />
                <h3 className="mt-4 text-xl font-semibold">
                  Showcase Your Work
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Create a stunning portfolio with your reels, projects, and
                  credits. Get verified and stand out.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <Users className="h-12 w-12 text-primary" />
                <h3 className="mt-4 text-xl font-semibold">
                  Project Collaboration
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Manage film projects with your team. Schedule shoots, track
                  budgets, and coordinate production.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <Briefcase className="h-12 w-12 text-primary" />
                <h3 className="mt-4 text-xl font-semibold">Stay Busy</h3>
                <p className="mt-2 text-muted-foreground">
                  Find gigs and short-term work to fill gaps between major
                  projects. Build a sustainable career.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t py-24">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
              <p className="mt-4 text-muted-foreground">
                Join thousands of film professionals already using FilmHub
                Network
              </p>
              <div className="mt-8">
                <Link href="/register">
                  <Button size="lg">Create Your Account</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© 2024 FilmHub Network. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
