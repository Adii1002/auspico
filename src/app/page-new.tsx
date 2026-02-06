import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-teal-50">
      {/* Navigation */}
      <nav className="flex justify-between items-center p-6 border-b border-gray-200">
        <div className="text-2xl font-bold text-red-600">CafeHub</div>
        <div className="flex gap-4 items-center">
          <SignedOut>
            <Link href="/sign-in">
              <Button variant="outline" size="md">
                Sign In
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button variant="primary" size="md">
                Get Started
              </Button>
            </Link>
          </SignedOut>
          <SignedIn>
            <Link href="/dashboard">
              <Button variant="secondary" size="md">
                Dashboard
              </Button>
            </Link>
            <UserButton />
          </SignedIn>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Premium QR Menu Platform for Cafes
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Create beautiful, digital menus. Manage your cafe. Engage customers.
          All from one powerful platform.
        </p>
        <div className="flex gap-4 justify-center">
          <SignedOut>
            <Link href="/sign-up">
              <Button variant="primary" size="lg">
                Start Free Trial
              </Button>
            </Link>
          </SignedOut>
          <SignedIn>
            <Link href="/dashboard">
              <Button variant="secondary" size="lg">
                Go to Dashboard
              </Button>
            </Link>
          </SignedIn>
          <Button variant="outline" size="lg" disabled>
            View Demo
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">
          Features
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-3xl mb-3">📱</div>
            <h3 className="font-bold mb-2">QR Menu</h3>
            <p className="text-gray-600">
              Customers scan QR code to view your menu instantly
            </p>
          </div>
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-3xl mb-3">🎨</div>
            <h3 className="font-bold mb-2">Custom Branding</h3>
            <p className="text-gray-600">
              Fully customize colors, images, and fonts
            </p>
          </div>
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="font-bold mb-2">Analytics</h3>
            <p className="text-gray-600">
              Track customer engagement and popular items
            </p>
          </div>
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-3xl mb-3">🤖</div>
            <h3 className="font-bold mb-2">AI Tools</h3>
            <p className="text-gray-600">
              Generate menus, offers, and marketing content with AI
            </p>
          </div>
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-3xl mb-3">🔒</div>
            <h3 className="font-bold mb-2">Secure & Private</h3>
            <p className="text-gray-600">
              Your data is protected with enterprise-grade security
            </p>
          </div>
          <div className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-3xl mb-3">⚡</div>
            <h3 className="font-bold mb-2">Fast & Reliable</h3>
            <p className="text-gray-600">
              Lightning-fast load times and 99.9% uptime
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 text-center text-gray-600">
        <p>&copy; 2026 CafeHub Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}
